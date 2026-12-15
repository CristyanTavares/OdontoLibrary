(function (root) {
  'use strict';
  const timezone = 'America/Sao_Paulo';
  const calendar = new Intl.DateTimeFormat('sv-SE', {timeZone: timezone, year:'numeric', month:'2-digit', day:'2-digit'});
  const day = time => calendar.format(new Date(time));
  const shift = (date, n) => new Date(Date.parse(date + 'T12:00Z') + n*86400000).toISOString().slice(0,10);
  const span = (from,to) => Math.round((Date.parse(to)-Date.parse(from))/86400000)+1;
  const statuses = {sent:'Aceito pelo Resend', pending:'Pendente', failed:'Falha no envio', none:'Sem envio'};
  const languages = {pt:'Português', en:'Inglês', es:'Espanhol'};
  function summary(rows) {
    let alerts=0, failed=0;
    const people=new Set();
    for(const row of rows) {
      if(row.contact) {alerts++; people.add(row.contact);}
      if(row.status==='failed') failed++;
    }
    return {total:rows.length, alerts, people:people.size, failed};
  }
  function group(rows, field) {
    const map=new Map();
    for(const row of rows) {
      const key=row[field];
      if(!map.has(key)) map.set(key,[]);
      map.get(key).push(row);
    }
    return [...map].map(([key,items])=>({key,label:field==='theme'?items[0].label:key, ...summary(items)}))
      .sort((a,b)=>b.total-a.total || b.alerts-a.alerts || a.label.localeCompare(b.label,'pt'));
  }
  function matches(row,filters) {
    return Object.entries(filters).every(([field,value]) => !value || row[field]===value);
  }
  function range(rows, start, end) { return rows.filter(r=>r.date>=start && r.date<=end); }
  function series(base,start,end) {
    const length=span(start,end), step=Math.max(1,Math.ceil(length/90)), points=[];
    for(let i=0; i<length; i+=step) points.push({from:shift(start,i),to:shift(start,Math.min(length-1,i+step-1)),total:0,alerts:0,people:0,failed:0,added:0});
    const seen=new Set(), perBucket=points.map(()=>new Set());
    for(const row of base) {
      if(row.date>end) continue;
      const fresh=row.contact && !seen.has(row.contact);
      if(fresh) seen.add(row.contact);
      if(row.date<start) continue;
      const i=Math.floor((span(start,row.date)-1)/step);
      const p=points[i];
      p.total++;
      if(row.status==='failed') p.failed++;
      if(row.contact) {p.alerts++;perBucket[i].add(row.contact);p.people=perBucket[i].size;}
      if(fresh) p.added++;
    }
    let count=seen.size;
    for(const point of points.slice().reverse()) {point.cumulative=count;count-=point.added;}
    return points;
  }

  const api={day,shift,span,timezone,statuses,languages,summary,group,matches,range,series};
  if(typeof module!=='undefined') module.exports=api;
  else root.Painel=api;
})(globalThis);
