import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {randomBytes} from 'node:crypto';
import D from '../public/admin/metricas.js';
import C from '../public/admin/campanhas.js';
import sales from '../admin/vendas.cjs';
import hotmart from '../admin/hotmart.cjs';
const {summarize,collect,metrics,csv,audit}=C.OdontoCampaigns;
const source=p=>read(new URL('../'+p,import.meta.url),'utf8');
const offers=['voyd1nmu','crhwhuol','dgz9cdaz'].map((variant,i)=>({
  variant,code:'es'+i,platform:'hotmart',currency:'USD',language:'es',active:true,checkout_id:'12345678-1234-1234-1234-123456789012'
}));
const scope={from:'2026-12-17',to:'2026-12-17',offer:'all',country:'all',platform:'all',currency:'auto'};
const row={reference:'ABC',offer:'es1',platform:'hotmart',country:'MX',activity:'2026-12-17T04:00:00Z',paid_at:'2026-12-17T03:00:00Z',
  reversed_at:null,status:'paid',amount:1990,source:'social',campaign:'A',currency:'USD',review:false,language:'es',kind:'main',extras:[],missing_email:false};
const totals={orders:1,paid:1,buyers:1,gross:1990,deductions:0,disputes:0,refunds:0,pending:0,declined:0,reviews:0};
const report={enabled:true,currency:'USD',offers,count:1,rows:[row],totals,currencies:[{currency:'USD',orders:1,gross:1990,deductions:0}],countries:['MX']};
const summarizeOne=(item,t={})=>summarize([{...report,rows:[item],totals:{...totals,...t}}],scope,D.day);

