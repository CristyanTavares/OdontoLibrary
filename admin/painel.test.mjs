import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import D from '../public/admin/metricas.js';
import {prepare,exportCSV} from './dados.js';
import {createHandler} from './acesso.cjs';

const sample=records=>prepare(records.map((r,i)=>({...r,id:i+1})),(type,key)=>key);
const row={
  created_at:'2026-12-15T02:45:00Z', topic:'Dentística',interest_code:'dentistica',
  email:'alguem@example.invalid',consent_at:'2026-12-15T02:45:00Z',consent_version:'topic-alert-v1',
  receipt_status:'sent', country:'BR', language:'pt', attribution:{utm_source:'ig',utm_campaign:'Campanha',utm_term:'oculto'}
};
const cases=[
  row,
  {...row,created_at:'2026-12-15T03:00:00Z',interest_code:'buco-vol-3',topic:'OMFS Vol. 3',language:'en',receipt_status:'failed'},
  {...row,created_at:'2026-12-15T10:00:00Z',email:null,consent_at:null,consent_version:null,topic:'Operatoria dental',language:'es',receipt_status:'none',attribution:{}},
  {...row,created_at:'2026-12-15T15:00:00Z',interest_code:null,topic:'Clínica geral',email:'outro@example.invalid'}
];
test('inscrições por tema e contatos únicos têm contagens distintas',()=>{
  const {rows}=sample(cases);
  assert.deepEqual(D.summary(rows),{total:4,alerts:3,people:2,failed:1});
  assert.deepEqual(D.summary([]),{total:0,alerts:0,people:0,failed:0});
  const themes=D.group(rows,'theme');
  assert.equal(themes.length,3);
  assert.equal(themes[0].label,'Dentística');
  assert.equal(themes[0].total,2);
  assert.equal(themes[0].alerts,1);
  assert.equal(rows[1].area,'Bucomaxilofacial');
  assert.equal(rows[2].source,'Sem origem');
  assert.equal(rows.filter(r=>D.matches(r,{source:'Instagram',campaign:'Campanha',lang:'en'})).length,1);
});
test('dias de Brasília e crescimento acumulado contam o contato só na primeira inscrição',()=>{
  const {rows}=sample(cases);
  assert.equal(rows[0].date,'2026-12-14');
  assert.equal(rows[1].date,'2026-12-15');
  const points=D.series(rows,'2026-12-15','2026-12-16');
  assert.deepEqual(points.map(p=>[p.total,p.alerts,p.added,p.cumulative]),[[3,2,1,2],[0,0,0,2]]);
  assert.equal(D.range(rows,'2026-12-15','2026-12-15').length,3);
  const wide=D.series(rows,'2026-01-01','2026-12-15');
  assert.ok(wide.length<=90);
  assert.equal(wide.reduce((s,p)=>s+p.total,0),4);
});
test('a exportação respeita tema, filtro, consentimento, deduplicação e neutraliza fórmulas',()=>{
  const data=sample([
    ...cases,row,
    {...row,email:'semautorizacao@example.invalid',consent_at:null},
    {...row,email:'outraversao@example.invalid',consent_version:'outro'},
    {...row,email:'filtrado@example.invalid'},
    {...row,email:'=soma@example.invalid',topic:'=2+2'}
  ]);
  const csv=exportCSV(data,'id:dentistica',[1,2,3,4,5,6,7,9]);
  assert.equal(csv.split('alguem@example.invalid').length,2);
  assert.doesNotMatch(csv,/semautorizacao|outraversao|filtrado|outro@|OMFS/);
  assert.match(csv,/"'=soma@example\.invalid";"'=2\+2"/);
  assert.throws(()=>exportCSV(data,'id:dentistica',[2,3,4,6,7]));
  assert.throws(()=>exportCSV(data,'',[1]));
});

