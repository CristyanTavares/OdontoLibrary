'use strict';

const {createHash,timingSafeEqual}=require('node:crypto');
const {rpc,configured}=require('./vendas.cjs');

const digest=s=>createHash('sha256').update(s).digest();
const identifier=v=>typeof v==='string' && /^[a-zA-Z0-9_-]{1,96}$/.test(v);
const cents=v=>Number.isSafeInteger(v)&&v>=0&&v<=2147483647;
const isMap=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const MAX_BYTES=128*1024;


function contact(email,status) {
  const s=typeof email==='string'?email.trim().toLowerCase():'';
  return status==='paid'&&s.length<=254&&/^[^\s@,;<>"\u0000-\u001f]+@[^\s@,;<>"\u0000-\u001f]+\.[^\s@,;<>"\u0000-\u001f]+$/.test(s)?s:null;
}
function attribution(fields) {
  const utm={};
  for(const [key,v] of Object.entries(fields)){
    if(typeof v==='string'&&v.trim()&&!/[@\u0000-\u001f]|%40|https?:\/\//i.test(v))utm[key]=v.trim().slice(0,240);
  }
  return utm;
}

function receiver({secret,token,request=fetch},platform,header,normalize) {
  return async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    const reply=(code,status)=>{res.statusCode=code;res.end(JSON.stringify({status}));};
    if(req.method!=='POST')return reply(405,'method');
    if(!configured(token,platform)||typeof secret!=='string'||!secret.startsWith('sb_secret_'))return reply(503,'configuration');
    const auth=req.headers[header];
    if(typeof auth!=='string'||!timingSafeEqual(digest(token),digest(auth)))return reply(401,'unauthorized');
    if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return reply(415,'format');
    if(Number(req.headers['content-length'])>MAX_BYTES)return reply(413,'size');
    let entry;
    try {
      const raw=req.body;
      const text=typeof raw==='string'?raw:Buffer.isBuffer(raw)?raw.toString('utf8'):JSON.stringify(raw);
      if(Buffer.byteLength(text)>MAX_BYTES)return reply(413,'size');
      entry=normalize(JSON.parse(text));
    }catch{return reply(400,'invalid');}
    if(!entry)return reply(200,'ignored');
    try {
      // A pré-consulta contém apenas identificadores comerciais, sem dados pessoais.
      const {platform,checkout_id,variant,payment_id}=entry;
      const route={platform,checkout_id,variant,payment_id};
      if(platform==='hotmart'&&entry.product_id===9284685)route.product_id=entry.product_id;
      const code=await rpc({request,secret},'odonto_match_offer',{route});
      if(code==='ignored')return reply(200,code);
      if(code==='unmapped')return reply(422,code);
      if(code==='conflict')return reply(409,code);
      if(!identifier(code))throw Error('route');
      const result=await rpc({request,secret},'odonto_apply_sale',{entry});
      if(result==='conflict')return reply(409,result);
      if(result==='unmapped')return reply(422,result);
      if(['accepted','duplicate','ignored'].includes(result))return reply(200,result);
    }catch{/* Não registrar corpo, token, identificadores ou dados pessoais. */}
    return reply(503,'unavailable');
  };
}
module.exports={receiver,identifier,cents,isMap,attribution,contact};