test('Bucomaxilo ES exige os três códigos com um único ucode, idioma, moeda e situação corretos',()=>{
  assert.ok(audit(offers).valid);
  assert.equal(audit(offers.slice(1)).valid,false);
  for(const delta of [{language:'en'},{currency:'BRL'},{active:false},{checkout_id:'diferente'}])
    assert.equal(audit([{...offers[0],...delta},...offers.slice(1)]).valid,false);
  assert.equal(audit([...offers,offers[0]]).valid,false);
  const w={};runInNewContext(source('public/es/bucomaxilo/ofertas.js'),{window:w});
  for(const [i,k] of ['basic','upgrade','complete'].entries()){
    const url=new URL(w.ODONTO_CTBMF_ES[k].checkout);
    assert.equal(url.hostname,'pay.hotmart.com');
    assert.equal(url.pathname,'/R108996730H');
    assert.equal(url.searchParams.get('off'),offers[i].variant);
    assert.equal(url.searchParams.get('checkoutMode'),'10');
  }
});
test('estorno no dia seguinte em Brasília reduz o saldo sem repetir a aprovação',()=>{
  const r=summarizeOne({...row,paid_at:'2026-12-17T02:59:59Z',reversed_at:'2026-12-17T03:01:00Z',status:'refunded'},
    {paid:0,gross:0,deductions:1990,refunds:1});
  assert.equal(r.rows[0].gross,0);assert.equal(r.rows[0].deductions,1990);assert.equal(r.esCount,0);
});
test('chargeback e estorno parcial respeitam revisão, data e valor',()=>{
  const c=summarizeOne({...row,status:'chargedback',reversed_at:row.activity},{disputes:1,deductions:1990});
  assert.equal(c.rows[0].disputes,1);
  const p=summarizeOne({...row,status:'partial',review:true},{reviews:1});
  assert.equal(p.rows[0].gross,1990);assert.equal(p.rows[0].deductions,0);assert.equal(p.rows[0].reviews,1);
});
test('ausência de metadados de vínculo não é exibida como zero e comprador nunca é exposto',()=>{
  const project=r=>sales.project({...report,rows:[{...row,missing_email:undefined,buyer_id:'privado',email:'teste@example.invalid',...r}]}).rows[0];
  const unknown=project({});
  assert.equal(summarizeOne(unknown).unlinked,null);
  assert.equal(summarizeOne(project({has_buyer:false})).unlinked.length,1);
  assert.equal(summarizeOne(project({missing_email:false})).unlinked.length,0);
  assert.doesNotMatch(JSON.stringify(project({has_buyer:true})),/privado|example\.invalid/);
  const pending=summarizeOne({...row,status:'unpaid',paid_at:null,missing_email:true},{paid:0,gross:0,pending:1});
  assert.equal(pending.unlinked.length,0);
});
test('todas as páginas, mesma campanha em moedas distintas e filtro de situação só na tabela',async()=>{
  const calls=[];
  const data=await collect(async q=>{
    calls.push(q);
    const currencies=[{currency:'BRL',orders:15,gross:71850,deductions:0},...report.currencies];
    if(q.currency==='USD')return {...report,currencies};
    const rows=Array.from({length:15},(_,i)=>({...row,reference:'BR'+i,platform:'wiapy',offer:'br',currency:'BRL',amount:4790}));
    return {...report,currency:'BRL',currencies,rows:rows.slice(12*q.page,12*q.page+12),count:15,
      totals:{...totals,orders:15,gross:71850,paid:15}};
  },{...scope,status:'unpaid'},D.day);
  assert.equal(data.paid,16);assert.equal(data.orders,16);assert.equal(data.esCount,1);
  assert.deepEqual(data.rows.map(a=>[a.currency,a.gross]),[['BRL',71850],['USD',1990]]);
  assert.equal(calls.length,3);assert.ok(calls.every(q=>q.status==='all'&&q.from===scope.from&&q.to===scope.to));
});
test('bloqueia relatório parcial, totais divergentes e transações repetidas',async()=>{
  assert.throws(()=>summarizeOne(row,{gross:990}),/changed/);
  assert.throws(()=>summarize([report,report],scope,D.day),/changed/);
  await assert.rejects(collect(async()=>({...report,count:2}),scope,D.day),/changed/);
  await assert.rejects(collect(async q=>{if(q.currency==='BRL')throw Error('rede');return {...report,currencies:[...report.currencies,{currency:'BRL',orders:1,gross:1990,deductions:0}]};},scope,D.day),/rede/);
});
test('gasto e visitas manuais exigem valores válidos e ROAS exige moedas iguais',()=>{
  const r=summarizeOne(row).rows[0];
  const m=metrics(r,{spend:'9,95',visits:'10',unit:'USD'});
  assert.equal(m.cpa,9.95);assert.equal(m.conversion,0.1);assert.equal(m.roas,2);
  assert.equal(metrics(r,{spend:'9.95',unit:'BRL'}).roas,null);
  assert.equal(metrics(r,{spend:'0',visits:'0'}).roas,null);
  assert.equal(metrics(r,{spend:'1,234'}).invalid,true);
  assert.equal(metrics(r,{visits:'-2'}).invalid,true);
  assert.equal(metrics({...r,currency:'JPY',gross:1800},{spend:'900'}).roas,2);
});
test('CSV não contém pedidos ou dados de comprador, neutraliza fórmulas e separa estornos',()=>{
  const out=csv({...summarizeOne({...row,campaign:'=2+3',source:'+foo;"bar"',missing_email:true}),scope},[{spend:'9,95',visits:'10'}]);
  assert.match(out,/"'=2\+3"/);assert.match(out,/"'\+foo;""bar"""/);
  assert.match(out,/;9,95;10,00;9,95;2,00/);assert.doesNotMatch(out,/ABC|@|buyer_id/);
});
const sample=(event='PURCHASE_COMPLETE',status='COMPLETED')=>({version:'2.0.0',id:'evt01',event,creation_date:1797540000000,
  data:{buyer:{email:'participante@example.invalid'},product:{id:9284685,ucode:offers[0].checkout_id},purchase:{
    transaction:'HP01',checkout_country:{iso:'MX'},offer:{code:'voyd1nmu'},full_price:{currency_value:'USD',value:14.90},
    approved_date:1797367200000,status}}});
