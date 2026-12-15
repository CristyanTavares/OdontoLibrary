-- Primeira migração comercial. Instalar apenas no projeto da OdontoLibrary.
begin;
create schema odonto_sales;
revoke all on schema odonto_sales from public, anon, authenticated;
grant usage on schema odonto_sales to service_role;

create table odonto_sales.offers (
  code text primary key default gen_random_uuid()::text,
  platform text not null,
  checkout_id text not null check (checkout_id ~ '^[a-zA-Z0-9_-]{1,96}$'),
  variant text not null check (variant ~ '^[a-zA-Z0-9_-]{1,96}$'),
  product text not null check(length(btrim(product)) between 1 and 90),
  plan text not null check(length(btrim(plan)) between 1 and 90),
  kind text not null check(kind in ('main','upgrade','upsell','downsell','bump')),
  language text not null check(language ~ '^[a-z]{2}$'),
  currency text not null check(currency ~ '^[A-Z]{3}$'),
  active boolean not null default true,
  market text generated always as (case platform when 'wiapy' then 'BR' else 'INTL' end) stored,
  check (variant<>'missing'),
  check ((platform='wiapy' and checkout_id ~ '^[a-f0-9]{24}$' and currency='BRL' and language='pt'
          and (case when kind='bump' then variant ~ '^[a-f0-9]{24}$' else variant ~ '^[1-9][0-9]{0,9}$' end))
      or (platform='hotmart' and currency<>'BRL' and checkout_id ~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$')),
  unique(platform,checkout_id,variant),
  unique(platform,code)
);

-- Wiapy distingue os planos no mesmo checkout pelo valor-base (centavos).
-- Para adicionais, variant é o identificador do adicional. Hotmart usa ucode + código da oferta.
insert into odonto_sales.offers(code,platform,checkout_id,variant,product,plan,kind,language,currency) values
  ('buco-br-vol1-1','wiapy','6b19c6d138c8935de4370f9c','3790','Bucomaxilo · Vol. 1','Básico','main','pt','BRL'),
  ('buco-br-vol1-2','wiapy','6b19c6d138c8935de4370f9c','5790','Bucomaxilo · Vol. 1','Completo','main','pt','BRL'),
  ('buco-br-vol1-3','wiapy','6b19c6d138c8935de4370f9c','4790','Bucomaxilo · Vol. 1','Upgrade','upgrade','pt','BRL'),
  ('buco-br-vol1-extra-1','wiapy','6b19c6d138c8935de4370f9c','6b19cae423250c167cdbb284','Bucomaxilo · Vol. 1','Marcos anatômicos em TC e TCFC','bump','pt','BRL'),
  ('buco-br-vol1-extra-2','wiapy','6b19c6d138c8935de4370f9c','6b19cb259b41e60ee4843d98','Bucomaxilo · Vol. 1','Conversa e consentimento visual','bump','pt','BRL'),
  ('buco-br-vol1-extra-3','wiapy','6b19c6d138c8935de4370f9c','6b19cb5023250c167cdbcfb0','Bucomaxilo · Vol. 1','Desafios clínicos e casos complexos','bump','pt','BRL'),
  ('odonto-ped-1','wiapy','6b207d08d7ccec9ebaf35b65','2790','Odontopediatria · Vol. 1','Básico','main','pt','BRL'),
  ('odonto-ped-2','wiapy','6b207d08d7ccec9ebaf35b65','4790','Odontopediatria · Vol. 1','Completo','main','pt','BRL'),
  ('odonto-ped-3','wiapy','6b207d08d7ccec9ebaf35b65','3790','Odontopediatria · Vol. 1','Upgrade','upgrade','pt','BRL'),
  ('odonto-ped-extra-1','wiapy','6b207d08d7ccec9ebaf35b65','6b207f1889fd16daef2369f3','Odontopediatria · Vol. 1','Caderno de treino · 60 questões','bump','pt','BRL'),
  ('odonto-ped-extra-2','wiapy','6b207d08d7ccec9ebaf35b65','6b207f6bd7ccec9ebaf41277','Odontopediatria · Vol. 1','Prescrição e anestesia pediátrica','bump','pt','BRL'),
  ('odonto-ped-extra-3','wiapy','6b207d08d7ccec9ebaf35b65','6b1a08c65cbcc609056e4b1a','Odontopediatria · Vol. 1','Endodontia Clínica','bump','pt','BRL'),
  ('odonto-ped-extra-4','wiapy','6b207d08d7ccec9ebaf35b65','6b2081728079aa78c69b9fa2','Odontopediatria · Vol. 1','Bucomaxilo · Vol. 1','bump','pt','BRL'),
  ('buco-br-vol2-1','wiapy','6b20a9bc8e5ac86a66a1aea0','4790','Bucomaxilo · Vol. 2','Upsell','upsell','pt','BRL'),
  ('buco-br-vol2-2','wiapy','6b20a9bc8e5ac86a66a1aea0','3790','Bucomaxilo · Vol. 2','Downsell','downsell','pt','BRL'),
  ('buco-br-vol2-extra-1','wiapy','6b20a9bc8e5ac86a66a1aea0','6b20ad5d8079aa78c6a6a0be','Bucomaxilo · Vol. 2','Bucomaxilo · Vol. 3','bump','pt','BRL'),
  ('endo-br-1','wiapy','6b02356189843186c061c974','2790','Endodontia Clínica','Completo','main','pt','BRL'),
  ('endo-br-extra-1','wiapy','6b02356189843186c061c974','6b023bd089843186c062a468','Endodontia Clínica','Tabela mestra de motores','bump','pt','BRL'),
  ('endo-br-extra-2','wiapy','6b02356189843186c061c974','6b023b6af6f34fd109a7fbe2','Endodontia Clínica','Materiais e compatibilidade','bump','pt','BRL'),
  ('endo-br-extra-3','wiapy','6b02356189843186c061c974','6b023aa395ecbc27e690f0b5','Endodontia Clínica','Farmacologia e prescrição','bump','pt','BRL'),
  ('endo-br-extra-4','wiapy','6b02356189843186c061c974','6b0237cff6f34fd109a74a31','Endodontia Clínica','Combo de três adicionais','bump','pt','BRL'),
  ('endo-br-extra-5','wiapy','6b02356189843186c061c974','6b0242bb89843186c063c43b','Endodontia Clínica','50 casos clínicos ilustrados','bump','pt','BRL'),
  ('protese-es-1','hotmart','0ea57a1f-c34e-4acd-b6a3-6b2986d8108d','ic9x73np','Prótese sobre Implantes','Básico','main','es','USD'),
  ('protese-es-2','hotmart','0ea57a1f-c34e-4acd-b6a3-6b2986d8108d','cxhkbbcd','Prótese sobre Implantes','Completo','main','es','USD'),
  ('protese-es-3','hotmart','0ea57a1f-c34e-4acd-b6a3-6b2986d8108d','lm5lrou9','Prótese sobre Implantes','Upgrade','upgrade','es','USD'),
  ('buco-en-1','hotmart','1bf06cc4-f8b6-4576-b74c-6c867dbbdaa4','wa7e55c8','Bucomaxilo · Vol. 1','Básico','main','en','USD'),
  ('buco-en-2','hotmart','1bf06cc4-f8b6-4576-b74c-6c867dbbdaa4','nkblb0dj','Bucomaxilo · Vol. 1','Completo','main','en','USD'),
  ('buco-en-3','hotmart','1bf06cc4-f8b6-4576-b74c-6c867dbbdaa4','5kqt5uqg','Bucomaxilo · Vol. 1','Upgrade','upgrade','en','USD'),
  ('endo-es-1','hotmart','bb2cae99-83ae-4a68-be24-b25f77b45e2a','vki7ml71','Endodontia Clínica','Básico','main','es','USD'),
  ('endo-es-2','hotmart','bb2cae99-83ae-4a68-be24-b25f77b45e2a','89rst677','Endodontia Clínica','Completo','main','es','USD'),
  ('endo-es-3','hotmart','bb2cae99-83ae-4a68-be24-b25f77b45e2a','5avr3fn3','Endodontia Clínica','Upgrade','upgrade','es','USD'),
  ('endo-en-1','hotmart','db675aa1-a291-4b1d-b8f9-5422a99da968','515oy54z','Endodontia Clínica','Básico','main','en','USD'),
  ('endo-en-2','hotmart','db675aa1-a291-4b1d-b8f9-5422a99da968','tgrdykp7','Endodontia Clínica','Completo','main','en','USD'),
  ('endo-en-3','hotmart','db675aa1-a291-4b1d-b8f9-5422a99da968','gl5i37vm','Endodontia Clínica','Upgrade','upgrade','en','USD'),
  ('endo-it-1','hotmart','c3f0e6ed-47e3-407d-9dfc-5a55f3f59938','oytmznef','Endodontia Clínica','Completo','main','it','EUR');

-- Só um aviso para um checkout conhecido sem variante correspondente. Nenhum dado do comprador.
create table odonto_sales.mapping_alerts (
  platform text not null, checkout_id text not null, variant text not null,
  last_seen timestamptz not null default now(),
  primary key(platform,checkout_id,variant)
);
create table odonto_sales.buyers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check (email = lower(btrim(email)) and length(email) between 5 and 254),
  recorded_at timestamptz not null default now()
);

create table odonto_sales.orders (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  payment_id text not null check (payment_id ~ '^[A-Za-z0-9_-]{1,96}$'),
  offer text not null,
  country text not null check(country ~ '^[A-Z]{2}$'),
  currency text not null check(currency ~ '^[A-Z]{3}$'),
  parent_payment text check(parent_payment ~ '^[a-zA-Z0-9_-]{1,96}$'),
  check ((platform='wiapy' and country='BR' and currency='BRL') or
         (platform='hotmart' and country<>'BR' and currency<>'BRL')),
  buyer_id uuid references odonto_sales.buyers(id),
  created_at timestamptz not null,
  unique(platform, payment_id),
  foreign key(platform,offer) references odonto_sales.offers(platform,code)
);

-- O status de uma compra avulsa pode ser reenviado com outro dt_update.
-- Uma única ocorrência de cada estado por pagamento, inclusive sob concorrência.
create table odonto_sales.events (
  order_id uuid not null references odonto_sales.orders(id),
  status text not null check (status in ('unpaid','credit_card_declined','paid','refunded','chargedback','canceled','partial')),
  occurred_at timestamptz not null,
  recorded_at timestamptz not null default now(),
  minor_amount bigint not null check (minor_amount between 0 and 9007199254740991),
  method text check (method in ('pix','boleto','credit_card')),
  utm jsonb not null check (jsonb_typeof(utm) = 'object'),
  bumps jsonb not null check (jsonb_typeof(bumps) = 'array'),
  primary key(order_id,status)
);
create index sales_events_time on odonto_sales.events(occurred_at);
create index sales_by_buyer on odonto_sales.orders(buyer_id);
create index sales_by_offer on odonto_sales.orders(platform,offer);

alter table odonto_sales.mapping_alerts enable row level security;
alter table odonto_sales.offers enable row level security;
alter table odonto_sales.buyers enable row level security;
alter table odonto_sales.orders enable row level security;
alter table odonto_sales.events enable row level security;
revoke all on all tables in schema odonto_sales from public, anon, authenticated, service_role;
grant select on all tables in schema odonto_sales to service_role;
grant insert on odonto_sales.orders, odonto_sales.buyers, odonto_sales.events to service_role;
grant update (buyer_id) on odonto_sales.orders to service_role;


grant insert,update(last_seen) on odonto_sales.mapping_alerts to service_role;
grant insert,update(active) on odonto_sales.offers to service_role;

create function public.odonto_offer_catalog()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'offers',coalesce((select jsonb_agg(to_jsonb(f) order by product,platform,language,kind,plan) from odonto_sales.offers f),'[]'),
    'alerts',coalesce((select jsonb_agg(to_jsonb(a) order by last_seen desc) from odonto_sales.mapping_alerts a
        where (a.variant<>'missing' or a.last_seen>=now()-interval '7 days')
          and not exists (select from odonto_sales.offers f where f.platform=a.platform and
           f.checkout_id=a.checkout_id and f.variant=a.variant)),'[]')
  );
