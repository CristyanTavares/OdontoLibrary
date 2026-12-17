-- Somente leitura. Não chama o webhook nem recria as funções de 16/12.
-- Recorte histórico até o momento da consulta. Valores em unidades mínimas da moeda.
-- As linhas sem comprador incluem aprovações mesmo que depois estornadas.
with expected(variant, plano) as (
  values ('voyd1nmu','Básico'),('crhwhuol','Upgrade'),('dgz9cdaz','Completo')
), catalog as (
  select x.variant,x.plano,f.code,f.checkout_id,f.language,f.currency,f.active
  from expected x left join odonto_sales.offers f
    on f.platform='hotmart' and f.variant=x.variant
), sales as (
  select o.id,o.platform,o.country,o.currency,o.offer,f.product,f.language,f.plan,f.variant,
    case when o.buyer_id is null then 1 else 0 end as sem_vinculo,
    p.occurred_at,p.minor_amount
  from odonto_sales.orders o
  join odonto_sales.offers f on f.code=o.offer and f.platform=o.platform
  join odonto_sales.events p on p.order_id=o.id and p.status='paid'
), overview as (
  select '1. Aprovações' as grupo,platform as canal, '-' as pais,currency as moeda,
    'Todos os produtos' as item,count(*) as aprovacoes,coalesce(sum(sem_vinculo),0) as sem_comprador,
    sum(minor_amount) as bruto_unidades_minimas,min(occurred_at) as primeira_aprovacao
  from sales group by platform,currency
  union all
  select '2. Ofertas ES','hotmart','-',coalesce(c.currency,'-'),
    c.plano||' · '||c.variant||' · '||
    case when c.code is null then 'ausente'
      when (select count(*) from catalog k where k.variant=c.variant)>1 then 'código em conflito'
      when (select count(distinct checkout_id) from catalog)>1 then 'ucodes distintos'
      when c.language<>'es' or c.currency<>'USD' then 'conferir edição'
      when not c.active then 'pausada' else 'ativa' end,
    null,null,null,null
  from catalog c
  union all
  select '3. Bucomaxilo ES',s.platform,s.country,s.currency,c.plano||' · '||c.variant,
    count(*),sum(s.sem_vinculo),sum(s.minor_amount),min(s.occurred_at)
  from sales s join catalog c on c.code=s.offer
  where s.platform='hotmart' and s.language='es'
  group by s.platform,s.country,s.currency,c.plano,c.variant
  union all
  select '4. Sem comprador',platform,country,currency,
    product||' · '||plan||' · '||language||' · '||variant,
    count(*),sum(sem_vinculo),sum(minor_amount),min(occurred_at)
  from sales where sem_vinculo=1
  group by platform,country,currency,product,plan,language,variant
)
select * from overview order by grupo,canal,moeda,pais,item;