test('COMPLETED aceita apenas o evento de conclusão e usa a data e a referência da aprovação',()=>{
  const complete=hotmart.normalize(sample());
  const approved=hotmart.normalize(sample('PURCHASE_APPROVED','APPROVED'));
  assert.equal(complete.occurred_at,approved.occurred_at);assert.equal(complete.occurred_at,new Date(1797367200000).toISOString());
  assert.equal(complete.minor_amount,1490);assert.equal(complete.status,'paid');
  assert.equal(complete.payment_id,approved.payment_id);assert.equal(complete.product_id,9284685);
  assert.throws(()=>hotmart.normalize(sample('PURCHASE_APPROVED','COMPLETED')),/status/);
  const invalid=sample();invalid.data.product.ucode='R108996730H';assert.throws(()=>hotmart.normalize(invalid),/purchase/);
});
test('simulação de webhook sem rede, identificação mínima e um único pagamento por conclusão',async()=>{
  const seen=new Set(),calls=[],token=randomBytes(25).toString('hex');
  const request=async(url,init)=>{
    const obj=JSON.parse(init.body);calls.push(obj);
    if(obj.route)return Response.json('es0');
    const id=obj.entry.payment_id;
    if(seen.has(id))return Response.json('duplicate');
    seen.add(id);return Response.json('accepted');
  };
  const receive=hotmart.createWebhook({token,secret:'sb_secret_fake',request});
  async function invoke(body,h=token){
    const res={setHeader(){},end(s){this.data=JSON.parse(s)}};
    await receive({method:'POST',headers:{'x-hotmart-hottok':h,'content-type':'application/json'},body},res);
    return res.data.status;
  }
  assert.equal(await invoke(sample(),'bad'),'unauthorized');assert.equal(calls.length,0);
  assert.equal(await invoke(sample('PURCHASE_APPROVED','APPROVED')),'accepted');
  assert.equal(await invoke(sample()),'duplicate');assert.equal(seen.size,1);
  assert.deepEqual(calls[0].route,{platform:'hotmart',checkout_id:offers[0].checkout_id,variant:'voyd1nmu',payment_id:'HP01',product_id:9284685});
  assert.doesNotMatch(JSON.stringify(calls[0]),/email|example|minor_amount/);
});
test('catálogo preserva src e UTM isolada sem misturar campanhas ou substituir parâmetros do checkout',()=>{
  const script=source('public/shared.js').split('// Meta Pixel opcional')[0]+'window.build=buildOfferUrl;})();';
  const session=new Map();
  const ctx={document:{},window:{},location:{protocol:'https:',origin:'https://odontolibrary.com',pathname:'/',search:''},siteConfig:{},
    URL,URLSearchParams,sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)}};
  for(const query of ['?src=anuncio','?utm_campaign=LATAM','?fbclid=AAA']){
    ctx.location.search=query;
    runInNewContext(script,ctx);
    const link=new URL(ctx.window.build('/es/bucomaxilo/?off=original','card','buco'),ctx.location.origin);
    assert.equal(link.search,'?off=original&'+query.slice(1));
    ctx.location.search='';assert.ok(ctx.window.build('/es/bucomaxilo/','card','buco').endsWith(query));
  }
});
test('rotas de pós-compra e ofertas em espanhol mantêm os destinos do projeto',()=>{
  const v=JSON.parse(source('vercel.json'));
  for(const route of ['volume-2','volume-2/continuar']){
    assert.ok(v.rewrites.some(r=>r.source==='/bucomaxilo/'+route+'/'&&r.destination==='https://ctbmf.vercel.app/'+route+'/'));
  }
  for(const path of ['volume-2','volume-2/continuar','volume-3','volume-3/descuento','volume-3/continuar']){
    const html=source('public/es/bucomaxilo/'+path+'/index.html');
    assert.equal((html.match(/checkoutElements\.init\('salesFunnel'\)/g)||[]).length,1);
  }
});