$$;

create function public.odonto_manage_offer(change jsonb)
returns text language plpgsql security invoker set search_path = '' as $$
begin
  if change->>'action'='toggle' then
    update odonto_sales.offers set active=(change->>'active')::boolean
      where code=change->>'code' and active<>(change->>'active')::boolean;
    if not found then return 'conflict'; end if;
  elsif change->>'action'='create' then
    insert into odonto_sales.offers(platform,checkout_id,variant,product,plan,kind,language,currency)
    values (change->>'platform',change->>'checkout_id',change->>'variant',change->>'product',
            change->>'plan',change->>'kind',change->>'language',change->>'currency')
    on conflict (platform,checkout_id,variant) do nothing;
    if not found then return 'conflict'; end if;
  else
    raise exception 'invalid action';
  end if;
  return 'saved';
end;
$$;

-- Confere os identificadores antes de transmitir e-mail, UTMs ou valores pagos ao banco.
-- Uma pausa bloqueia novos pedidos, mantendo a conciliação dos pedidos já conhecidos.
create function public.odonto_match_offer(route jsonb)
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
  if exists(select from odonto_sales.offers f where f.platform=provider and f.checkout_id=external_id
            and f.active and (provider<>'wiapy' or f.kind<>'bump')) then
    insert into odonto_sales.mapping_alerts(platform,checkout_id,variant) values(provider,external_id,option_id)
      on conflict (platform,checkout_id,variant) do update set last_seen=now();
    return 'unmapped';
  end if;
  return 'ignored';
