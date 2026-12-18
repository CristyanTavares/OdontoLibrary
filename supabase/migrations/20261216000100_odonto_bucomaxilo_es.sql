-- Incremental após 20261215000200_odonto_sales.sql. Preserva as permissões das três funções.
-- Nenhuma chamada externa. Nenhuma venda ou oferta é inserida durante a migração.
begin;

create or replace function public.odonto_match_offer(route jsonb)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  provider text := route->>'platform';
  external_id text := route->>'checkout_id';
  option_id text := route->>'variant';
  matched odonto_sales.offers%rowtype;
  existing text;
begin
  select o.offer into existing from odonto_sales.orders o
   where o.platform=provider and o.payment_id=route->>'payment_id';
  -- Um ID explícito incompatível não pode usar um vínculo espanhol já criado.
  -- Eventos legados sem ID continuam a depender do ucode e do código cadastrados.
  if provider='hotmart' and route->>'product_id'<>'9284685' and exists (
    select from odonto_sales.offers f where f.platform=provider and f.checkout_id=external_id
      and f.variant in ('voyd1nmu','crhwhuol','dgz9cdaz') and f.language='es'
  ) then return 'conflict'; end if;
  -- O filtro se aplica ao produto, não à conta inteira.
  -- O servidor valida o Hottok antes desta chamada. O vínculo só é criado para
  -- um ucode real associado ao ID numérico e a um dos três códigos conferidos.
  if provider='hotmart' and route->>'product_id'='9284685' then
    if external_id is null or external_id !~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$'
       or option_id is null or option_id !~ '^[a-zA-Z0-9_-]{1,96}$' then return 'conflict'; end if;
    perform pg_advisory_xact_lock(hashtextextended('odonto:hotmart:9284685',0));
    -- Uma oferta já vinculada a outro produto ou uma transação divergente exige revisão.
    if exists (select from odonto_sales.offers f where f.platform=provider
        and ((f.variant in ('voyd1nmu','crhwhuol','dgz9cdaz') and f.checkout_id<>external_id)
          or (f.checkout_id=external_id and (f.language<>'es' or f.product<>'Bucomaxilo · Vol. 1'))))
      or (existing is not null and not exists (select from odonto_sales.offers f
        where f.code=existing and f.platform=provider and f.checkout_id=external_id
          and (f.variant=option_id or option_id='missing'))) then
      return 'conflict';
    end if;
    if option_id in ('voyd1nmu','crhwhuol','dgz9cdaz') then
      if exists(select from odonto_sales.offers f where f.platform=provider and f.checkout_id=external_id
        and f.variant in ('voyd1nmu','crhwhuol','dgz9cdaz')
        and (f.currency<>'USD' or f.kind<>case when f.variant='crhwhuol' then 'upgrade' else 'main' end
          or f.plan<>case f.variant when 'voyd1nmu' then 'Básico' when 'crhwhuol' then 'Upgrade' else 'Completo' end))
        then return 'conflict'; end if;
      insert into odonto_sales.offers(platform,checkout_id,variant,product,plan,kind,language,currency)
        select provider,external_id,v.variant,'Bucomaxilo · Vol. 1',v.plan,v.kind,'es','USD'
        from (values ('voyd1nmu','Básico','main'),('crhwhuol','Upgrade','upgrade'),
                     ('dgz9cdaz','Completo','main')) v(variant,plan,kind)
        where not exists (select from odonto_sales.offers f where f.platform=provider
          and f.checkout_id=external_id and f.variant=v.variant)
        on conflict (platform,checkout_id,variant) do nothing;
    end if;
  end if;
  select * into matched from odonto_sales.offers f
   where f.platform=provider and f.checkout_id=external_id and f.variant=option_id
     and (provider<>'wiapy' or f.kind<>'bump');
  if found then
    if existing is not null and existing<>matched.code then return 'conflict'; end if;
    if not matched.active and existing is null then return 'ignored'; end if;
    return matched.code;
  end if;
  if existing is not null then
    if option_id='missing' and exists(select from odonto_sales.offers
        where code=existing and checkout_id=external_id) then return existing; end if;
    return 'conflict';
  end if;
  if (provider='hotmart' and route->>'product_id'='9284685'
        and not exists(select from odonto_sales.offers f where f.platform=provider and f.checkout_id=external_id))
     or exists(select from odonto_sales.offers f where f.platform=provider and f.checkout_id=external_id
            and f.active and (provider<>'wiapy' or f.kind<>'bump')) then
    insert into odonto_sales.mapping_alerts(platform,checkout_id,variant) values(provider,external_id,option_id)
      on conflict (platform,checkout_id,variant) do update set last_seen=now();
    return 'unmapped';
  end if;
  return 'ignored';