test('tela Vendas abre Campanhas, recebe gasto e visitas, volta e mantém os pedidos',async()=>{
  const nodes={};
  const window={OdontoCampaigns:C.OdontoCampaigns,createCatalogView:()=>({clear(){}}),confirm:()=>true};
  const document={getElementById:id=>nodes[id]??={innerHTML:''}};
  runInNewContext(source('public/admin/vendas.js'),{window,document});
  const view=window.createSalesView({D:{...D,day:()=>scope.to},esc:String,n:String,ico:()=>'',button:()=>'',section:(a,b,c)=>a+b+(c||''),empty:String,
    active:()=>true,country:String,dateFmt:{format:d=>d.toISOString()},call:async()=>({...report,alerts:[],rows:[{...row,product:'Volume 1',plan:'Básico'}]})});
  await view.load();assert.match(nodes.content.innerHTML,/ABC/);
  await view.loadCampaigns();assert.match(nodes.content.innerHTML,/Resultados por campanha/);assert.match(nodes.content.innerHTML,/voyd1nmu/);
  for(const [media,value] of [['visits','10'],['spend','9,95']])view.mediaInput({dataset:{index:'0',media},value});
  assert.match(nodes['camp-result-0'].innerHTML,/2×/);assert.match(nodes['camp-result-0'].innerHTML,/10%/);
  view.mediaInput({dataset:{index:'0',media:'unit'},value:'BRL'});assert.match(nodes['camp-result-0'].innerHTML,/Moedas distintas/);
  await view.backFromReport();assert.match(nodes.content.innerHTML,/ABC/);
  view.cancel();
});
test('consulta de conferência é de leitura e separa pendência de falta de vínculo',async()=>{
  const {DatabaseSync}=await import('node:sqlite');
  const db=new DatabaseSync(':memory:');
  try{
    db.exec("ATTACH DATABASE ':memory:' AS odonto_sales;");
    db.exec("create table odonto_sales.offers(code,platform,variant,checkout_id,language,currency,active,product,plan);"+
      "create table odonto_sales.orders(id,platform,country,currency,offer,buyer_id);"+
      "create table odonto_sales.events(order_id,status,occurred_at,minor_amount);"+
      "insert into odonto_sales.offers values('es1','hotmart','crhwhuol','ucode','es','USD',true,'Bucomaxilo','Upgrade');"+
      "insert into odonto_sales.orders values(1,'hotmart','MX','USD','es1',null),(2,'hotmart','MX','USD','es1',null);"+
      "insert into odonto_sales.events values(1,'paid','2026-12-17',1990),(1,'refunded','2026-12-18',1990),(2,'unpaid','2026-12-17',1990);"+
      "pragma query_only=ON;");
    const rows=db.prepare(source('admin/conferencia-vendas.sql')).all();
    assert.equal(rows[0].sem_comprador,1);assert.equal(rows[0].bruto_unidades_minimas,1990);
    assert.equal(rows.filter(r=>r.grupo.startsWith('2.')).length,3);
    assert.equal(rows.filter(r=>r.grupo.startsWith('3.'))[0].aprovacoes,1);
    assert.equal(rows.filter(r=>r.grupo.startsWith('4.'))[0].aprovacoes,1);
  }finally{db.close();}
});


import {handle} from '../supabase/functions/odonto-suggestions/index.js';
import {prepare} from '../admin/dados.js';
test('Prótese preserva um único tema e cada botão pré-seleciona o plano correto',()=>{
  const links=[...source('public/protese/index.html').matchAll(/href="(\/\?topic=[^"]+)">Avise-me/g)].map(m=>new URL(m[1].replaceAll('&amp;','&'),'https://odontolibrary.com'));
  assert.deepEqual(links.map(l=>l.searchParams.get('plan')),['basico','completo']);
  assert.ok(links.every(l=>l.hash==='#proximos'&&l.searchParams.get('topic')==='Atlas Visual de Prótese sobre Implantes'));
});
test('Prótese registra o plano só com adesão válida, sem misturar preferências com campanha',async()=>{
  const submit=async(plan,code='protese-vol-1',withEmail=true)=>{
    const entry={requestId:'1602fc4c-3c77-45e9-a0e2-d19379843554',topic:'Atlas Visual de Prótese sobre Implantes',
      interestCode:code,language:'pt',website:'',email:withEmail?'exemplo@example.invalid':'',consent:withEmail,attribution:{plan,utm_campaign:'aviso'}};
    const req=new Request('https://test.invalid/functions/v1/odonto-suggestions',{method:'POST',
      headers:{origin:'https://odontolibrary.com','content-type':'application/json','x-forwarded-for':'192.0.2.1'},body:JSON.stringify(entry)});
    let saved;
    const result=await handle(req,k=>({SUPABASE_URL:'https://test.invalid',SUPABASE_SECRET_KEYS:'{"default":"sb_secret_testing"}'})[k],
      async(_,init)=>{saved=JSON.parse(init.body).entry;return Response.json(entry.requestId);});
    assert.equal(result.status,200);return saved;
  };
  const one=await submit('basico'),two=await submit('completo');
  assert.deepEqual(one.attribution,{utm_campaign:'aviso',plan:'basico'});
  assert.equal(two.attribution.plan,'completo');
  assert.equal(one.interest_code,two.interest_code);
  for(const r of [await submit('outro'),await submit('basico','endodontia-vol-1'),await submit('basico','protese-vol-1',false)])assert.equal(r.attribution.plan,undefined);
  const records=[one,two].map((r,i)=>({...r,id:i+'',created_at:'2026-12-17T10:00:00Z',receipt_status:'none',
      consent_at:'2026-12-17T10:00:00Z',consent_version:'topic-alert-v1'}));
  const rows=prepare(records,(field,key)=>field==='contact'?'01':key).rows;
  assert.equal(rows[0].theme,rows[1].theme);assert.equal(rows[0].campaign,'aviso');
  assert.deepEqual(rows.map(r=>r.plan),['Básico','Completo']);
  assert.equal(new Set(rows.map(r=>r.contact)).size,1);assert.doesNotMatch(JSON.stringify(rows),/@/);
});
test('links orgânicos, campanhas de Prótese e Endodontia respeitam a origem e o tipo de evento',()=>{
  const src=source('public/assets/ofertas/campanhas.js');
  for(const preview of [true,false]){
    const clicks=[],scripts=[],events=[],store=new Map([['odonto.attribution',JSON.stringify({utm_source:'anterior',sck:'anterior'})]]);
    const btn={href:'https://pay.wiapy.com/FHvERJyl9vYI',dataset:{checkout:'27.90'},addEventListener:(k,h)=>clicks.push(h)};
    const ctx={URL,URLSearchParams,sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
      location:{hostname:'odontolibrary.com',protocol:'https:',search:'?src=atual'},
      document:{body:{dataset:{product:'atlas',sales:preview?'preview':'active',pixelId:'teste'},hasAttribute:k=>k==='data-sales'},
      querySelectorAll:()=>[btn],createElement:()=>({setAttribute(){}}),head:{append:s=>scripts.push(s)}},window:{}};
    runInNewContext(src,ctx);
    assert.equal(JSON.parse(store.get('odonto.attribution')).utm_source,undefined);
    if(preview){assert.equal(clicks.length,0);assert.equal(scripts.length,0);continue;}
    assert.equal(clicks.length,1);clicks[0]();
    events.push(...Array.from(ctx.window.fbq.queue,x=>x[1]));
    assert.deepEqual(events.slice(1),['PageView','ViewContent','InitiateCheckout']);
    assert.equal(new URL(btn.href).search,'?src=atual');
  }
});