end;
$$;

create function public.odonto_apply_sale(entry jsonb)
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
    return 'duplicate';
  end if;
  if state_in='paid' and address is not null then
    insert into odonto_sales.buyers(email) values(address) on conflict(email) do nothing;
    select id into strict buyer from odonto_sales.buyers where email=address;
    update odonto_sales.orders set buyer_id=buyer where id=order_in;
  end if;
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

-- Um pedido por linha. Aprovações e devoluções entram no dia de cada movimento.
-- O estado é calculado até o fim do período, independentemente da ordem de chegada.
create function public.odonto_sales_report(from_day date, to_day date, page_index integer, filter_status text,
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
  select reference, offer, product, plan, language, kind, platform, currency, country, parent_payment, status, activity, paid_at, reversed_at, amount, method, source, campaign, extras, review
  from period where filter_status='all' or status=filter_status or (filter_status='review' and review)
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

revoke all on function public.odonto_match_offer(jsonb) from public,anon,authenticated;
grant execute on function public.odonto_match_offer(jsonb) to service_role;
revoke all on function public.odonto_apply_sale(jsonb) from public,anon,authenticated;
grant execute on function public.odonto_apply_sale(jsonb) to service_role;
revoke all on function public.odonto_offer_catalog() from public,anon,authenticated;
grant execute on function public.odonto_offer_catalog() to service_role;
revoke all on function public.odonto_manage_offer(jsonb) from public,anon,authenticated;
grant execute on function public.odonto_manage_offer(jsonb) to service_role;
revoke all on function public.odonto_sales_report(date,date,integer,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.odonto_sales_report(date,date,integer,text,text,text,text,text) to service_role;
commit;