end;
$$;

create or replace function public.odonto_apply_sale(entry jsonb)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  provider text := entry->>'platform';
  payment text := entry->>'payment_id';
  state_in text := entry->>'status';
  amount bigint := (entry->>'minor_amount')::bigint;
  code_in text;
  address text := lower(btrim(entry->>'email'));
  order_in uuid;
  buyer uuid;
  existing bigint;
  additions jsonb := '[]';
begin
  perform pg_advisory_xact_lock(hashtextextended('odonto:'||provider||':'||payment,0));
  code_in:=public.odonto_match_offer(entry);
  if code_in in ('ignored','unmapped','conflict') then return code_in; end if;
  insert into odonto_sales.orders(platform,payment_id,offer,created_at,country,currency,parent_payment)
    values(provider,payment,code_in,(entry->>'created_at')::timestamptz,entry->>'country',entry->>'currency',entry->>'parent_payment')
    on conflict (platform,payment_id) do nothing;
  select id into order_in from odonto_sales.orders o
    where o.platform=provider and o.payment_id=payment and o.offer=code_in and o.currency=entry->>'currency'
      and o.country=entry->>'country';
  if not found then return 'conflict'; end if;
  select minor_amount into existing from odonto_sales.events where order_id=order_in and status=state_in;
  if found then
    if existing <> amount then return 'conflict'; end if;
  end if;
  -- Um evento posterior pode trazer o e-mail ausente. Nunca substituir um vínculo existente.
  if state_in='paid' and address is not null and
     exists(select from odonto_sales.orders where id=order_in and buyer_id is null) then
    insert into odonto_sales.buyers(email) values(address) on conflict(email) do nothing;
    select id into strict buyer from odonto_sales.buyers where email=address;
    update odonto_sales.orders set buyer_id=buyer where id=order_in and buyer_id is null;
  end if;
  if existing is not null then return 'duplicate'; end if;
  if provider='wiapy' and state_in='paid' then
    -- A compra pertence a um checkout autorizado. Guardar os códigos e valores dos
    -- adicionais permite identificar um novo adicional depois, sem regravar a venda.
    select coalesce(jsonb_agg(b),'[]') into additions from jsonb_array_elements(entry->'bumps') b
    where b->>'id' ~ '^[a-f0-9]{24}$' and not exists (
      select from odonto_sales.offers f where f.platform='wiapy' and f.checkout_id=entry->>'checkout_id'
        and f.kind='bump' and f.variant=b->>'id' and not f.active
    );
    insert into odonto_sales.mapping_alerts(platform,checkout_id,variant)
      select distinct 'wiapy',entry->>'checkout_id',b->>'id' from jsonb_array_elements(additions) b
      where not exists (select from odonto_sales.offers f where f.platform='wiapy'
        and f.checkout_id=entry->>'checkout_id' and f.kind='bump' and f.variant=b->>'id')
      on conflict (platform,checkout_id,variant) do update set last_seen=now();
  end if;
  insert into odonto_sales.events(order_id,status,occurred_at,minor_amount,method,utm,bumps)
    values(order_in,state_in,(entry->>'occurred_at')::timestamptz,amount,entry->>'method',entry->'utm',additions);
  return 'accepted';
end;
$$;

create or replace function public.odonto_sales_report(from_day date, to_day date, page_index integer, filter_status text,
    filter_platform text, filter_currency text, filter_offer text, filter_country text)