test('pós-compra ES mantém parâmetros repetidos e vazios, atualiza a origem e desativa Pixel na prévia',()=>{
  const script=source('public/es/bucomaxilo/volume-2/tracking.js');
  const storage=new Map(),events=[];
  function open(search,hostname='localhost'){
    const listeners={};
    const link={href:'https://odontolibrary.com/?lang=es',hasAttribute:()=>false,getAttribute(){return this.href},classList:{contains:()=>false}};
    const document={querySelector:()=>null,querySelectorAll:()=>[link],addEventListener:(k,f)=>listeners[k]=f};
    const window={location:{search,hostname,href:'https://'+hostname+'/'},fbq:(...args)=>events.push(args),addEventListener:(k,f)=>{const old=listeners[k];listeners[k]=()=>{old?.();f()}}};
    runInNewContext(script,{URL,URLSearchParams,document,window,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
    listeners.DOMContentLoaded();return {link,window,listeners};
  }
  open('?utm_campaign=A&x=1&x=2&lang=en&v=');
  const {link,window,listeners}=open('?order=demo');
  const params=new URL(link.href).searchParams;
  assert.deepEqual(params.getAll('x'),['1','2']);assert.equal(params.get('v'),'');assert.equal(params.get('lang'),'es');
  window.location.search='?utm_campaign=B';listeners.pageshow();
  assert.equal(new URL(link.href).searchParams.get('utm_campaign'),'B');
  assert.equal(new URL(link.href).searchParams.has('x'),false);
  assert.equal(events.length,0);
  open('?src=teste','odontolibrary.com');assert.equal(events.filter(a=>a.includes('PageView')).length,1);
});

// Casos da revisão pós-aplicação. Os dados e os relógios são locais.
function localPanel(){
  const nodes={},calls=[],notices=[];
  let today='2026-12-17',now=1797540000000;
  const make=(i,currency='BRL')=>{
    const activity=new Date(Date.UTC(2026,11,17,12,0,-i)).toISOString();
    return {...row,reference:currency+i,currency,platform:currency==='BRL'?'wiapy':'hotmart',
      offer:currency==='BRL'?'br':'es1',activity,paid_at:activity};
  };
  let data=[make(0,'USD'),...Array.from({length:13},(_,i)=>make(i+1))];
  function read(q){
    calls.push(q);
    const currencies=[...new Set(data.map(o=>o.currency))].sort().map(currency=>{
      const selected=data.filter(o=>o.currency===currency);
      return {currency,orders:selected.length,gross:1990*selected.length,deductions:1990*selected.filter(o=>o.reversed_at).length};
    });
    const currency=q.currency==='auto'?'BRL':q.currency;
    const rows=data.filter(a=>a.currency===currency).sort((a,b)=>b.activity.localeCompare(a.activity));
    const market=currencies.find(c=>c.currency===currency);
    return {...report,currency,currencies,count:rows.length,alerts:[],expires:1,rows:rows.slice(q.page*12,12+q.page*12),
      totals:{...totals,orders:rows.length,paid:rows.length,buyers:rows.length,gross:market.gross,
        refunds:market.deductions/1990,deductions:market.deductions}};
  }
  const window={createCatalogView:()=>({clear(){}}),OdontoCampaigns:C.OdontoCampaigns,
    confirm:message=>{notices.push(message);return false}};
  const document={getElementById:id=>nodes[id]??={innerHTML:''}};
  class Clock extends Date {constructor(v=now){super(v);}static now(){return now;}}
  runInNewContext(source('public/admin/vendas.js'),{window,document,Date:Clock});
  const view=window.createSalesView({D:{day:x=>typeof x==='number'?today:D.day(x),shift:D.shift},call:async(a,q)=>read(q),
    esc:String,n:String,ico:()=>'',button:()=>'',section:(a,b)=>a+b,empty:String,
    active:()=>true,country:String,dateFmt:{format:d=>d.toISOString()}});
  return {view,read,calls,notices,html:()=>nodes.content.innerHTML,changeDate:d=>{today=d;now+=60000;},
    add:()=>data.push(make(16,'JPY')),
    reorder:reversal=>{
      const previous=data.at(-1),activity=make(-1).activity;
      data[data.length-1]={...previous,activity,...(reversal?{reversed_at:activity,status:'refunded'}:{})};
    }};
}
test('interrompe a lista se uma devolução deslocar pedidos entre páginas',async()=>{
  const p=localPanel();
  await p.view.load();
  assert.match(p.html(),/USD0/);
  p.reorder(true);
  await p.view.move(1);
  assert.match(p.html(),/pedidos mudaram/i);
  assert.doesNotMatch(p.html(),/class="sale-ref"/);
  await p.view.load();
  assert.match(p.html(),/BRL13/);
});
test('bloqueia repetição na página seguinte mesmo quando os totais não mudam',async()=>{
  const p=localPanel();
  await p.view.load();p.reorder(false);await p.view.move(1);
  assert.match(p.html(),/pedidos mudaram/i);
});
test('ao voltar para uma página em memória, preserva o horário da consulta',async()=>{
  const p=localPanel();
  await p.view.load();
  const time=p.html().match(/Consulta em ([^ ]+) /)[1];
  await p.view.move(1);const count=p.calls.length;p.changeDate('2026-12-17');await p.view.move(-1);
  assert.equal(p.calls.length,count);assert.ok(p.html().includes(time));
});
test('uma moeda nova durante a consulta impede a emissão de um CSV parcial',async()=>{
  const p=localPanel();
  await assert.rejects(collect(async q=>{
    if(q.currency==='USD')p.add();
    return p.read(q);
  },scope,D.day),/changed/);
});
test('a atualização do relatório avança o último dia do período automático',async()=>{
  const p=localPanel();await p.view.load();await p.view.loadCampaigns();
  p.changeDate('2026-12-18');await p.view.load();
  assert.equal(p.calls.at(-1).to,'2026-12-18');
  await p.view.backFromReport();await p.view.custom('2026-12-16','2026-12-17');
  p.changeDate('2026-12-19');await p.view.loadCampaigns();
  assert.equal(p.calls.at(-1).to,'2026-12-17');
});
test('o menu lateral permite cancelar a perda de investimento digitado',async()=>{
  const p=localPanel();await p.view.load();await p.view.loadCampaigns();
  p.view.mediaInput({dataset:{media:'spend',index:'0'},value:'5,10'});
  let page='sales';
  const go=source('public/admin/painel.js').split('function go(next) {')[1].split('function setPeriod')[0];
  const w={page,sales:p.view,render(){},window:{scrollTo(){}},pageIndex:0,query:'',tab:''};
  runInNewContext('function go(next) {'+go+'\ngo("history")',w);
  assert.equal(w.page,'sales');assert.equal(p.notices.length,1);
  p.view.render();assert.match(p.html(),/value="5,10"/);
  p.view.cancel();assert.equal(p.notices.length,1,'expiração não deve aguardar confirmação');
});
test('um catálogo com ucodes conflitantes não atesta a contagem de Bucomaxilo ES',()=>{
  const conflict=[{...offers[0],checkout_id:'outro'},...offers.slice(1)];
  const result=summarize([{...report,offers:conflict}],scope,D.day);
  assert.equal(result.audit.valid,false);assert.equal(result.paid,1);assert.equal(result.esCount,null);
});
test('pós-compra ES não guarda nem propaga dados de pedido ou contato no retorno ao portal',()=>{
  const script=source('public/es/bucomaxilo/volume-2/tracking.js'),store=new Map();
  const saved='odontolibrary.ctbmf.es.campaign.v1';
  store.set(saved,JSON.stringify({query:'utm_campaign=atlas&tag=a&tag=b&email=privado&order=antigo',expires:Date.now()+50000}));
  const link={href:'https://odontolibrary.com/?lang=es',hasAttribute:()=>false,getAttribute(){return this.href},classList:{contains:()=>false}};
  const listeners={},document={querySelector:()=>null,querySelectorAll:()=>[link],addEventListener:(k,f)=>listeners[k]=f};
  const window={location:{search:'?Order=demo&buyer_email=a%40example.invalid&token=privado&v=&transaction=ABC&name=exemplo',
    hostname:'localhost',href:'https://localhost/es/bucomaxilo/gracias/'},addEventListener(){}};
  runInNewContext(script,{URL,URLSearchParams,document,window,sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
  listeners.DOMContentLoaded();
  assert.doesNotMatch(link.href+' '+store.get(saved),/privado|demo|ABC|email|exemplo|antigo/);
  const params=new URL(link.href).searchParams;
  assert.deepEqual(params.getAll('tag'),['a','b']);assert.equal(params.get('utm_campaign'),'atlas');assert.equal(params.get('v'),'');
});

test('a moeda individual não mistura saldos de outros mercados',async()=>{
  const p=localPanel();await p.view.load();await p.view.filter('sales-currency','USD');
  assert.match(p.html(),/Valores em USD/);assert.doesNotMatch(p.html(),/market-strip|R\$\s/);
  assert.match(p.html(),/USD0/);assert.doesNotMatch(p.html(),/BRL12/);
});
test('uma oferta pausada mantém a contagem histórica quando o catálogo é consistente',()=>{
  const historical=offers.map(o=>({...o,active:false}));
  const result=summarize([{...report,offers:historical}],scope,D.day);
  assert.equal(result.audit.valid,false);assert.equal(result.paid,1);assert.equal(result.esCount,1);
});
test('as páginas de pós-compra preservam o destino configurado e não decoram sites externos',()=>{
  const script=source('public/es/bucomaxilo/volume-2/tracking.js');
  const link=href=>({href,hasAttribute:()=>false,getAttribute(){return this.href},classList:{contains:()=>false}});
  const external=link('https://example.invalid/'),checkout=link('https://pay.hotmart.com/TESTE?off=original&checkoutMode=10');
  const listeners={},document={querySelector:()=>null,querySelectorAll:()=>[external,checkout],addEventListener:(k,f)=>listeners[k]=f};
  const window={location:{search:'?off=errado&checkoutMode=7&sck=origem&tag=p&tag=q&buyer%5Bemail%5D=teste&code_x=',
    hostname:'localhost',href:'https://localhost/es/bucomaxilo/volume-2/'},addEventListener(){}};
  runInNewContext(script,{URL,URLSearchParams,document,window,sessionStorage:{getItem(){throw Error()},setItem(){throw Error()}}});
  listeners.DOMContentLoaded();
  assert.equal(external.href,'https://example.invalid/');
  const params=new URL(checkout.href).searchParams;
  assert.equal(params.get('off'),'original');assert.equal(params.get('checkoutMode'),'10');
  assert.equal(params.get('sck'),'origem');assert.equal(params.get('code_x'),'');
  assert.deepEqual(params.getAll('tag'),['p','q']);assert.doesNotMatch(params.toString(),/teste|email/i);
});
