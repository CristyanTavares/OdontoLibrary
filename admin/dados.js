'use strict';
const {day,statuses,languages}=require('../public/admin/metricas.js');
const names = {
  dentistica:'Dentística', periodontia:'Periodontia', radiologia:'Radiologia', ortodontia:'Ortodontia',
  anestesiologia:'Anestesiologia', bucomaxilofacial:'Bucomaxilofacial', endodontia:'Endodontia',
  odontopediatria:'Odontopediatria', protese:'Prótese sobre Implantes', combo:'Combo OdontoLibrary',
  'buco-vol-1':'Bucomaxilo · Vol. 1', 'buco-vol-2':'Bucomaxilo · Vol. 2', 'buco-vol-3':'Bucomaxilo · Vol. 3',
  'endodontia-vol-1':'Endodontia · Vol. 1', 'odontopediatria-vol-1':'Odontopediatria · Vol. 1',
  'protese-vol-1':'Prótese · Vol. 1'
};
const fields = ['created_at','topic','interest_code','email','language','country','attribution','consent_at','consent_version','receipt_status'];
function sourceName(value) {
  const key = value.trim().toLowerCase();
  return new Map([['ig','Instagram'],['instagram','Instagram'],['facebook','Facebook'],['fb','Facebook'],
    ['meta','Meta'],['google','Google'],['whatsapp','WhatsApp'],['odontolibrary','OdontoLibrary']]).get(key) || key || 'Sem origem';
}
const clean = s => String(s ?? '').replace(/[\u0000-\u001f]/g,' ').trim();
const redact = s => clean(s).replace(/[^\s@]+@[^\s@]+/g,'[e-mail]');
const timestamp = v => Number.isFinite(Date.parse(v)) && /^\d{4}-\d\d-\d\d/.test(v);
const parseJSON = value => {
  if(!value) return {};
  try { const obj = typeof value === 'string' ? JSON.parse(value) : value; return obj && typeof obj === 'object' ? obj : {}; }
  catch { return {}; }
};
// O identificador por sessão permite deduplicar contatos sem retornar os endereços.
function prepare(records, identify) {
  const emails = new Map(), rows = [];
  for (const record of records) {
    const {created_at,topic,interest_code,language,country,receipt_status,consent_at,consent_version}=record;
    if (!timestamp(created_at) || !clean(topic) || !Object.hasOwn(statuses,receipt_status) || !Object.hasOwn(languages,language))
      throw Error('Há um registro inválido na linha ' + (rows.length+2) + '. Verifique data, tema, idioma e status.');
    const email = clean(record.email).toLowerCase();
    const subscribed = Boolean(email && timestamp(consent_at) && clean(consent_version) && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email));
    const code = clean(interest_code);
    const key = code ? 'id:'+code : 'texto:'+clean(topic).toLowerCase();
    const product = /-vol-\d+$/.test(code) || code==='combo';
    const area = code.startsWith('buco-vol-') ? 'bucomaxilofacial' : code.split('-vol-')[0];
    const attrs = parseJSON(record.attribution);
    const row = {
      id:record.id, time:Date.parse(created_at), date:day(created_at), theme:identify('theme',key),
      label:Object.hasOwn(names,code)?names[code]:redact(topic), product,
      area:code!=='combo' && Object.hasOwn(names,area) ? names[area] : '',
      lang:language, country:/^[A-Z]{2}$/.test(country)?country:'--',
      source:sourceName(redact(attrs.utm_source)||redact(attrs.src)), campaign:redact(attrs.utm_campaign)||'Sem campanha',
      plan:code==='protese-vol-1'&&subscribed&&consent_version==='topic-alert-v1'?
        (attrs.plan==='basico'?'Básico':attrs.plan==='completo'?'Completo':'Sem preferência registrada'):null,
      status:receipt_status, contact:subscribed?identify('contact',email):null,
      canExport:subscribed && consent_version==='topic-alert-v1'
    };
    if (row.canExport) emails.set(row.id,{email, consent_at, consent_version, code, original:clean(topic)});
    rows.push(row);
  }
  rows.sort((a,b)=>a.time-b.time || String(a.id).localeCompare(String(b.id)));
  return {rows,emails};
}
// Apenas um tema por arquivo, com versão de consentimento conhecida, sem fórmulas de planilha.
function exportCSV(data,theme,ids) {
  if(!theme || !Array.isArray(ids)) throw Error('Selecione um tema.');
  const wanted=new Set(ids), contacts=new Map();
  const quote=value=>{
    let s=String(value??'');
    if(/^[\s\uFEFF]*[=+\-@]/.test(s)) s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  for(const row of data.rows) {
    if(!wanted.has(row.id) || !row.canExport || row.theme!==theme) continue;
    const meta=data.emails.get(row.id);
    if(meta?.consent_version==='topic-alert-v1') contacts.set(meta.email,[meta.email,meta.original,meta.code,row.lang,
      row.country==='--'?'':row.country,meta.consent_at,meta.consent_version]);
  }
  if(!contacts.size) throw Error('Nenhum contato autorizado neste recorte.');
  const matrix=[['email','topic','interest_code','language','country','consent_at','consent_version'], ...contacts.values()];
  return '\uFEFF'+matrix.map(line=>line.map(quote).join(';')).join('\r\n')+'\r\n';
}

module.exports={fields,prepare,exportCSV};
