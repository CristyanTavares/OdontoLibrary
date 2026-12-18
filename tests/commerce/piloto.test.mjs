import {test, before, beforeEach, after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {JSDOM} from 'jsdom';
import {Script} from 'node:vm';
import {setTimeout as delay} from 'node:timers/promises';
import {createWebhook as hotmartWebhook} from '../../admin/hotmart.cjs';
const checkoutId='6b02356189843186c061c974';
import {createWebhook} from '../../admin/wiapy.cjs';
import {createHandler} from '../../admin/acesso.cjs';
import {ofertas} from '../../scripts/ofertas.mjs';

const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const token=randomBytes(32).toString('hex'), secret='sb_secret_testing', password=randomBytes(20).toString('hex');
const origin='https://odontolibrary.com';
const headers={host:'odontolibrary.com',origin,'content-type':'application/json'};
const clock=()=>Date.parse('2026-12-20T16:00:00Z');
const db=new PGlite();
const calls=[];
const input=(id,status='paid',amount=2790,time='2026-12-15T14:15:20.000Z')=>({
  payment:{id,status,amount,type:'payment',payment_method:'pix',dt_create:'2026-12-10T16:00:00.000Z',dt_update:time,
    pix_boleto:{code:'nao-salvar-pix'}},
  customer:{name:'Nome privado',email:'Leitor@EXAMPLE.invalid',mobile_phone:'telefone-privado',document:'nao-salvar-doc'},
  checkout:{id:checkoutId,title:'Atlas Visual de Endodontia Clínica',amount:2790,orderbump:[]},
  products:[{itens:[{url:'https://example.invalid/livro-pago'}]}],
  tracking:{utm_source:'facebook',utm_campaign:'Campanha 1',ip:'192.0.2.20',fbp:'nao-salvar-fbp',utm_term:'excluir@example.invalid'}
});

async function request(url,init) {
  assert.equal(url.origin,'https://byacldrpqyjkhbehkdhg.supabase.co');
  assert.equal(init.headers.apikey,secret);
  assert.equal(init.redirect,'error');
  if(url.pathname==='/rest/v1/odonto_suggestions')return Response.json([],{headers:{'content-range':'*/0'}});
  assert.equal(init.method,'POST');
  const body=JSON.parse(init.body);
  calls.push(body);
  const fn=url.pathname.split('/').pop();
  const args={
    odonto_apply_sale:[body.entry],odonto_match_offer:[body.route],
    odonto_manage_offer:[body.change],odonto_offer_catalog:[],
    odonto_sales_report:[body.from_day,body.to_day,body.page_index,body.filter_status,
      body.filter_platform,body.filter_currency,body.filter_offer,body.filter_country]
  }[fn];
  assert.ok(args);
  const result=await db.query('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',
    args.map(a=>a&&typeof a==='object'?JSON.stringify(a):a));
  return Response.json(result.rows[0].value);
}
const hook=createWebhook({secret,token,request});
const hottok=randomBytes(16).toString('hex');
const hot=hotmartWebhook({secret,token:hottok,request});
const admin=createHandler({secret,password,salesToken:token,hotmartToken:hottok,request,now:clock});
async function invoke(handler,body,extra={},method='POST') {
  const res={headers:{},setHeader(k,v){this.headers[k]=v;},end(v){this.json=JSON.parse(v);}};
  await handler({body,method,headers:{...headers,...extra}},res);
  return res;
}
const submit=(data,extra={})=>invoke(hook,data,{authorization:token,...extra});
let cookie;
async function report(params={}) {
  const r=await invoke(admin,{action:'vendas',...params},{cookie});
  assert.equal(r.statusCode,200);
  return r.json;
}
before(async()=>{
  await db.exec('create role service_role bypassrls; create role anon; create role authenticated;');
  await db.exec(read('supabase/migrations/20261215000100_odonto_suggestions.sql'));
  await db.exec(read('supabase/migrations/20261215000200_odonto_sales.sql'));
  await db.exec(read('supabase/migrations/20261216000100_odonto_bucomaxilo_es.sql'));
  await db.exec(read('supabase/migrations/20261217000200_comissoes_usd.sql'));
  await db.exec('set role service_role');
  cookie=(await invoke(admin,{action:'login',password})).headers['Set-Cookie'].split(';')[0];
});
after(async()=>{await db.close();});
beforeEach(async()=>{
  await db.exec('reset role; truncate odonto_sales.events,odonto_sales.orders,odonto_sales.buyers,odonto_sales.mapping_alerts; delete from odonto_sales.offers where length(code)=36; update odonto_sales.offers set active=true; set role service_role;');
  calls.length=0;
});

test('autenticação, formatos, escopo e falhas de conexão',async()=>{
  const payment=input('A');
  assert.equal(ofertas.endodontia.planos[0].checkout,'https://pay.wiapy.com/FHvERJyl9vYI');
  assert.equal((await invoke(hook,payment)).statusCode,401);
  assert.equal((await invoke(hook,payment,{},'GET')).statusCode,405);
  assert.equal((await submit(payment,{authorization:'incorreto'})).statusCode,401);
  assert.equal((await submit(payment,{'content-type':'text/plain'})).statusCode,415);
  assert.equal((await submit(payment,{'content-length':'200000'})).statusCode,413);
  assert.equal((await invoke(createWebhook({secret,request}),payment)).statusCode,503);
  for(const event of [{...payment,checkout:{id:'outro'}},{...payment,payment:null},
      {...payment,payment:{...payment.payment,type:'subscription'}}]) {
    assert.equal((await submit(event)).json.status,'ignored');
  }
  for(const change of [{amount:-1},{amount:27.9},{amount:'2790'},{status:'strange'},{dt_update:'x'},{currency:'USD'},{id:null}])
    assert.equal((await submit({...payment,payment:{...payment.payment,...change}})).statusCode,400);
  assert.equal((await invoke(admin,{action:'vendas'})).statusCode,401);
  assert.equal((await invoke(admin,{action:'vendas'},{cookie,origin:'https://example.invalid'})).statusCode,403);
  for(const params of [{page:-1},{page:1.1},{status:'unknown'},{from:'2026-02-30'},{from:'2026-12-15',to:'2026-11-15'}])
    assert.equal((await invoke(admin,{action:'vendas',...params},{cookie})).statusCode,400);
  const off=createHandler({secret,password,request,now:clock});
  assert.equal((await invoke(off,{action:'vendas'},{cookie})).json.enabled,false);
  assert.deepEqual(calls,[{route:{platform:'wiapy',checkout_id:'outro',variant:'missing',payment_id:'A'}}]);
  const unavailable=async()=>{throw Error('offline')};
  assert.equal((await invoke(createWebhook({secret,token,request:unavailable}),payment,{authorization:token})).statusCode,503);
  assert.equal((await invoke(createHandler({secret,password,salesToken:token,request:unavailable,now:clock}),{action:'vendas'},{cookie})).statusCode,502);
});

test('papéis públicos sem acesso a compradores ou RPCs de venda',async()=>{
  for(const role of ['anon','authenticated']){
    await db.exec('set role '+role);
    await assert.rejects(db.query('select * from odonto_sales.buyers'),/permission denied/);
    await assert.rejects(db.query('select public.odonto_offer_catalog()'),/permission denied/);
    for(const rpc of ['odonto_manage_offer','odonto_match_offer'])
      await assert.rejects(db.query("select public."+rpc+"('{}')"),/permission denied/);
    await assert.rejects(db.query("select public.odonto_sales_report(null,current_date,0,'all','all','auto','all','all')"),/permission denied/);
    await assert.rejects(db.query("select public.odonto_apply_sale('{}')"),/permission denied/);
  }
  await db.exec('set role service_role');
  assert.equal((await report()).totals.orders,0);
});

test('Pix, compra com adicional, duplicatas, valor divergente e reembolso entre períodos',async()=>{
  const payment=input('A','paid',4080);
  payment.checkout.orderbump=[{id:'6b023bd089843186c062a468',title:'material',amount:1290}];
  assert.equal((await submit(input('A','unpaid',4080,'2026-12-14T19:00:00Z'))).json.status,'accepted');
  assert.equal((await report()).totals.gross,0);
  const both=await Promise.all([submit(JSON.stringify(payment)),submit(Buffer.from(JSON.stringify(payment)))]);
  assert.deepEqual(both.map(r=>r.json.status).sort(),['accepted','duplicate']);
  assert.equal((await submit(input('A','paid',4080,'2026-12-16T01:05:02Z'))).json.status,'duplicate');
  assert.equal((await submit(input('A','paid',5000))).statusCode,409);
  const first=await report();
  assert.equal(first.totals.gross,4080);
  assert.equal(first.totals.paid,1);
  assert.equal(first.totals.pending,0);
  assert.equal(first.rows[0].extras.length,1);
  assert.equal(first.rows[0].source,'facebook');
  assert.equal(first.rows[0].campaign,'Campanha 1');
  assert.doesNotMatch(JSON.stringify(calls),/telefone-privado|nao-salvar|Nome privado|livro-pago|192\.0\.2|excluir@/);
  // O indicador booleano missing_email é permitido. Endereços e identificadores não são.
  assert.doesNotMatch(JSON.stringify(first),/example\.invalid|@|(?<!missing_)email|buyer_id|sb_secret_|customer/i);
  assert.ok(first.rows.every(row=>row.missing_email==null||typeof row.missing_email==='boolean'));
  const returned=input('A','refunded',4080,'2026-12-17T01:59:00Z');
  assert.equal((await submit(returned)).json.status,'accepted');
  assert.equal((await submit(returned)).json.status,'duplicate');
  const all=await report();
  assert.equal(all.count,1);
  assert.equal(all.rows[0].status,'refunded');
  assert.equal(all.totals.gross-all.totals.deductions,0);
  const before=await report({to:'2026-12-15'});
  assert.equal(before.rows[0].status,'paid');
  assert.equal(before.totals.deductions,0);
  const after=await report({from:'2026-12-16',to:'2026-12-16'});
  assert.equal(after.totals.gross,0);
  assert.equal(after.totals.deductions,4080);
  assert.equal(after.totals.refunds,1);
});

test('ordem invertida, chargeback sem dupla dedução, desconto, pendência e recusa',async()=>{
  await submit(input('B','chargedback',2400,'2026-12-16T13:00:00Z'));
  assert.equal((await report({status:'review'})).count,1);
  await submit(input('B','paid',2400));
  await submit(input('B','refunded',2400,'2026-12-17T13:00:00Z'));
  await submit(input('B','unpaid',2400));
  await submit(input('C','credit_card_declined'));
  await submit(input('D','unpaid'));
  const t=(await report()).totals;
  assert.deepEqual(t,{orders:3,paid:1,gross:2400,buyers:1,missing_buyers:0,deductions:2400,disputes:1,refunds:0,declined:1,pending:1,reviews:0});
  assert.equal((await report({status:'chargedback'})).count,1);
  assert.equal((await db.query('select count(*)::int as n from public.odonto_suggestions')).rows[0].n,0);
  const invalid=input('E');invalid.payment.status='desconhecido';
  const entry={...calls.find(x=>x.entry).entry,payment_id:'E',status:invalid.payment.status};
  await assert.rejects(db.query('select public.odonto_apply_sale($1)',[JSON.stringify(entry)]));
  assert.equal((await report()).totals.orders,3);
});

test('divergência de valor fica para conferência e paginação mantém totais',async()=>{
  await submit(input('E'));
  await submit(input('E','refunded',800,'2026-12-16T14:00:00Z'));
  const flagged=await report({status:'review'});
  assert.equal(flagged.count,1);
  assert.equal(flagged.rows[0].reference,'E');
  assert.equal(flagged.totals.deductions,0);
  for(let i=0;i<12;i++)await submit(input('F'+i));
  const one=await report(),two=await report({page:1});
  assert.equal(one.rows.length,12);
  assert.equal(two.rows.length,1);
  assert.deepEqual(one.totals,two.totals);
  assert.equal(new Set([...one.rows,...two.rows].map(r=>r.reference)).size,13);
  assert.equal(one.totals.buyers,1);
});

test('a aba Vendas lê dados privados, protege a tela e separa o filtro de inscrições',async t=>{
  for(let i=0;i<12;i++)await submit(input('F'+i));
  await submit(input('E','refunded',2790,'2026-12-16T14:00:00Z'));
  const item=input('G','paid',2790,'2026-12-19T13:00:00Z');
  item.customer.email='';
  item.tracking.utm_campaign='<img src=x onerror=alert(1)>';
  await submit(item);
  const dom=new JSDOM(read('public/admin/index.html'),{url:origin+'/admin/',runScripts:'outside-only'});
  t.after(()=>dom.window.close());
  const w=dom.window;
  w.scrollTo=()=>{};
  // O JSDOM ainda não implementa os métodos de diálogo do navegador.
  w.HTMLDialogElement.prototype.close??=function(){this.open=false;};
  w.HTMLDialogElement.prototype.showModal??=function(){this.open=true;};
  w.Date.now=clock;
  const find=q=>w.document.querySelector(q);
  const calls=[];
  let behavior='ok';
  w.fetch=async(url,{body})=>{
    assert.equal(url,'/api/admin');
    const input=JSON.parse(body);
    calls.push(input.action);
    if(input.action==='vendas'&&behavior==='offline')return Response.json({error:'database'},{status:502});
    if(input.action==='vendas'&&behavior==='expired')return Response.json({error:'session'},{status:401});
    const response=await invoke(admin,input,{cookie});
    if(input.action==='vendas'&&behavior==='disabled')return Response.json({...response.json,enabled:false});
    return Response.json(response.json,{status:response.statusCode});
  };
  const wait=async fn=>{
    for(let k=0;k<150;k++){if(fn())return;await delay(10);}
    assert.fail('Painel inesperado. '+find('#auth-message').textContent+' '+find('#content').textContent.slice(0,155));
  };
  for(const script of w.document.querySelectorAll('script[src]')) {
    const filename='public'+script.getAttribute('src');
    new Script(read(filename),{filename}).runInContext(dom.getInternalVMContext());
  }
  await wait(()=>find('[data-key=sales]'));
  assert.ok(!calls.includes('vendas'));
  find('[data-key=sales]').click();
  await wait(()=>find('.sales-table'));
  assert.equal(find('.sales-table tbody').rows.length,12);
  assert.equal(find('[data-action=export]'),null);
  assert.match(find('.sales-table').textContent,/img src=x/);
  assert.equal(find('.sales-table img'),null);
  assert.doesNotMatch(find('#content').innerHTML,/Leitor@|example\.invalid|sb_secret_|comprador@/i);
  assert.match(find('#content').textContent,/1 aprovação sem e-mail do comprador/);
  assert.match(find('.sales-table').textContent,/Sem e-mail do comprador/);
  const cards=find('.sales-cards').textContent;
  find('[data-action=sales-next]').click();
  await wait(()=>find('.sales-table tbody')?.rows.length===2);
  find('[data-action=sales-review]').click();
  await wait(()=>find('.sales-table tbody')?.rows.length===1);
  assert.equal(find('.sales-cards').textContent,cards);
  assert.equal(find('.sale-ref').textContent,'E');
  const range=find('#sales-range');
  range.value='custom';
  range.dispatchEvent(new w.Event('change',{bubbles:true}));
  find('[name=start]').value='2026-12-19';
  find('[name=end]').value='2026-12-19';
  find('dialog form').requestSubmit();
  await wait(()=>find('.sales-table .empty'));
  assert.match(find('.sales-cards').textContent,/27,90/);
  const filter=find('#sales-status');
  filter.value='all';
  filter.dispatchEvent(new w.Event('change',{bubbles:true}));
  await wait(()=>find('.sale-ref')?.textContent==='G');
  find('[data-action=sales-catalog]').click();
  await wait(()=>find('#offer-list'));
  assert.equal(find('#offer-list').children.length,35);
  find('#offer-search').value='endo';
  find('#offer-search').dispatchEvent(new w.Event('input',{bubbles:true}));
  assert.ok(find('#offer-list').children.length<35);
  find('[data-action=offer-add]').click();
  const form=find('dialog form').elements;
  form.product.value='Produto de teste';form.plan.value='Plano de teste';
  form.checkout_id.value=checkoutId;form.variant.value='68,90';
  find('dialog form').requestSubmit();
  await wait(()=>!find('dialog').open&&find('#offer-list')?.children.length===36);
  assert.match(find('#offer-list').textContent,/68,90/);
  find('[data-action=offer-toggle]').click();
  find('dialog form').requestSubmit();
  await wait(()=>!find('dialog').open&&find('#offer-list')?.textContent.includes('Pausada'));
  find('[data-action=offer-add]').click();
  const market=find('#offer-platform');
  market.value='hotmart';market.dispatchEvent(new w.Event('change',{bubbles:true}));
  assert.match(find('#offer-id-label').textContent,/Ucode/);
  assert.equal(find('[name=currency]').readOnly,false);
  find('dialog [data-action=close]').click();
  find('[data-action=sales-back]').click();
  await wait(()=>find('.sales-table'));
  const selectMarket=find('#sales-platform');
  selectMarket.value='hotmart';selectMarket.dispatchEvent(new w.Event('change',{bubbles:true}));
  await wait(()=>find('.sales-scope')?.textContent.includes('USD'));
  assert.ok(find('.sales-table .empty'));
  for(const [currency_value,value,fee] of [['MXN',365.4,13.36],['PEN',19,4.55],['COP',91164,21.43]]){
    const ev=international('UI'+currency_value,{full_price:{value,currency_value}});
    ev.data.commissions=[{source:'PRODUCER',currency_value:'USD',value:fee}];
    await submitHot(ev);
  }
  find('[data-action=reload]').click();
  await wait(()=>find('.sales-cards')?.textContent.includes('39,34'));
  assert.equal(w.document.querySelectorAll('.sales-cards').length,1);
  assert.doesNotMatch(find('.sales-cards').textContent,/MXN|PEN|COP|365,40/);
  assert.match(find('.sales-table').textContent,/365,40/);
  find('[data-key=history]').click();
  assert.ok(find('[data-action=export]'));
  behavior='disabled';find('[data-key=sales]').click();
  await wait(()=>find('#content').textContent.includes('Integração pendente'));
  assert.equal(find('.sales-cards'),null);
  behavior='offline';find('[data-action=reload]').click();
  await wait(()=>find('#content').textContent.includes('Vendas indisponíveis'));
  behavior='expired';find('[data-action=reload]').click();
  await wait(()=>find('main').hidden);
  assert.equal(find('#content').textContent,'');
  assert.equal(find('#access').hidden,false);
});

const submitHot=data=>invoke(hot,data,{'x-hotmart-hottok':hottok});
const manage=change=>invoke(admin,{action:'salvarOferta',change},{cookie});
const catalog=async()=>(await invoke(admin,{action:'ofertas'},{cookie})).json;
const hmProduct='db675aa1-a291-4b1d-b8f9-5422a99da968';
function international(transaction,overrides={},event='PURCHASE_APPROVED',ucode=hmProduct) {
  return {id:'EV-'+transaction,version:'2.0.0',event,creation_date:clock(),
    data:{product:{ucode},buyer:{email:'Reader@example.invalid',name:'Nome privado',document:'documento-privado'},
      purchase:{transaction,offer:{code:'515oy54z'},status:event.slice('PURCHASE_'.length),
        checkout_country:{iso:'US'},full_price:{value:12.99,currency_value:'USD'},
        original_offer_price:{value:25,currency_value:'EUR'},payment:{type:'CREDIT_CARD'},
        approved_date:String(clock()-86400000),order_date:clock()-86401000,origin:{src:'social',sck:'campanha'},
        ...overrides}}};
}
test('as 22 ofertas e os 13 adicionais identificam suas vendas sem depender do total da compra',async()=>{
  const {offers,platforms}=await catalog();
  assert.deepEqual(platforms,{wiapy:true,hotmart:true});
  const promos=offers.filter(o=>o.kind!=='bump');
  const bumps=offers.filter(o=>o.kind==='bump');
  assert.equal(bumps.length,13);
  assert.equal(promos.filter(o=>o.platform==='wiapy').length,9);
  assert.equal(promos.filter(o=>o.platform==='hotmart').length,13);
  const seen=new Set();
  for(const o of promos){
    let response;
    if(o.platform==='wiapy') {
      const sale=input(o.code,'paid',9900);
      sale.checkout={id:o.checkout_id,amount:Number(o.variant),
        orderbump:bumps.filter(b=>b.checkout_id===o.checkout_id).map(b=>({id:b.variant,amount:100}))};
      response=await submit(sale);
    } else {
      response=await submitHot(international(o.code,{offer:{code:o.variant},full_price:{value:9,currency_value:o.currency}},
        'PURCHASE_APPROVED',o.checkout_id));
    }
    assert.equal(response.json.status,'accepted',o.code);
    const page=await report({offer:o.code});
    assert.equal(page.count,1);
    const row=page.rows[0];
    assert.equal(row.reference,o.code);
    assert.equal(row.plan,o.plan);
    if(o.platform==='wiapy')assert.equal(page.totals.gross,9900);
    row.extras.forEach(b=>seen.add(b.code));
  }
  assert.equal(seen.size,13);
  assert.ok((await report({offer:bumps[0].code})).count>0);
  const all=await report();
  assert.equal(all.currencies.reduce((n,c)=>n+c.orders,0),22);
  assert.equal(all.totals.gross,9*9900);
});

test('as plataformas recusam mercados incompatíveis e não salvam outros produtos nem dados de identificação',async()=>{
  const event=international('HP1');
  assert.equal((await invoke(hot,event,{authorization:hottok})).statusCode,401);
  assert.equal((await invoke(hot,event,{'x-hotmart-hottok':token})).statusCode,401);
  assert.equal((await submitHot(international('HP1',{checkout_country:{iso:'BR'}}))).json.status,'ignored');
  assert.equal((await submitHot(international('HP1',{full_price:{value:10,currency_value:'BRL'}}))).json.status,'ignored');
  assert.equal((await submitHot(international('HP1',{checkout_country:null}))).statusCode,400);
  assert.equal((await submitHot(international('HP1',{full_price:{value:1.505,currency_value:'USD'}}))).statusCode,400);
  assert.equal((await submitHot(international('HP1',{recurrence_number:2}))).json.status,'ignored');
  const br=input('W1');br.checkout.country='ES';
  assert.equal((await submit(br)).json.status,'ignored');
  assert.equal(calls.length,0);
  event.data.product.ucode='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  assert.equal((await submitHot(event)).json.status,'ignored');
  assert.equal(calls.length,1);
  assert.deepEqual(Object.keys(calls[0]),['route']);
  assert.doesNotMatch(JSON.stringify(calls),/Reader|example|privado|src|full_price/);
  assert.equal((await report()).count,0);
  assert.deepEqual((await catalog()).alerts,[]);
});

test('Hotmart aceita COMPLETED na conclusão e preserva a data e o valor da aprovação',async()=>{
  const approved=Date.parse('2026-11-30T16:00:00Z');
  const purchase={approved_date:approved,order_date:approved-1000,checkout_country:{iso:'IT'},
    full_price:{value:10.9,currency_value:'EUR'}};
  const complete=id=>international(id,{...purchase,status:'COMPLETED'},'PURCHASE_COMPLETE');
  assert.equal((await submitHot(complete('HP01'))).json.status,'accepted');
  assert.equal((await submitHot(complete('HP01'))).json.status,'duplicate');
  assert.equal((await submitHot(international('HP02',purchase))).json.status,'accepted');
  assert.equal((await submitHot(complete('HP02'))).json.status,'duplicate');
  for(const [event,status] of [['PURCHASE_APPROVED','COMPLETED'],['PURCHASE_COMPLETE','PENDING']]){
    assert.equal((await submitHot(international('HP03',{...purchase,status},event))).statusCode,400);
  }
  const period=await report({platform:'hotmart',currency:'EUR',from:'2026-11-30',to:'2026-11-30'});
  assert.equal(period.count,2);
  assert.equal(period.totals.gross,2180);
  assert.equal((await report({platform:'hotmart',currency:'EUR',from:'2026-12-01'})).count,0);
});

test('Hotmart deduplica aprovação e conclusão, isola moedas e concilia devoluções',async()=>{
  await submit(input('HP1'));
  const parent={order_bump:{is_order_bump:true,parent_purchase_transaction:''}};
  assert.equal((await submitHot(international('HP1',parent))).json.status,'accepted');
  assert.equal((await submitHot(international('HP1',{},'PURCHASE_COMPLETE'))).json.status,'duplicate');
  assert.equal((await submitHot(international('HP2',{checkout_country:{iso:'JP'},full_price:{value:1800,currency_value:'JPY'}}))).json.status,'accepted');
  assert.equal((await submitHot(international('HP1',{checkout_country:{iso:'CA'}}))).statusCode,409);
  const r=await report();
  assert.equal(r.currency,'BRL');
  assert.deepEqual(r.currencies.map(c=>[c.currency,c.gross]),[['BRL',2790],['JPY',1800],['USD',1299]]);
  const us=await report({platform:'hotmart',country:'US'});
  assert.equal(us.count,1);
  assert.equal(us.currency,'USD');
  assert.equal(us.rows[0].source,'social');
  assert.equal(us.rows[0].campaign,'campanha');
  assert.doesNotMatch(JSON.stringify(us),/example|privado|hottok/);
  await submitHot(international('HP1',{status:'PARTIALLY_REFUNDED'},'PURCHASE_REFUNDED'));
  assert.equal((await report({currency:'USD'})).totals.reviews,1);
  await submitHot(international('HP1',{},'PURCHASE_REFUNDED'));
  const refund=await report({currency:'USD',from:'2026-12-20'});
  assert.equal(refund.totals.gross,0);
  assert.equal(refund.totals.deductions,1299);
  assert.equal(refund.totals.reviews,0);
  assert.equal((await report({currency:'JPY'})).totals.deductions,0);
  assert.equal((await report()).totals.gross,2790);
  const onlyHot=createHandler({secret,password,hotmartToken:hottok,request,now:clock});
  assert.equal((await invoke(onlyHot,{action:'vendas'},{cookie})).json.enabled,true);
});

test('cadastro privado, alerta, reenvio, order bump da Hotmart, pausa e estorno posterior',async()=>{
  const offer={action:'create',platform:'hotmart',product:'Atlas',plan:'Casos',language:'en',kind:'bump',
    checkout_id:hmProduct,variant:'novoplano',currency:'USD'};
  assert.equal((await invoke(admin,{action:'salvarOferta',change:offer})).statusCode,401);
  assert.equal((await invoke(admin,{action:'ofertas'})).statusCode,401);
  for(const change of [{currency:'BRL'},{language:'abc'},{variant:'missing'},{checkout_id:checkoutId},
    {action:'delete'},{product:'<script>'},{platform:'wiapy'}])
    assert.equal((await manage({...offer,...change})).statusCode,400);
  const opts={offer:{code:'novoplano'},order_bump:{is_order_bump:true,parent_purchase_transaction:'HP00'}};
  const sale=international('HP3',opts);
  assert.equal((await submitHot(sale)).statusCode,422);
  assert.equal((await catalog()).alerts.length,1);
  assert.doesNotMatch(JSON.stringify(calls),/example.invalid/);
  assert.equal((await manage(offer)).statusCode,200);
  assert.equal((await manage(offer)).statusCode,409);
  const list=await catalog();
  const code=list.offers.find(o=>o.variant==='novoplano').code;
  assert.deepEqual(list.alerts,[]);
  assert.equal((await submitHot(sale)).json.status,'accepted');
  assert.equal((await report({offer:code})).rows[0].parent_payment,'HP00');
  assert.equal((await manage({action:'toggle',code,active:false})).statusCode,200);
  assert.equal((await submitHot(international('HP4',opts))).json.status,'ignored');
  assert.equal((await submitHot(international('HP3',opts,'PURCHASE_REFUNDED'))).json.status,'accepted');
  assert.equal((await report({offer:code})).totals.deductions,1299);
  assert.equal((await manage({action:'toggle',code,active:true})).statusCode,200);
  assert.equal((await submitHot(international('HP4',opts))).json.status,'accepted');
});

test('Wiapy pede conferência de preço-base ausente ou desconhecido e aceita o reenvio após cadastro',async()=>{
  const sale=input('BR2','paid',8000);
  delete sale.checkout.amount;
  assert.equal((await submit(sale)).statusCode,422);
  sale.checkout.amount=6890;
  assert.equal((await submit(sale)).statusCode,422);
  assert.equal((await catalog()).alerts.length,2);
  assert.equal((await report()).count,0);
  const plan={action:'create',platform:'wiapy',checkout_id:checkoutId,variant:'6890',
    plan:'Plano novo',product:'Atlas novo',language:'pt',currency:'BRL',kind:'main'};
  for(const change of [{currency:'USD'},{language:'es'},{variant:'-1'},{kind:'bump'}])
    assert.equal((await manage({...plan,...change})).statusCode,400);
  assert.equal((await manage(plan)).statusCode,200);
  assert.equal((await submit(sale)).json.status,'accepted');
  assert.equal((await report()).totals.gross,8000);
  sale.payment.status='refunded';delete sale.checkout.amount;
  assert.equal((await submit(sale)).json.status,'accepted');
  assert.equal((await report()).totals.deductions,8000);
});

test('um novo adicional da Wiapy gera aviso e passa a aparecer na mesma venda depois do cadastro',async()=>{
  const sale=input('BR3','paid',4080);
  const variant='abcdef123456abcdef123456';
  sale.checkout.orderbump=[{id:variant,amount:1290}];
  assert.equal((await submit(sale)).json.status,'accepted');
  const before=await report();
  assert.equal(before.totals.gross,4080);
  assert.equal(before.alerts[0].variant,variant);
  assert.deepEqual(before.rows[0].extras,[]);
  assert.equal((await manage({action:'create',platform:'wiapy',checkout_id:checkoutId,variant,
    plan:'Adicional novo',product:'Atlas',language:'pt',currency:'BRL',kind:'bump'})).statusCode,200);
  const after=await report();
  const code=after.offers.find(o=>o.variant===variant).code;
  assert.deepEqual(after.alerts,[]);
  assert.deepEqual(after.rows[0].extras,[{code,name:'Adicional novo',cents:1290}]);
  assert.equal((await report({offer:code})).totals.gross,4080);
  assert.deepEqual(after.totals,before.totals);
  await manage({action:'toggle',code,active:false});
  sale.payment.id='BR4';
  assert.equal((await submit(sale)).json.status,'accepted');
  assert.equal((await report({offer:code})).count,1);
  assert.equal((await report()).totals.gross,8160);
});

const esUcode='0000aaaa-bbbb-4ccc-8ddd-123456789000';
function espanhol(transaction,variant='voyd1nmu',id=9284685,ucode=esUcode){
  const data=international(transaction,{offer:{code:variant},checkout_country:{iso:'EC'},
    full_price:{value:14.90,currency_value:'USD'}},'PURCHASE_APPROVED',ucode);
  data.data.product.id=id;
  return data;
}
test('Bucomaxilo ES vincula as três ofertas internas e registra a primeira aprovação uma vez',async()=>{
  const e=espanhol('ES1','crhwhuol','9284685');
  e.data.purchase.full_price={value:19.90,currency_value:'USD'};
  assert.equal((await submitHot(e)).json.status,'accepted');
  assert.equal((await submitHot(e)).json.status,'duplicate');
  const ofertasES=(await catalog()).offers.filter(o=>o.checkout_id===esUcode);
  assert.equal(ofertasES.length,3);
  assert.deepEqual(ofertasES.map(o=>[o.variant,o.language,o.currency,o.plan,o.kind].join('/')).sort(),[
    'crhwhuol/es/USD/Upgrade/upgrade','dgz9cdaz/es/USD/Completo/main','voyd1nmu/es/USD/Básico/main']);
  const r=await report();
  assert.equal(r.rows[0].language,'es');
  assert.equal(r.rows[0].plan,'Upgrade');
  assert.equal(r.totals.gross,1990);
  assert.equal(r.totals.buyers,1);
  assert.equal(r.totals.missing_buyers,0);
  assert.deepEqual(Object.keys(calls[0].route).sort(),['checkout_id','payment_id','platform','product_id','variant']);
  const paused=ofertasES.find(o=>o.variant==='dgz9cdaz');
  await manage({action:'toggle',code:paused.code,active:false});
  assert.equal((await submitHot(espanhol('ES2','dgz9cdaz'))).json.status,'ignored');
  assert.equal((await report()).count,1);
  assert.equal((await submitHot(espanhol('ES3','voyd1nmu',9284685,'1111aaaa-bbbb-4ccc-8ddd-123456789000'))).statusCode,409);
});
test('oferta nova do produto confirmado gera aviso sem dados pessoais, outros produtos ficam de fora',async()=>{
  assert.equal((await invoke(hot,espanhol('NAO'),{})).statusCode,401);
  assert.equal((await submitHot(espanhol('OUTRO','voyd1nmu',112233))).json.status,'ignored');
  assert.equal((await submitHot(espanhol('COLISAO','voyd1nmu',9284685,hmProduct))).statusCode,409);
  for(let i=0;i<2;i++)assert.equal((await submitHot(espanhol('DESCONHECIDA','novaES'))).statusCode,422);
  assert.doesNotMatch(JSON.stringify(calls),/Reader|example.invalid|privado|source|minor_amount/);
  const list=await catalog();
  assert.equal(list.alerts.length,1);
  assert.equal(list.alerts[0].checkout_id,esUcode);
  assert.equal(list.alerts[0].variant,'novaES');
  assert.equal(list.offers.length,35);
  assert.equal((await report()).count,0);
  assert.equal((await db.query('select count(*)::int as n from odonto_sales.buyers')).rows[0].n,0);
});
test('identifica aprovação sem e-mail, completa o vínculo em duplicata e nunca troca o comprador',async()=>{
  const a=input('A'); a.customer.email='';
  await submit(a);
  await submit(input('B'));
  await submit(input('C'));
  const r=await report({status:'missing_buyer'});
  assert.equal(r.count,1);
  assert.equal(r.rows[0].reference,'A');
  assert.equal(r.rows[0].missing_buyer,true);
  assert.equal(r.totals.missing_buyers,1);
  assert.equal(r.totals.buyers,1);
  assert.equal(r.totals.paid,3);
  assert.equal((await submit(input('A'))).json.status,'duplicate');
  const b=input('A');b.customer.email='outro@example.invalid';
  assert.equal((await submit(b)).json.status,'duplicate');
  const after=await report({status:'missing_buyer'});
  assert.equal(after.count,0);
  assert.equal(after.totals.missing_buyers,0);
  assert.equal(after.totals.buyers,1);
  assert.equal(after.totals.gross,r.totals.gross);
  assert.equal((await db.query('select count(*)::int as n from odonto_sales.buyers')).rows[0].n,1);
});

test('Cadastro ES confirmado bloqueia outro ID e completa o e-mail no PURCHASE_COMPLETE',async()=>{
  const sale=espanhol('ES-SEM-EMAIL');
  delete sale.data.buyer.email;
  assert.equal((await submitHot(sale)).json.status,'accepted');
  assert.equal((await report({status:'missing_buyer'})).count,1);
  assert.equal((await submitHot(espanhol('OUTRO-ID','voyd1nmu',11111))).statusCode,409);
  const complete=espanhol('ES-SEM-EMAIL');
  complete.event='PURCHASE_COMPLETE';
  complete.data.purchase.status='COMPLETED';
  complete.data.purchase.full_price.value=22;
  assert.equal((await submitHot(complete)).statusCode,409);
  assert.equal((await report()).totals.missing_buyers,1);
  complete.data.purchase.full_price.value=14.90;
  assert.equal((await submitHot(complete)).json.status,'duplicate');
  const r=await report();
  assert.equal(r.count,1);
  assert.equal(r.totals.missing_buyers,0);
  assert.equal(r.totals.buyers,1);
  assert.equal(r.totals.gross,1490);
  assert.doesNotMatch(JSON.stringify(r),/@|example.invalid|Nome privado/);
});

test('Migração incremental preserva vendas, vínculos, pausas e permissões ao reaplicar',async()=>{
  await submit(input('ANTES'));
  await submitHot(espanhol('ES-ANTES'));
  const paused=(await catalog()).offers.find(o=>o.checkout_id===esUcode && o.variant==='dgz9cdaz');
  await manage({action:'toggle',code:paused.code,active:false});
  const offers=await catalog(), br=await report({currency:'BRL'}), es=await report({currency:'USD'});
  const access=async()=> (await db.query(
    "select proname,proacl::text as acl,prosecdef from pg_proc where proname in ('odonto_apply_sale','odonto_match_offer','odonto_sales_report') order by proname"
  )).rows;
  const acl=await access();
  await db.exec('reset role');
  try { await db.exec(read('supabase/migrations/20261216000100_odonto_bucomaxilo_es.sql')); await db.exec(read('supabase/migrations/20261217000200_comissoes_usd.sql')); }
  finally { await db.exec('set role service_role'); }
  assert.deepEqual(await access(),acl);
  assert.deepEqual(await catalog(),offers);
  assert.deepEqual(await report({currency:'BRL'}),br);
  assert.deepEqual(await report({currency:'USD'}),es);
  assert.equal((await submitHot(espanhol('ES-PAUSA','dgz9cdaz'))).json.status,'ignored');
  assert.equal((await submit(input('ANTES'))).json.status,'duplicate');
});

test('Hotmart: principal autorreferente e dois adicionais independentes em PEN',async()=>{
  const purchase=espanhol('MAIN-DEMO','dgz9cdaz');
  const group={is_order_bump:true,parent_purchase_transaction:'MAIN-DEMO'};
  const country={iso:'PE'};
  Object.assign(purchase.data.purchase,{order_bump:group,checkout_country:country,full_price:{value:73.6,currency_value:'PEN'}});
  assert.equal((await submitHot(purchase)).json.status,'accepted');
  assert.equal((await submitHot(purchase)).json.status,'duplicate');
  const complete=structuredClone(purchase);
  complete.event='PURCHASE_COMPLETE';complete.data.purchase.status='COMPLETED';
  assert.equal((await submitHot(complete)).json.status,'duplicate');
  for(const k of [1,2]){
    const checkout_id='bbbb0000-bbbb-4ccc-8ddd-12345678900'+k;
    const variant='extra'+k;
    await manage({action:'create',platform:'hotmart',product:'Atlas',plan:'Adicional '+k,language:'es',
      currency:'USD',kind:'bump',checkout_id,variant});
    const extra=international('CHILD-'+k,{offer:{code:variant},order_bump:group,checkout_country:country,
      full_price:{value:19,currency_value:'PEN'}},'PURCHASE_APPROVED',checkout_id);
    extra.data.product.id=99000+k;
    assert.equal((await submitHot(extra)).json.status,'accepted');
    assert.equal((await submitHot(extra)).json.status,'duplicate');
  }
  const r=await report({currency:'PEN'});
  assert.equal(r.totals.gross,11160);assert.equal(r.totals.paid,3);
  assert.equal(r.totals.buyers,1);
  assert.equal(r.rows.find(x=>x.reference==='MAIN-DEMO').parent_payment,null);
  assert.equal(r.rows.filter(x=>x.parent_payment==='MAIN-DEMO').length,2);
  purchase.data.purchase.order_bump={...group,parent_purchase_transaction:'nao valido!'};
  assert.equal((await submitHot(purchase)).statusCode,400);
});
test('Hotmart: valor local de MX e CO, com os planos do mesmo produto em espanhol',async()=>{
  for(const [iso,variant,currency,value] of [['MX','voyd1nmu','MXN',365.4],['CO','dgz9cdaz','COP',91164]]){
    const p=espanhol('DEMO-'+iso,variant);
    Object.assign(p.data.purchase,{checkout_country:{iso},full_price:{currency_value:currency,value}});
    assert.equal((await submitHot(p)).json.status,'accepted');
    assert.equal((await submitHot(p)).json.status,'duplicate');
    const r=await report({currency});
    assert.equal(r.rows[0].country,iso);assert.equal(r.totals.paid,1);
    assert.equal(r.totals.gross/10**new Intl.NumberFormat('pt-BR',{style:'currency',currency}).resolvedOptions().maximumFractionDigits,value);
  }
});

test('Comissão USD independente do checkout, sem duplicar nem substituir valores',async()=>{
  const e=international('HPFX',{full_price:{value:365.4,currency_value:'MXN'}});
  e.data.commissions=[{source:'MARKETPLACE',currency_value:'USD',value:2}];
  assert.equal((await submitHot(e)).json.status,'accepted');
  const view=()=>report({currency:'MXN'});
  assert.equal((await view()).totals.missing_commissions,1);
  e.data.commissions.push({source:'PRODUCER',currency_value:'MXN',value:300,currency_conversion:{converted_to_currency:'USD',converted_value:13.36}});
  assert.equal((await submitHot(e)).json.status,'duplicate');
  e.data.commissions=[{source:'PRODUCER',currency_value:'USD',value:99}];
  await submitHot(e);
  const r=await view();
  assert.equal(r.rows[0].amount,36540);
  assert.equal(r.rows[0].producer_usd,1336);
  assert.equal(r.totals.commissions,1336);
  assert.equal(r.totals.missing_commissions,0);
  await submitHot(international('HPFX',{full_price:e.data.purchase.full_price},'PURCHASE_REFUNDED'));
  assert.equal((await view()).totals.reversed_commissions,1336);
  const us=international('HPUSD');
  us.data.commissions=[{source:'PRODUCER',currency_value:'USD',value:21.43}];
  await submitHot(us);
  assert.equal((await report({currency:'USD'})).totals.commissions,2143);
});
