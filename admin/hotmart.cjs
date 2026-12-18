'use strict';
const {receiver,identifier,isMap,attribution,contact}=require('./webhook.cjs');
const {validCurrency,ucode,validCountry}=require('./vendas.cjs');

// https://developers.hotmart.com/docs/pt-BR/2.0.0/webhook/purchase-webhook/
const events=new Map([
  ['PURCHASE_APPROVED','paid'],['PURCHASE_COMPLETE','paid'],['PURCHASE_REFUNDED','refunded'],
  ['PURCHASE_CHARGEBACK','chargedback'],['PURCHASE_CANCELED','canceled'],['PURCHASE_EXPIRED','canceled'],
  ['PURCHASE_BILLET_PRINTED','unpaid'],['PURCHASE_DELAYED','unpaid']
]);
function stamp(n) {
  if(typeof n==='string'&&/^\d{13}$/.test(n))n=Number(n);
  if(!Number.isSafeInteger(n)||n<946684800000||n>9999999999999)throw Error('date');
  return new Date(n).toISOString();
}
// Converter uma única vez, sem misturar moeda da oferta, moeda cobrada e comissão.
function minor(value,currency) {
  const scale=new Intl.NumberFormat('en',{style:'currency',currency}).resolvedOptions().maximumFractionDigits;
  const [units,frac='']=String(value).split('.');
  if(typeof value!=='number'||!Number.isFinite(value)||value<0||!/^\d+$/.test(units)||
     !/^\d*$/.test(frac)||frac.length>scale)throw Error('amount');
  const amount=Number(units+frac.padEnd(scale,'0'));
  if(!Number.isSafeInteger(amount))throw Error('amount');
  return amount;
}
// Dados opcionais. Uma comissão ausente ou malformada não invalida a compra.
function producerUSD(list) {
  const entries=Array.isArray(list)?list.filter(c=>c?.source==='PRODUCER'):[];
  if(entries.length!==1)return {};
  const c=entries[0],fx=c.currency_conversion;
  const value=c.currency_value==='USD'?c.value:fx?.converted_to_currency==='USD'?fx.converted_value:null;
  try{return {producer_usd:minor(value,'USD')};}catch{return {};}
}
function normalize(body) {
  if(!isMap(body)||body.version!=='2.0.0'||!identifier(body.id)||typeof body.event!=='string')throw Error('event');
  if(!events.has(body.event))return null;
  const {purchase:p,product,buyer,subscription}=body.data||{};
  if(!isMap(p)||!identifier(p.transaction)||typeof product?.ucode!=='string'||!ucode.test(product.ucode))throw Error('purchase');
  if(subscription?.subscriber?.code||subscription?.id||p.recurrence_number>1)return null;
  const country=String(p.checkout_country?.iso||'').toUpperCase();
  if(country==='BR')return null;
  if(!validCountry(country))throw Error('country');
  const currency=p.full_price?.currency_value;
  if(currency==='BRL')return null;
  if(!validCurrency(currency))throw Error('currency');
  let status=events.get(body.event);
  if(p.status==='PARTIALLY_REFUNDED')status='partial';
  if(p.status==='COMPLETED'&&body.event!=='PURCHASE_COMPLETE')throw Error('status');
  const completed=body.event==='PURCHASE_COMPLETE'&&p.status==='COMPLETED';
  if(status==='paid'&&!completed&&!['APPROVED','COMPLETE'].includes(p.status))throw Error('status');
  const when=stamp(status==='paid'?(p.approved_date??body.creation_date):body.creation_date);
  // Na compra principal, a Hotmart pode omitir o pai ou repetir a própria transação.
  const group=p.order_bump?.is_order_bump===true?p.order_bump.parent_purchase_transaction:null;
  const parent=group==null||group===''||group===p.transaction?null:group;
  if(parent!==null&&!identifier(parent))throw Error('parent');
  const method=new Map([['CREDIT_CARD','credit_card'],['BILLET','boleto'],['BOLETO','boleto'],['PIX','pix']]).get(p.payment?.type)||null;
  const origin=p.origin||{};
  const utm=attribution({src:origin.src,sck:origin.sck,xcod:origin.xcod,utm_source:origin.src,utm_campaign:origin.sck||origin.xcod});
  // O ID do produto complementa o ucode. Nunca usar o código público como ucode.
  // Não transforme um ID divergente em um evento legado sem identificador.
  const pid=typeof product.id==='string'&&/^[1-9][0-9]*$/.test(product.id)?Number(product.id):product.id;
  if(pid!=null&&(!Number.isSafeInteger(pid)||pid<=0))throw Error('product');
  const identity=pid==null?{}:{product_id:pid};
  return {platform:'hotmart',...identity,...(status==='paid'?producerUSD(body.data.commissions):{}),checkout_id:product.ucode.toLowerCase(),variant:identifier(p.offer?.code)?p.offer.code:'missing',
    payment_id:p.transaction,country,currency,status,minor_amount:minor(p.full_price.value,currency),
    occurred_at:when,created_at:stamp(p.order_date??p.approved_date??body.creation_date),
    parent_payment:parent,method,email:contact(buyer?.email,status),utm,bumps:[]};
}
const createWebhook=options=>receiver(options,'hotmart','x-hotmart-hottok',normalize);
module.exports={createWebhook,normalize,minor};
