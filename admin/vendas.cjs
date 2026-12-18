'use strict';

const {day}=require('../public/admin/metricas.js');
const base='https://byacldrpqyjkhbehkdhg.supabase.co/rest/v1/rpc/';
const configured=(token,platform='wiapy')=>typeof token==='string'&&/^[\x21-\x7e]{16,256}$/.test(token)
  &&(platform==='hotmart'||token.length>=32);
const states=['paid','refunded','chargedback','unpaid','credit_card_declined','canceled','partial'];
const kinds=['main','upgrade','upsell','downsell','bump'];
const platforms=['wiapy','hotmart'];
const ucode=/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const currencies=new Set(Intl.supportedValuesOf('currency'));
const validCurrency=s=>currencies.has(s);
const regions=new Intl.DisplayNames('pt',{type:'region',fallback:'none'});
const validCountry=s=>typeof s==='string'&&/^[A-Z]{2}$/.test(s)&&s!=='ZZ'&&!!regions.of(s);
const id=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,96}$/.test(s);
const label=s=>typeof s==='string'&&!/[@\u0000-\u001f]|%40/i.test(s)?s.trim().slice(0,240):null;
const date=s=>s===null?null:new Date(s).toISOString();
const count=n=>Number.isSafeInteger(n)&&n>=0;
const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))
  && new Date(s).toISOString().startsWith(s)&&s>='2000-01-01';

async function rpc({secret,request},fn,params) {
  const res=await request(new URL(fn,base),{method:'POST',cache:'no-store',redirect:'error',
    headers:{apikey:secret,'Content-Type':'application/json'},body:JSON.stringify(params),
    signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error('database');
  return res.json();
}

function parameters(body,time) {
  const {from=null,to=day(time),page=0,status='all',platform='all',country='all',offer='all',currency='auto'}=body;
  if(!validDay(to)||to>day(time)||(from!==null&&(!validDay(from)||from>to))||
    !count(page)||page>1000000||!['all','review','missing_buyer',...states].includes(status)||
    !['all',...platforms].includes(platform)||!id(offer)||(country!=='all'&&!validCountry(country))||
    (currency!=='auto'&&!validCurrency(currency)))return null;
  return {from_day:from,to_day:to,page_index:page,filter_status:status,filter_platform:platform,
    filter_currency:currency,filter_offer:offer,filter_country:country};
}

function change(input) {
  if(input?.action==='toggle'&&id(input.code)&&typeof input.active==='boolean')
    return {action:'toggle',code:input.code,active:input.active};
  if(input?.action!=='create')return null;
  const {platform,kind,language,currency,variant,checkout_id}=input;
  const product=label(input.product),plan=label(input.plan);
  if(!product||/[<>]/.test(product+plan)||product.length>90||!plan||plan.length>90||!platforms.includes(platform)||!kinds.includes(kind)||
     !id(variant)||variant==='missing'||!id(checkout_id)||!validCurrency(currency)||
     typeof language!=='string'||!/^[a-z]{2}$/.test(language))return null;
  if(platform==='wiapy') {
    if(language!=='pt'||currency!=='BRL'||!/^[a-f0-9]{24}$/i.test(checkout_id)||
       (kind==='bump'?!/^[a-f0-9]{24}$/.test(variant):(!/^[1-9]\d{0,9}$/.test(variant)||Number(variant)>2147483647)))return null;
  } else if(currency==='BRL'||!ucode.test(checkout_id))return null;
  return {action:'create',platform,checkout_id:checkout_id.toLowerCase(),variant,product,plan,kind,language,currency};
}

function catalog(data) {
  const offers=data.offers.map(row=>{
    const offer=change({...row,action:'create'});
    if(!offer||!id(row.code)||typeof row.active!=='boolean')throw Error('offer');
    const {action,...fields}=offer;
    return {...fields,code:row.code,active:row.active};
  });
  const alerts=data.alerts.map(({platform,checkout_id,variant,last_seen})=>{
    if(!platforms.includes(platform)||!id(checkout_id)||!id(variant))throw Error('alert');
    return {platform,checkout_id,variant,last_seen:date(last_seen)};
  });
  return {offers,alerts};
}

// Nunca devolver um identificador de comprador. Ausência do campo não equivale à falta de e-mail.
function missingEmail(r) {
  if(!r.paid_at)return null;
  for(const k of ['missing_email','missing_buyer','without_email'])if(typeof r[k]==='boolean')return r[k];
  for(const k of ['has_buyer','has_email','buyer_linked','buyer_identified'])if(typeof r[k]==='boolean')return !r[k];
  return null;
}

// Projetar o contrato público do painel, mesmo se a consulta passar a retornar outras colunas.
function project(report) {
  if(!count(report?.count)||!Array.isArray(report.rows)||report.rows.length>12||report.rows.length>report.count)
    throw Error('report');
  const totals={};
  for(const k of ['orders','paid','buyers','gross','deductions','refunds','disputes','pending','declined','reviews']) {
    if(!count(report.totals?.[k]))throw Error('total');
    totals[k]=report.totals[k];
  }
  for(const key of ['commissions','reversed_commissions','missing_commissions','missing_reversals'])
    if(report.currency!=='BRL'&&count(report.totals[key]))totals[key]=report.totals[key];
  if(count(report.totals.missing_buyers))totals.missing_buyers=report.totals.missing_buyers;
  if(!validCurrency(report.currency)||!report.countries.every(validCountry))throw Error('market');
  const currencies=report.currencies.map(({currency,orders,gross,deductions})=>{
    if(!validCurrency(currency)||![orders,gross,deductions].every(count))throw Error('totals');
    return {currency,orders,gross,deductions};
  });
  const rows=report.rows.map(r=>{
    if(!states.includes(r.status)||!count(r.amount)||typeof r.review!=='boolean'||!r.activity||
      !id(r.reference)||!id(r.offer)||!platforms.includes(r.platform)||!kinds.includes(r.kind)||
      !validCountry(r.country)||r.currency!==report.currency||!/^[a-z]{2}$/.test(r.language))throw Error('row');
    const extras=r.extras.map(({code,name,cents})=>{
      if(!id(code)||!label(name)||!count(cents))throw Error('extra');
      return {code,name:label(name),cents};
    });
    const missing=missingEmail(r);
    return {reference:r.reference,missing_email:missing,missing_buyer:missing,status:r.status,activity:date(r.activity),paid_at:date(r.paid_at),
      reversed_at:date(r.reversed_at),amount:r.amount,...(r.platform==='hotmart'&&count(r.producer_usd)?{producer_usd:r.producer_usd}:{}),extras,review:r.review,platform:r.platform,
      parent_payment:id(r.parent_payment)?r.parent_payment:null,offer:r.offer,country:r.country,currency:r.currency,
      product:label(r.product),plan:label(r.plan),kind:r.kind,language:r.language,
      method:['pix','boleto','credit_card'].includes(r.method)?r.method:null,
      source:label(r.source),campaign:label(r.campaign)};
  });
  return {totals,rows,count:report.count,currencies,currency:report.currency,countries:report.countries};
}
module.exports={rpc,configured,parameters,project,catalog,change,ucode,validCountry,validCurrency};
