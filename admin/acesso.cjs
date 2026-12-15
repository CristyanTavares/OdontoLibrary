'use strict';
const {createHash,createHmac,timingSafeEqual,randomBytes}=require('node:crypto');
const D=require('./dados.js');
const sales=require('./vendas.cjs');

const HOST='odontolibrary.com';
const TABLE='https://byacldrpqyjkhbehkdhg.supabase.co/rest/v1/odonto_suggestions';
const COOKIE='__Secure-odonto_admin';
const SESSION=60*60;
const PAGE=500;
const digest=s=>createHash('sha256').update(s).digest();
const mac=(key,value)=>createHmac('sha256',key).update(value).digest('base64url');
const same=(a,b)=>timingSafeEqual(digest(a),digest(b));
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function checkSession(header,key,time) {
  const value=String(header||'').split(/;\s*/).find(v=>v.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
  if(!value || !/^\d{13}\.[a-f0-9]{32}\.[\w-]{43}$/.test(value))return null;
  const [expires,nonce,signature]=value.split('.');
  const payload=expires+'.'+nonce;
  if(Number(expires)<=time || !same(signature,mac(key,'session/'+payload)))return null;
  return {expires:Number(expires),key:mac(key,'snapshot/'+payload)};
}
function setSession(res,key,time) {
  const expires=time+SESSION*1000;
  const payload=expires+'.'+randomBytes(16).toString('hex');
  const value=key ? payload+'.'+mac(key,'session/'+payload) : '';
  res.setHeader('Set-Cookie',COOKIE+'='+value+'; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age='+(key?SESSION:0));
  return expires;
}

// Somente GET para a tabela fixa. A paginação respeita o limite real configurado no PostgREST.
async function readPage({secret,request},params) {
  const url=new URL(TABLE);
  url.search=new URLSearchParams({select:['id',...D.fields].join(','),order:'created_at.asc,id.asc',...params});
  const res=await request(url,{method:'GET',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
    headers:{apikey:secret,Prefer:'count=exact'}});
  if(!res.ok) throw Error('supabase');
  const list=await res.json(), count=res.headers.get('content-range')?.match(/\/(\d+)$/);
  if(!Array.isArray(list)||!count||list.some(r=>!uuid.test(r.id)))throw Error('page');
  const total=Number(count[1]);
  if(list.length>Number(params.limit) || list.length+Number(params.offset)>total ||
      (!list.length && total>Number(params.offset)))throw Error('page');
  return {list,total};
}
function readBody(req) {
  const value=req.body;
  if(Buffer.isBuffer(value)||typeof value==='string')return JSON.parse(value.toString());
  return value;
}
function createHandler({secret,password,salesToken,hotmartToken,request=fetch,now=Date.now}) {
  const ready=typeof secret==='string' && secret.startsWith('sb_secret_') &&
    typeof password==='string' && password.trim().length>=20;
  const signingKey=ready && mac(secret,'odonto/admin/v1/'+password);
  const attempts=new Map();
  return async (req,res)=>{
    res.setHeader('Cache-Control','private, no-store, max-age=0');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('X-Robots-Tag','noindex, nofollow');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    function reply(status,body,type='application/json') {
      res.statusCode=status;
      res.setHeader('Content-Type',type+'; charset=utf-8');
      res.end(type==='application/json'?JSON.stringify(body):body);
    }
    const fail=(status,error)=>reply(status,{error});
    const h=req.headers;
    if(req.method!=='POST')return fail(405,'method');
    if(h.host!==HOST || h.origin!=='https://'+HOST || (h['sec-fetch-site'] && h['sec-fetch-site']!=='same-origin'))
      return fail(403,'origin');
    if(!/^application\/json(?:;|$)/i.test(h['content-type']||''))return fail(415,'format');
    if(Number(h['content-length'])>32000)return fail(413,'size');
    let body;
    try{body=readBody(req);}catch{return fail(400,'format');}
    if(!body || typeof body.action!=='string')return fail(400,'format');
    const time=now();
    if(body.action==='logout'){
      setSession(res,null,time);
      return reply(200,{ok:true});
    }
    if(!ready)return fail(503,'configuration');
    if(body.action==='login') {
      // Proteção adicional por instância. Na borda, limite também as tentativas na Vercel.
      const ip=String(h['x-vercel-forwarded-for']||h['x-real-ip']||req.socket?.remoteAddress||'').split(',')[0];
      const bucket=mac(signingKey,ip);
      for(const [k,v] of attempts)if(v.until<=time)attempts.delete(k);
      const entry=attempts.get(bucket)||{tries:0,until:time+300000};
      if(entry.tries>=6) {
        res.setHeader('Retry-After',String(Math.ceil((entry.until-time)/1000)));
        return fail(429,'limited');
      }
      if(typeof body.password!=='string'||!same(body.password,password)) {
        if(attempts.size>=4096)attempts.delete(attempts.keys().next().value);
        entry.tries++;attempts.set(bucket,entry);
        return fail(401,'login');
      }
      attempts.delete(bucket);
      const expires=setSession(res,signingKey,time);
      return reply(200,{expires});
    }
    const auth=checkSession(h.cookie,signingKey,time);
    if(!auth)return fail(401,'session');
    if(body.action==='session')return reply(200,{expires:auth.expires});
    const identify=(kind,value)=>mac(auth.key,kind+'/'+value);
    try {
      if(['vendas','ofertas','salvarOferta'].includes(body.action)) {
        const platforms={wiapy:sales.configured(salesToken),hotmart:sales.configured(hotmartToken,'hotmart')};
        const info={platforms,expires:auth.expires};
        const rpc=(name,params={})=>sales.rpc({secret,request},name,params);
        if(body.action==='salvarOferta'){
          const change=sales.change(body.change);
          if(!change)return fail(400,'offer');
          const result=await rpc('odonto_manage_offer',{change});
          if(result==='conflict')return fail(409,'conflict');
          if(result!=='saved')throw Error('save');
          return reply(200,{ok:true,expires:auth.expires});
        }
        const catalog=async()=>sales.catalog(await rpc('odonto_offer_catalog'));
        if(body.action==='ofertas')return reply(200,{...info,...await catalog()});
        const params=sales.parameters(body,time);
        if(!params)return fail(400,'selection');
        if(!platforms.wiapy&&!platforms.hotmart)return reply(200,{...info,enabled:false});
        const [report,list]=await Promise.all([rpc('odonto_sales_report',params),catalog()]);
        return reply(200,{enabled:true,...info,...list,...sales.project(report)});
      }
      if(body.action==='dados') {
        const offset=body.offset??0;
        if(!Number.isSafeInteger(offset)||offset<0)return fail(400,'offset');
        const until=offset===0?new Date(time).toISOString():body.until;
        if(typeof until!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(until)
            || (offset && body.proof!==identify('cutoff',until)))return fail(409,'refresh');
        const {list,total}=await readPage({secret,request},{created_at:'lte.'+until,limit:PAGE,offset});
        const {rows}=D.prepare(list,identify);
        return reply(200,{rows,total,until,proof:identify('cutoff',until),expires:auth.expires});
      }
      if(body.action==='exportar') {
        // Revalida o tema e o consentimento no banco em cada lote. A sessão pode mudar de instância.
        const {ids,theme}=body;
        if(typeof theme!=='string'||!Array.isArray(ids)||!ids.length||ids.length>75||
           ids.some(id=>typeof id!=='string'||!uuid.test(id))||new Set(ids).size!==ids.length)return fail(400,'selection');
        const {list,total}=await readPage({secret,request},{id:'in.('+ids.join(',')+')',offset:0,limit:ids.length});
        const data=D.prepare(list,identify);
        if(total!==ids.length||list.length!==ids.length||data.rows.some(r=>!r.canExport||r.theme!==theme||!ids.includes(r.id)))
          return fail(409,'refresh');
        const csv=D.exportCSV(data,theme,ids);
        res.setHeader('Content-Disposition','attachment; filename="avisos.csv"');
        return reply(200,csv,'text/csv');
      }
      return fail(400,'action');
    } catch {return fail(502,'database');}
  };
}
module.exports={createHandler};
