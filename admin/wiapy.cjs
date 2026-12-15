'use strict';
const {receiver,identifier,cents,isMap,attribution,contact}=require('./webhook.cjs');
const states=new Set(['unpaid','credit_card_declined','paid','refunded','chargedback']);
function instant(value) {
  if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/.test(value)
    || !Number.isFinite(Date.parse(value)))throw Error('date');
  return new Date(value).toISOString();
}

function normalize(body) {
  if(!isMap(body)||!identifier(body.checkout?.id))throw Error('checkout');
  const {payment:p,checkout,tracking}=body;
  if(p===null || p?.type==='subscription')return null;
  if([checkout.country,p?.country].some(c=>typeof c==='string'&&c.toUpperCase()!=='BR'))return null;
  if(!isMap(p)||p.type!=='payment'||!identifier(p.id)||!states.has(p.status)||!cents(p.amount)||
    (p.currency!=null&&p.currency!=='BRL')||(checkout.currency!=null&&checkout.currency!=='BRL'))throw Error('payment');
  const when=instant(p.dt_update);
  const created=instant(p.dt_create);
  if(when<created)throw Error('date');
  const method=['pix','credit_card','boleto'].includes(p.payment_method)?p.payment_method:null;
  const email=contact(body.customer?.email,p.status);
  const utm=attribution(Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term']
    .map(k=>[k,tracking?.[k]])));
  const extras=checkout.orderbump??[];
  if(!Array.isArray(extras)||extras.length>100)throw Error('extras');
  const bumps=extras.map(item=>{
    if(!identifier(item?.id)||!cents(item.amount))throw Error('extra');
    return {id:item.id,cents:item.amount};
  });
  return {platform:'wiapy',country:'BR',currency:'BRL',checkout_id:checkout.id,
    variant:cents(checkout.amount)?String(checkout.amount):'missing',
    payment_id:p.id,status:p.status,minor_amount:p.amount,created_at:created,occurred_at:when,
    method,email,utm,bumps};
}
const createWebhook=options=>receiver(options,'wiapy','authorization',normalize);
module.exports={createWebhook,normalize};