const password=randomUUID(), secret='sb_secret_'+randomUUID();
const headers={host:'odontolibrary.com',origin:'https://odontolibrary.com','content-type':'application/json'};
async function send(handler,body,cookie='',extra={}) {
  const res={headers:{},setHeader(k,v){this.headers[k]=v;},end(text){this.text=text;}};
  await handler({method:'POST',headers:{...headers,cookie,...extra},body},res);
  return {status:res.statusCode, ...res, json:()=>JSON.parse(res.text)};
}
function setup() {
  let time=Date.now();
  const records=cases.map(r=>({...r,id:randomUUID()}));
  const calls=[];
  const request=async(url,init)=>{
    calls.push([url,init]);
    const q=url.searchParams;
    const ids=q.get('id');
    const offset=Number(q.get('offset'));
    const input=ids?records.filter(r=>ids.includes(r.id)):records;
    const page=input.slice(offset,offset+2);
    return Response.json(page,{headers:{'content-range':offset+'-'+(offset+page.length-1)+'/'+input.length}});
  };
  const config={secret,password,request,now:()=>time};
  const handler=createHandler(config);
  const login=async()=>(await send(handler,{action:'login',password})).headers['Set-Cookie'].split(';')[0];
  return {handler,config,records,calls,login,expire:()=>{time+=3601000;}};
}
test('nenhuma credencial ou sessão inválida pode consultar o banco',async()=>{
  const {handler,calls,login,expire}=setup();
  assert.equal((await send(createHandler({}),{action:'login',password})).status,503);
  for(const action of ['dados','session','exportar']) assert.equal((await send(handler,{action})).status,401);
  const cookie=await login();
  assert.equal((await send(handler,{action:'dados'},cookie+'x')).status,401);
  assert.equal((await send(handler,{action:'dados'},cookie,{origin:'https://example.org'})).status,403);
  assert.equal((await send(handler,{action:'dados'},cookie,{'content-type':'text/plain'})).status,415);
  expire();
  assert.equal((await send(handler,{action:'dados'},cookie)).status,401);
  assert.equal(calls.length,0);
});
test('login limita tentativas e a saída apaga o cookie restrito à API',async()=>{
  const {handler,expire}=setup();
  for(let i=0;i<6;i++)assert.equal((await send(handler,{action:'login',password:'incorreta'})).status,401);
  assert.equal((await send(handler,{action:'login',password})).status,429);
  expire();
  const login=await send(handler,{action:'login',password});
  assert.match(login.headers['Set-Cookie'],/Path=\/api\/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=3600/);
  assert.match((await send(handler,{action:'logout'})).headers['Set-Cookie'],/Max-Age=0/);
});
test('paginação entre instâncias mantém o recorte e oculta endereços e credenciais',async()=>{
  const {handler,config,calls,login}=setup(), cookie=await login();
  const first=await send(handler,{action:'dados'},cookie);
  const {total,proof,until,rows}=first.json();
  assert.equal(total,4);assert.equal(rows.length,2);
  assert.equal(rows[0].contact,rows[1].contact);
  assert.equal(first.headers['Cache-Control'],'private, no-store, max-age=0');
  assert.doesNotMatch(first.text,/example\.invalid|oculto|throttle_hash|sb_secret_/);
  const other=createHandler(config);
  const second=await send(other,{action:'dados',offset:2,proof,until},cookie);
  assert.equal(second.json().rows[0].theme,rows[0].theme);
  assert.equal((await send(other,{action:'dados',offset:2,proof:'erro',until},cookie)).status,409);
  for(const [url,opts] of calls){
    assert.equal(url.origin,'https://byacldrpqyjkhbehkdhg.supabase.co');
    assert.equal(url.pathname,'/rest/v1/odonto_suggestions');
    assert.equal(url.searchParams.get('created_at'),'lte.'+until);
    assert.equal(opts.method,'GET');
    assert.equal(opts.headers.apikey,secret);
    assert.equal(opts.redirect,'error');
  }
});
test('exportação revalida consentimento e tema no banco e rejeita lotes mistos',async()=>{
  const {handler,config,login,records}=setup(),cookie=await login();
  const [first,second]=(await send(handler,{action:'dados'},cookie)).json().rows;
  const request={action:'exportar',theme:first.theme,ids:[first.id]};
  const csv=await send(createHandler(config),request,cookie);
  assert.equal(csv.status,200); assert.match(csv.text,/alguem@example\.invalid/);
  assert.doesNotMatch(csv.text,/outro@example\.invalid|OMFS/);
  assert.equal((await send(handler,{...request,ids:[first.id,second.id]},cookie)).status,409);
  records[0].consent_at=null;
  assert.equal((await send(handler,request,cookie)).status,409);
});
test('a API não substitui falhas por dados de demonstração e o HTML não carrega o leitor do banco',async()=>{
  const {config,login}=setup(),cookie=await login();
  const handler=createHandler({...config,request:async()=>new Response('erro',{status:503})});
  const res=await send(handler,{action:'dados'},cookie);
  assert.equal(res.status,502);assert.deepEqual(res.json(),{error:'database'});
  for(const file of ['index.html','painel.js','metricas.js']){
    const source=readFileSync(new URL('../public/admin/'+file,import.meta.url),'utf8');
    assert.doesNotMatch(source,/sb_secret_|ODONTO_ADMIN_PASSWORD|ODONTO_SUPABASE_SECRET_KEY|example\.invalid|127\.0\.0\.1|function demo\(/);
  }
  const configFile=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
  assert.ok(configFile.headers.some(h=>h.source==='/admin/:path*'&&h.headers.some(x=>x.key==='X-Frame-Options'&&x.value==='DENY')));
});