returns jsonb language sql stable security invoker set search_path = '' as $$
with bounds as (
  select coalesce(from_day::timestamp at time zone 'America/Sao_Paulo','-infinity'::timestamptz) as start_at,
         (to_day+1)::timestamp at time zone 'America/Sao_Paulo' as end_at
), history as (
  select o.payment_id as reference, o.buyer_id, b.start_at, o.offer, o.platform, o.country, o.currency,
         o.parent_payment, f.product, f.plan, f.kind, f.language,
         p.occurred_at as paid_at, r.occurred_at as reversed_at,
         coalesce(r.occurred_at,z.occurred_at,p.occurred_at,c.occurred_at,d.occurred_at,u.occurred_at) as activity,
         coalesce(r.status,z.status,p.status,c.status,d.status,u.status) as status,
         coalesce(p.minor_amount,r.minor_amount,z.minor_amount,c.minor_amount,d.minor_amount,u.minor_amount) as amount,
         coalesce(p.method,r.method,z.method,c.method,d.method,u.method) as method,
         coalesce(p.utm->>'utm_source',u.utm->>'utm_source',r.utm->>'utm_source',d.utm->>'utm_source') as source,
         coalesce(p.utm->>'utm_campaign',u.utm->>'utm_campaign',r.utm->>'utm_campaign',d.utm->>'utm_campaign') as campaign,
         coalesce(x.extras,'[]'::jsonb) as extras,
         (z.status is not null and r.status is null) or r.status is not null and (p.status is null or p.minor_amount<>r.minor_amount
           or r.occurred_at<p.occurred_at) as review
  from odonto_sales.orders o join odonto_sales.offers f on f.code=o.offer cross join bounds b
  left join odonto_sales.events c on c.order_id=o.id and c.status='canceled' and c.occurred_at<b.end_at
  left join odonto_sales.events z on z.order_id=o.id and z.status='partial' and z.occurred_at<b.end_at
  left join odonto_sales.events p on p.order_id=o.id and p.status='paid' and p.occurred_at<b.end_at
  left join lateral (
    select jsonb_agg(jsonb_build_object('code',a.code,'name',a.plan,'cents',item->'cents') order by a.code) as extras
    from jsonb_array_elements(p.bumps) item join odonto_sales.offers a
      on a.platform='wiapy' and a.checkout_id=f.checkout_id and a.kind='bump' and a.variant=item->>'id'
  ) x on o.platform='wiapy'
  left join odonto_sales.events u on u.order_id=o.id and u.status='unpaid' and u.occurred_at<b.end_at
  left join odonto_sales.events d on d.order_id=o.id and d.status='credit_card_declined' and d.occurred_at<b.end_at
  left join lateral (
    select e.* from odonto_sales.events e where e.order_id=o.id and e.status in ('refunded','chargedback')
      and e.occurred_at<b.end_at order by e.occurred_at,e.status limit 1
  ) r on true
  where (filter_platform='all' or o.platform=filter_platform)
    and (filter_offer='all' or o.offer=filter_offer
         or x.extras @> jsonb_build_array(jsonb_build_object('code',filter_offer))) and (filter_country='all' or o.country=filter_country)
), movements as (
  select *, (paid_at>=start_at) is true as approved,
         (reversed_at>=start_at and not review) is true as reversed
  from history where greatest(activity,paid_at)>=start_at
), currencies as (
  select currency, count(*) as orders, coalesce(sum(amount) filter(where approved),0) as gross,
    coalesce(sum(amount) filter(where reversed),0) as deductions
    from movements group by currency
), selected as (
  select coalesce(nullif(filter_currency,'auto'),
    (select currency from currencies order by (currency='BRL') desc,orders desc,currency limit 1),
    (select f.currency from odonto_sales.offers f where f.code=filter_offer),
    case when filter_platform='hotmart' then 'USD' else 'BRL' end) as currency
), period as (
  select * from movements where currency=(select currency from selected)
), totals as (
  select count(*) as orders,
         count(*) filter(where approved) as paid,
         count(*) filter(where approved and buyer_id is null) as missing_buyers,
         count(distinct buyer_id) filter(where approved) as buyers,
         coalesce(sum(amount) filter(where approved),0) as gross,
         coalesce(sum(amount) filter(where reversed),0) as deductions,
         count(*) filter(where reversed and status='refunded') as refunds,
         count(*) filter(where reversed and status='chargedback') as disputes,
         count(*) filter(where status='unpaid') as pending,
         count(*) filter(where status='credit_card_declined') as declined,
         count(*) filter(where review) as reviews
  from period
), matching as (
  select (approved and buyer_id is null) as missing_buyer, reference, offer, product, plan, language, kind, platform, currency, country, parent_payment, status, activity, paid_at, reversed_at, amount, method, source, campaign, extras, review
  from period where (filter_status='missing_buyer' and approved and buyer_id is null) or filter_status='all' or status=filter_status or (filter_status='review' and review)
), items as (
  select * from matching order by activity desc,platform,reference limit 12 offset (page_index*12)
)
select jsonb_build_object(
  'currency',(select currency from selected),
  'currencies',coalesce((select jsonb_agg(to_jsonb(c) order by c.currency) from currencies c),'[]'::jsonb),
  'countries',coalesce((select jsonb_agg(distinct country order by country) from odonto_sales.orders),'[]'::jsonb),
  'totals',(select to_jsonb(t) from totals t),
  'count',(select count(*) from matching),
  'rows',coalesce((select jsonb_agg(to_jsonb(i) order by activity desc,platform,reference) from items i),'[]'::jsonb)
);
$$;

commit;
