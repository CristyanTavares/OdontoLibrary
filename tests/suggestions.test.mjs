import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../supabase/functions/odonto-suggestions/index.js';

const origin = 'https://odontolibrary.com';
const url = 'https://test.invalid/functions/v1/odonto-suggestions';
const id = '1602fc4c-3c77-45e9-a0e2-d19379843554';
const data = { requestId:id, topic:'  Cirurgia   Oral ', language:'pt', email:'', website:'' };
const visitor = { ...data, email:'Example@EXAMPLE.COM', consent:true };
const base = { SUPABASE_URL:'https://test.invalid', SUPABASE_SECRET_KEYS:'{"default":"sb_secret_testing"}' };
const mail = { ...base, RESEND_FROM:'updates@example.com', RESEND_API_KEY:'test-only' };

async function run(body=data, overrides={}) {
  const { method='POST', headers={}, result=id, config=base, mailStatus=200 } = overrides;
  const req = new Request(url, { method, headers:{ origin, 'content-type':'application/json','x-forwarded-for':'192.0.2.1', ...headers },
    body:method==='POST' ? (typeof body==='string' ? body : JSON.stringify(body)) : undefined });
  const calls=[];
  const res=await handle(req,k=>config[k],async (destination,params)=>{
    calls.push({destination,...params,body:JSON.parse(params.body)});
    if (destination.endsWith('/emails')) return Response.json({},{status:mailStatus});
    if (overrides.offline) throw Error('offline');
    return Response.json(result);
  });
  return { res, calls };
}

test('preflight só para o portal e acesso só por POST',async ()=>{
  const {res}=await run(data,{method:'OPTIONS'});
  assert.equal(res.status,204);
  assert.equal(res.headers.get('access-control-allow-origin'),origin);
  for (const [options,status] of [[{method:'GET'},405],[{headers:{origin:'https://other.invalid'}},403],[{headers:{'content-type':'text/plain'}},415]]) {
    const r=await run(data,options);
    assert.equal(r.res.status,status);
    assert.equal(r.calls.length,0);
  }
});

test('recusa campos inválidos, robôs, falta de consentimento e excesso de dados',async ()=>{
  for (const invalid of ['xyz','x'.repeat(8200),null,{}, {...data,language:'it'}, {...data,topic:' '},
    {...data,topic:'x'.repeat(161)}, {...data,website:'ads'}, {...visitor,email:'user@example.com,a@b.com'},
    {...visitor,consent:false},{...visitor,consent:'true'}, {...data,requestId:'other'}]) {
    const r=await run(invalid);
    assert.equal(r.res.status,400);
    assert.equal(r.calls.length,0);
  }
});

test('sugestão sem e-mail, consentimento e metadados protegidos',async ()=>{
  const {res,calls}=await run({...data,consent:true, country:'BR', attribution:{utm_source:'facebook',sck:'utm-code',fbclid:'ignore',utm_campaign:'email@example.com'},receipt_status:'sent',throttle_hash:'bad'},{config:mail});
  assert.equal(res.status,200);
  assert.deepEqual(await res.json(),{ok:true});
  assert.equal(calls.length,1);
  const {entry}=calls[0].body;
  assert.equal(entry.email,null);
  assert.equal(entry.topic,'Cirurgia Oral');
  assert.equal(entry.country,'BR');
  assert.deepEqual(entry.attribution,{utm_source:'facebook',sck:'utm-code'});
  assert.equal(entry.consent,false);
  assert.equal(entry.send_receipt,false);
  assert.match(entry.throttle_hash,/^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify(entry).includes('192.0.2.1'));
  assert.equal(calls[0].headers.Authorization,undefined);
  assert.equal(calls[0].headers.apikey,'sb_secret_testing');
});

test('grava inscrição sem depender de Resend',async ()=>{
  const r=await run({...visitor,interestCode:'buco-vol-3'});
  assert.equal(r.res.status,200);
  assert.equal(r.calls.length,1);
  assert.equal(r.calls[0].body.entry.email,'example@example.com');
  assert.equal(r.calls[0].body.entry.send_receipt,false);
  assert.equal(r.calls[0].body.entry.interest_code,'buco-vol-3');
});

test('recibo localizado, sem repetir texto livre, depois da gravação',async ()=>{
  for (const [language,expected] of [['pt','Recebemos'],['es','Recibimos'],['en','We received']]) {
    const {res,calls}=await run({...visitor,language},{config:mail});
    assert.equal(res.status,200);
    assert.equal(calls.length,3);
    assert.ok(calls[0].destination.endsWith('/rpc/odonto_register_suggestion'));
    assert.equal(calls[1].destination,'https://api.resend.com/emails');
    assert.ok(calls[1].body.subject.startsWith(expected));
    assert.ok(!calls[1].body.text.includes('Cirurgia'));
    assert.equal(calls[2].method,'PATCH');
    assert.equal(calls[2].body.receipt_status,'sent');
  }
});

test('duplicidade não reenvia, falha de recibo não perde inscrição',async ()=>{
  const duplicate=await run(visitor,{config:mail,result:'duplicate'});
  assert.deepEqual(await duplicate.res.json(),{ok:true});
  assert.equal(duplicate.calls.length,1);
  const failed=await run(visitor,{config:mail,mailStatus:400});
  assert.equal(failed.res.status,200);
  assert.equal(failed.calls[2].body.receipt_status,'failed');
});

test('limite e falhas do banco não acionam recibo nem confirmam',async ()=>{
  for (const [config,status] of [[{result:'limited'},429],[{offline:true},503],[{result:null},503],[{config:{}},503]]) {
    const r=await run(visitor,{config:mail,...config});
    assert.equal(r.res.status,status);
    assert.equal((await r.res.json()).ok,false);
    assert.ok(r.calls.length<=1);
  }
});
