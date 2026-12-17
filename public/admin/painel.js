'use strict';
const D=window.Painel;
const $=q=>document.querySelector(q);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=new Intl.NumberFormat('pt-BR');
const n=x=>fmt.format(x);
const pct=(part,whole)=>whole?Math.round(100*part/whole)+'%':'—';
const shortDate=d=>d.slice(8,10)+'/'+d.slice(5,7);
const dateFmt=new Intl.DateTimeFormat('pt-BR',{timeZone:D.timezone,dateStyle:'short',timeStyle:'short'});
const countries=new Intl.DisplayNames(['pt-BR'],{type:'region'});
const country=k=>k==='--'?'Não informado':countries.of(k);
const pictos={
  wallet:'M20 9V6H5a2 2 0 0 1 0-4h13v4 M3 4v15a2 2 0 0 0 2 2h15v-5 M21 10h-6a3 3 0 0 0 0 6h6z M15 13h1',
  dashboard:'M3 3h7v10H3z M14 3h7v6h-7z M3 17h7v4H3z M14 13h7v8h-7z',
  bars:'M4 3v18h17 M8 16v-4 M13 16V6 M18 16V9',
  people:'M15 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 3.5a4 4 0 0 1 0 7.2 M21 21v-2a4 4 0 0 0-3-3.9',
  mail:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2z M3 7l9 6 9-6',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  db:'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0 M3 6v12a9 3.5 0 0 0 18 0V6 M3 12a9 3.5 0 0 0 18 0',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  chat:'M21 11a9 8.5 0 0 1-9 8.5 12 12 0 0 1-4-.8L3 21l1.2-5A8.5 8.5 0 0 1 3 11a9 8.5 0 0 1 18 0z M8 11h.1 M12 11h.1 M16 11h.1',
  bell:'M4 17h16l-2-3V9a6 6 0 1 0-12 0v5z M10 20q2 3 4 0 M12 2v1',
  alert:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v6 M12 17h.01',
  filter:'M3 7h3 M10 7h11 M3 17h10 M17 17h4 M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2z M7 3v4 M17 3v4 M3 10h18 M8 14h.1 M12 14h.1 M16 14h.1 M8 17h.1 M12 17h.1',
  down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',up:'M6 15l6-6 6 6',
  download:'M12 3v12 M7 10l5 5 5-5 M4 16v4h16v-4', upload:'M12 15V3 M7 8l5-5 5 5 M4 16v4h16v-4',
  x:'M6 6l12 12M6 18 18 6',arrow:'M4 12h16M14 6l6 6-6 6',refresh:'M20 4v6h-6 M20 10a8 8 0 1 0-1 7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  trend:'M4 16l6-6 4 4 7-8 M15 6h6v6',book:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 5v15',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 11v5 M12 7h.1',
  check:'M4 12l5 5 11-11',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 12h.1'
};
const ico=(key,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${pictos[key]}"/></svg>`;
const button=(act,text,cls='btn',attr='')=>`<button type="button" class="${cls}" data-action="${act}" ${attr}>${text}</button>`;
const empty=(text='Sem registros neste período.')=>`<div class="empty">${ico('search',22)}${text}</div>`;
const pages={
  home:['dashboard','Visão geral','Acompanhe a demanda pelos próximos lançamentos.'],
  sales:['wallet','Vendas'],
  interests:['bars','Interesses','Compare a procura por especialidades, produtos e outros temas.'],
  history:['people','Inscrições','Histórico de pedidos de aviso e sugestões anônimas.'],
  origin:['globe','Origens','Veja de onde vieram as sugestões registradas.'],
  emails:['mail','Confirmações','Acompanhe o envio dos e-mails de confirmação pelo Resend.']
};
const compactLabels={home:'Início', sales:'Vendas', interests:'Temas', history:'Lista', origin:'Origens', emails:'E-mails'};
const labels={theme:'Tema',area:'Especialidade',lang:'Idioma',country:'País',source:'Origem',campaign:'Campanha',status:'Status do envio'};
const colors=['#144ffe','#24b2a0','#9171e8','#ffab51','#6089d0','#c3cedf'];
const metrics=[['total','Sugestões','chat','Todos os pedidos, incluindo sugestões anônimas.'],
  ['alerts','Inscrições','bell','Pedidos de aviso com e-mail e consentimento, por tema.'],
  ['people','Contatos únicos','people','E-mails distintos nas inscrições do período.'],
  ['failed','Falhas de envio','alert','Tentativas de confirmação marcadas como falha.']];
let today=D.day(Date.now());
let period='30', from=D.shift(today,-29), to=today, page='home', filters={}, pageIndex=0, tab='theme', chart='volume', query='';
let mode='login', data, filtered=[], points=[], reading=false, lastUpdated;
const sales=window.createSalesView({D,call,esc,n,ico,button,section,empty,dateFmt,dialog,country,
  active:expires=>online&&page==='sales'&&(expires===undefined||expires===expiry)});

const valueLabel=(field,key)=>({lang:D.languages[key],status:D.statuses[key]})[field] ||
    (field==='country'?country(key):field==='theme'?data.rows.find(r=>r.theme===key)?.label:key);
function options(field,selected='',source=data.rows,all='Todos') {
  const items=new Map();
  for (const r of source) if(r[field]) items.set(r[field],field==='theme'?r.label:valueLabel(field,r[field]));
  return `<option value="">${esc(all)}</option>`+[...items].sort((a,b)=>a[1].localeCompare(b[1],'pt')).map(([key,label])=>
    `<option value="${esc(key)}" ${selected===key?'selected':''}>${esc(label)}</option>`).join('');
}
function go(next) {
  if(page==='sales'&&next!=='sales'){
    if(!sales.canLeave())return;
    sales.cancel();
  }
  page=next;pageIndex=0;query='';tab='theme';
  if(page==='sales'){toolHeader();sales.load();}
  else render();
  window.scrollTo(0,0);
}
function setPeriod(value) {
  period=value;
  if(value!=='custom') {to=today;from=value==='all'?(data.rows[0]?.date<today?data.rows[0].date:today):D.shift(today,1-Number(value));}
  pageIndex=0;
}
function loadData(next,source='live') {
  data=next;mode=source;filters={};lastUpdated=Date.now();
  setPeriod('all');go('home');
}
let noticeTimer;
function notice(text) {
  $('#notice').textContent=text;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',5000);
}
function toolHeader() {
  const modeName=mode==='live'?'Supabase':'Sem conexão';
  $('#source-label').textContent=modeName;
  $('#source-icon').innerHTML=ico('db',19);$('#lock').innerHTML=ico('lock',14);
  $('#crumb-icon').innerHTML=ico('book',18);
  $('#page-name').textContent=pages[page][1];
  $('#nav').innerHTML=Object.entries(pages).map(([key,[icon,label]])=>button('page',ico(icon,19)+'<span class="wide">'+label+'</span><span class="compact">'+compactLabels[key]+'</span>','nav-link',
    `data-key="${key}" ${page===key?'aria-current="page"':''}`)).join('');
  if(page==='sales')return sales.header();
  const status=mode==='live'?'Supabase · '+new Date(lastUpdated).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):modeName;
  $('#data-tools').innerHTML=button('source','<i></i>'+status,'mode '+mode)+
    button('reload',ico('refresh',16)+(reading?'Lendo…':'Atualizar'),'btn',reading?'disabled':'')+
    button('export',ico('download',16)+'Exportar contatos','btn primary',!reading && filtered.some(r=>r.canExport)?'':'disabled')+
    button('logout','Sair','btn logout');
  const periods={'7':'Últimos 7 dias','30':'Últimos 30 dias','90':'Últimos 90 dias',all:'Todo o período',custom:period==='custom'?shortDate(from)+' – '+shortDate(to):'Personalizado'};
  const count=Object.keys(filters).length;
  $('#headline').innerHTML=`<div><h1>${pages[page][1]}</h1><p>${pages[page][2]}</p></div>
    <div class="actions"><label class="select-btn">${ico('calendar',17)}
      <select aria-label="Período" id="period">${Object.entries(periods).map(([v,label])=>`<option value="${v}" ${period===v?'selected':''}>${label}</option>`).join('')}</select>${ico('down',14)}</label>
      ${button('filters',ico('filter',17)+'Filtros'+(count?' ('+count+')':''),'btn'+(count?' blue':''))}</div>`;
  $('#pills').innerHTML=Object.entries(filters).map(([field,key])=>button('remove',esc(labels[field]+' · '+valueLabel(field,key))+ico('x',13),'pill',`data-key="${field}"`)).join('')+
    (period==='custom'?button('dates',esc(dateFmt.format(Date.parse(from+'T12:00Z')).split(',')[0]+' – '+dateFmt.format(Date.parse(to+'T12:00Z')).split(',')[0]),'pill'):'')+
    (count?button('reset','Limpar filtros','link'):'');
}
function section(title,content,action='',cls='') {
  return `<section class="panel ${cls}"><div class="panel-heading"><h2>${title}</h2>${action}</div>${content}</section>`;
}
function tabs(key,items,selected) {
  return `<div class="tabs">${Object.entries(items).map(([value,label])=>button(key,label,'',`data-key="${value}" aria-pressed="${value===selected}"`)).join('')}</div>`;
}
function spark(field,color) {
  const values=points.map(p=>p[field]);
  const top=Math.max(...values,1),w=90,h=30;
  const line=values.map((v,i)=>[i*w/Math.max(1,values.length-1),h-v/top*(h-2)].join(',')).join(' ');
  return `<svg class="spark" width="90" height="32" viewBox="0 0 90 32" aria-hidden="true"><defs><linearGradient id="s${field}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".18"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <polygon points="0,32 ${line} 90,32" fill="url(#s${field})"/><polyline points="${line}" fill="none" stroke="${color}" stroke-linejoin="round" stroke-width="1.8"/></svg>`;
}
function cards(base) {
  const prevStart=D.shift(from,-D.span(from,to)), prev=D.summary(D.range(base,prevStart,D.shift(from,-1))), now=D.summary(filtered);
  const showCompare=period!=='all' && data.rows[0]?.date<=prevStart;
  return `<div class="cards">${metrics.map(([key,label,icon,help],i)=>{
    const diff=now[key]-prev[key], tone=['#144ffe','#009c87','#8355e1','#e2683e'][i];
    const trend=showCompare && prev[key] ? `<b class="${!diff?'':(diff>0)!==(key==='failed')?'good':'bad'}">${diff===0?'':diff>0?'↑':'↓'} ${pct(Math.abs(diff),prev[key])}</b> no período` : ['Inclui anônimas','Por tema','Sem repetições','Confirmações'][i];
    return `<article class="metric" title="${help}"><div class="metric-label"><span style="color:${tone}">${ico(icon,18)}</span>${label}</div>
      <div class="metric-count">${n(now[key])}${spark(key,tone)}</div>
      <small title="Comparação com o período anterior de mesma duração">${trend}</small></article>`;
  }).join('')}</div>`;
}

function svgPlot() {
  const plot=$('#plot');
  if(!plot || !points.length) return;
  const w=Math.max(250,Math.round(plot.clientWidth)), h=202, left=39,right=w-15,bottom=h-24;
  const fields=chart==='volume'?['total','alerts']:['cumulative'];
  const maximum=Math.max(1,...points.flatMap(p=>fields.map(key=>p[key])));
  const unit=10**Math.floor(Math.log10(maximum/4));
  const step=Math.max(1,Math.ceil(maximum/(4*unit))*unit);
  const fmtAxis=new Intl.NumberFormat('pt-BR',{notation:'compact'});
  const x=i=>points.length===1?(left+right)/2:left+(right-left)*i/(points.length-1);
  const y=value=>bottom-(bottom-12)*value/(step*4);
  let svg='';
  for(let i=0;i<=4;i++) svg+=`<path d="M${left} ${y(i*step)}H${right}" class="gridline"/><text x="${left-10}" y="${y(i*step)+4}" text-anchor="end">${fmtAxis.format(i*step)}</text>`;
  const marks=Math.min(points.length,Math.max(2,Math.floor((right-left)/69)+1));
  for(let k=0;k<marks;k++) {
    const i=Math.round(k*(points.length-1)/Math.max(1,marks-1));
    svg+=`<text x="${x(i)}" y="${h-2}" text-anchor="middle">${shortDate(points[i].from)}</text>`;
  }
  for(const [j,field] of fields.entries()) {
    const path=points.map((p,i)=>(i?'L':'M')+x(i)+','+y(p[field])).join(' ');
    const end=points.length-1;
    svg+=`<defs><linearGradient id="fill${j}" x2="0" y2="1"><stop stop-color="${colors[j]}" stop-opacity=".17"/><stop offset="1" stop-color="${colors[j]}" stop-opacity=".005"/></linearGradient></defs>
    <path d="${path} V${bottom} H${x(0)}Z" fill="url(#fill${j})"/>
    <path d="${path}" stroke="${colors[j]}" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5" fill="none"/>
    <circle cx="${x(end)}" cy="${y(points[end][field])}" r="4" fill="${colors[j]}" stroke="white" stroke-width="1.5"/>`;
  }
  plot.innerHTML=`<svg width="${w}" height="${h}" aria-hidden="true">${svg}</svg><div class="cursor" hidden></div><div class="tooltip" aria-live="polite" hidden></div>`;
  const cursor=plot.querySelector('.cursor'), tip=plot.querySelector('.tooltip');
  let active=points.length-1;
  const show=i=>{
    active=Math.max(0,Math.min(points.length-1,i)); const p=points[active];
    tip.textContent=shortDate(p.from)+(p.from===p.to?'':' a '+shortDate(p.to))+' · '+(chart==='volume'?
      n(p.total)+' sugestões · '+n(p.alerts)+' inscrições':n(p.cumulative)+' contatos · '+n(p.added)+' novos');
    tip.hidden=cursor.hidden=false;
    cursor.style.left=x(active)+'px'; tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(active)-tip.offsetWidth/2))+'px';
  };
  plot.onpointermove=e=>show(Math.round((e.clientX-plot.getBoundingClientRect().left-left)/(right-left)*(points.length-1)));
  plot.onfocus=()=>show(active);
  plot.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(active+(e.key==='ArrowRight'?1:-1));}};
  plot.onblur=plot.onpointerleave=()=>{tip.hidden=cursor.hidden=true;};
}
function evolution() {
  const legend=chart==='volume'?['Sugestões','Inscrições']:['Contatos únicos acumulados'];
  const total=points.at(-1).cumulative;
  const sub=`<div class="legend">${legend.map((title,i)=>`<span><i style="background:${colors[i]}"></i>${title}</span>`).join('')}${chart==='growth'?'<b>'+n(total)+'</b>':''}</div>`;
  return section('Evolução da demanda',sub+'<div id="plot" tabindex="0" role="group" aria-label="Gráfico de evolução. Use as setas para consultar cada período."></div>',
    tabs('chart',{volume:'Volume',growth:'Lista de espera'},chart),'evolution');
}
function drill(field,item,body,cls='rank') {
  return button('drill',body,cls,`data-field="${field}" data-key="${esc(item.key)}"`);
}
function ranks(field,limit=5,rows=filtered) {
  const items=D.group(rows,field).slice(0,limit);
  if(!items.length) return empty();
  return `<div class="ranks">${items.map((item,i)=>drill(field,item,
    `<span class="rank-line"><span>${esc(valueLabel(field,item.key))}</span><strong>${n(item.total)}</strong></span>
    <span class="track"><i style="width:${100*item.total/items[0].total}%;background:${colors[i%colors.length]}"></i></span>`)).join('')}</div>`;
}
function originChart() {
  const list=D.group(filtered,'source'), top=list.slice(0,4);
  if(!list.length) return empty();
  if(list.length>4) top.push({key:'Outras',total:list.slice(4).reduce((s,k)=>s+k.total,0),others:true});
  let p=0;
  const slices=top.map(({total},i)=>{
    const a=p; p+=total/filtered.length*100;
    return `${colors[i]} ${a}% ${p}%`;
  });
  return `<div class="sources"><div class="ring" style="background:conic-gradient(${slices.join(',')})"><div><strong>${n(filtered.length)}</strong><small>Sugestões</small></div></div>
    <div class="legend stacked">${top.map((r,i)=>{
      const line=`<i style="background:${colors[i]}"></i><span>${esc(r.key)}</span><b>${pct(r.total,filtered.length)}</b>`;
      return r.others?button('page',line,'source-line','data-key="origin"'):drill('source',r,line,'source-line');
    }).join('')}</div></div>`;
}
function statuses(rows) {
  const list=D.group(rows,'status');
  return !rows.length?empty():`<div class="status-bars">${Object.entries(D.statuses).map(([key,label])=>{
    const item=list.find(r=>r.key===key)||{key,total:0};
    return drill('status',item,`<i class="dot ${key}"></i><span>${label}</span><b>${n(item.total)}</b>`,'status-line');
  }).join('')}</div>`;
}
const seeAll=target=>button('page','Ver tudo '+ico('arrow',15),'link',`data-key="${target}"`);
function home(base) {
  return cards(base)+`<div class="split">${evolution()}${section('Temas mais pedidos',ranks('theme'),seeAll('interests'))}</div>
    <div class="thirds">${section('Origem das sugestões',originChart(),seeAll('origin'))}
    ${section('Demanda por país',ranks('country',4))}${section('Confirmações',statuses(filtered.filter(r=>r.contact)),seeAll('emails'))}</div>`+
    section('Atividade recente',tableBody(filtered.slice(-5).reverse()),seeAll('history'),'table-panel');
}
function groupedTable(rows,field,title) {
  const items=D.group(rows,field);
  if(!items.length) return empty();
  return `<div class="table-wrap"><table><thead><tr><th>${title}</th><th>Sugestões</th><th>Inscrições</th><th>Contatos únicos</th><th>Com aviso</th></tr></thead><tbody>
    ${items.map(item=>`<tr><td>${drill(field,item,esc(valueLabel(field,item.key))+ico('right',14),'table-link')}</td>
      <td>${n(item.total)}</td><td>${n(item.alerts)}</td><td>${n(item.people)}</td><td>${pct(item.alerts,item.total)}</td></tr>`).join('')}</tbody></table></div>`;
}
function interests() {
  const items=tab==='area'?filtered.filter(r=>r.area):tab==='product'?filtered.filter(r=>r.product):filtered;
  const field=tab==='area'?'area':'theme';
  const prefs=filtered.filter(r=>r.plan&&r.canExport);
  const plans=prefs.length?section('Prótese em português · Preferência de plano',
    '<div class="camp-audit">'+['Básico','Completo','Sem preferência registrada'].map(name=>{
      const people=new Set(prefs.filter(r=>r.plan===name).map(r=>r.contact));
      return '<div><span>'+name+'</span><strong>'+n(people.size)+'</strong></div>';
    }).join('')+'</div><p class="camp-note">Contatos únicos com aviso autorizado no recorte. A preferência corresponde à inscrição original e não cria uma segunda inscrição.</p>'):'';
  return plans+section('Demanda editorial',groupedTable(items,field,tab==='product'?'Produto':labels[field]),
    tabs('tab',{theme:'Temas',area:'Especialidades',product:'Produtos'},tab),'table-panel')+
    '<p class="footnote">Cada sugestão conta uma vez. A visão por especialidade inclui os volumes da área. Textos livres sem código ficam em Temas. A coluna “Com aviso” mostra a parcela de sugestões com inscrição.</p>';
}
function origins() {
  return `<div class="thirds">${section('Canais',originChart())}${section('Países',ranks('country',5))}${section('Idiomas',ranks('lang',3))}</div>`+
    section('Atribuição',groupedTable(filtered,['source','campaign','country','lang'].includes(tab)?tab:'source',labels[tab==='theme'?'source':tab]),
      tabs('tab',{source:'Origens',campaign:'Campanhas',country:'Países',lang:'Idiomas'},tab==='theme'?'source':tab),'table-panel')+
    '<p class="footnote">A origem vem de utm_source ou src. Esses números abrangem quem enviou uma sugestão. Visitas, cliques e vendas não são medidos aqui.</p>';
}
function tableBody(rows) {
  if(!rows.length) return empty('Nenhum registro encontrado.');
  return `<div class="table-wrap"><table><thead><tr><th>Data e hora</th><th>Tema</th><th>Contato</th><th>País · Idioma</th><th>Origem</th><th>Confirmação</th></tr></thead><tbody>
    ${rows.map(r=>`<tr><td>${dateFmt.format(r.time)}</td><td>${drill('theme',{key:r.theme},esc(r.label),'table-link')}</td>
    <td>${r.contact?'Contato '+String(r.contact).padStart(3,'0'):'Anônimo'}</td>
    <td>${esc(country(r.country))} · ${r.lang.toUpperCase()}</td><td>${esc(r.source)}</td>
    <td><span class="status ${r.status}"><i class="dot ${r.status}"></i>${r.contact?D.statuses[r.status]:'Sem aviso'}</span></td></tr>`).join('')}
    </tbody></table></div>`;
}
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function historyRows() {
  const term=fold(query.trim());
  const rows=filtered.filter(r=>(page!=='emails'||r.contact) && (!term ||
    fold([r.label,r.source,r.campaign,country(r.country),D.languages[r.lang],r.contact?'Contato '+String(r.contact).padStart(3,'0'):'Anônimo'].join(' ')).includes(term))).reverse();
  const start=pageIndex*12, end=Math.min(start+12,rows.length);
  return tableBody(rows.slice(start,end))+(rows.length?
    `<div class="pagination">${n(start+1)}–${n(end)} de ${n(rows.length)}
      ${button('prev',ico('left',16),'btn','aria-label="Anterior" '+(start?'':'disabled'))}
      ${button('next',ico('right',16),'btn','aria-label="Próxima" '+(end<rows.length?'':'disabled'))}</div>`:'');
}
function historyView() {
  const messages=filtered.filter(r=>r.contact);
  return (page==='emails'?section('Status das confirmações',statuses(messages),'','mail-summary')+
    '<p class="footnote">“Aceito pelo Resend” indica que a solicitação de envio foi aceita. A entrega na caixa de entrada ainda não é monitorada.</p>':'')+
    section(page==='emails'?'Histórico de envios':'Histórico de sugestões','<div id="records">'+historyRows()+'</div>',
      `<label class="search">${ico('search',16)}<input type="search" id="search" aria-label="Pesquisar no histórico" value="${esc(query)}" placeholder="Pesquisar no histórico"></label>`,'table-panel')+
    '<p class="footnote">Horário de Brasília. Os números de contato identificam e-mails distintos apenas nesta leitura. A busca afeta só a tabela.</p>';
}
function render() {
  if(!online || !data)return;
  if(page==='sales')return sales.render();
  const base=data.rows.filter(row=>D.matches(row,filters));
  filtered=D.range(base,from,to);
  toolHeader();
  if(mode==='error') {
    $('#content').innerHTML=section('Conexão indisponível','<p>Não foi possível ler as sugestões no Supabase. Confira a conexão e as configurações da Vercel. Use Atualizar para tentar novamente.</p>');
    return;
  }
  if(page==='home') points=D.series(base,from,to);
  $('#content').innerHTML=page==='home'?home(base):page==='interests'?interests():page==='origin'?origins():historyView();
  svgPlot();
}

const modal=$('#modal');
const closeDialog=()=>{if(modal.open)modal.close();};
function dialog(title,content,action='',submit='Aplicar') {
  modal.innerHTML=`<form id="form" data-form="${action}">
    <div class="panel-heading"><h2 id="dialog-title">${title}</h2>${button('close',ico('x'),'plain','aria-label="Fechar"')}</div>
    ${content}<p role="alert" id="error"></p>
    ${action?`<div class="dialog-foot">${button('close','Cancelar')}<button class="btn primary" type="submit">${submit}</button></div>`:''}</form>`;
  if(!modal.open) modal.showModal();
}
function editFilters() {
  dialog('Filtrar o painel',`<p>Estes filtros valem para sugestões e inscrições. Vendas tem filtros próprios.</p><div class="fields">
    ${Object.entries(labels).map(([field,title])=>`<label>${title}<select name="${field}">${options(field,filters[field])}</select></label>`).join('')}</div>`,'filters','Aplicar filtros');
}
function editDates() {
  const [start,end]=page==='sales'?sales.dates():[from,to];
  const max=D.day(Date.now());
  dialog('Período personalizado',`<div class="fields"><label>Início<input type="date" name="start" value="${start}" required min="2000-01-01" max="${max}"></label>
    <label>Fim<input type="date" name="end" value="${end}" required min="2000-01-01" max="${max}"></label></div>`,'dates');
}
function sourceDialog() {
  if(page==='sales')return dialog('Fontes de vendas','<p>O painel reúne os eventos da Wiapy no Brasil e da Hotmart nos demais países desde a ativação de cada webhook. Confira a transação na plataforma de origem.</p><p>Cada moeda tem totais próprios. O saldo desconta devoluções conciliadas. Taxas da plataforma e anúncios ficam fora do cálculo. O rastreamento da UTMify continua separado.</p>'+button('reload',ico('refresh')+'Atualizar','btn primary'));
  dialog('Dados da OdontoLibrary','<p>O painel consulta as sugestões e inscrições do Supabase. Use Atualizar para incluir as mais recentes.</p>'+
    '<p>A sessão vale por uma hora. Use Sair ao terminar.</p>'+button('reload',ico('refresh')+'Atualizar','btn primary'));
}
function exportDialog() {
  const permitted=filtered.filter(r=>r.canExport);
  dialog('Exportar contatos',`<p>Selecione o tema do aviso de lançamento. O arquivo inclui apenas contatos com autorização para esse tema.</p>
    <label>Tema autorizado<select id="export-theme" name="theme" required>${options('theme',filters.theme,permitted,'Escolha um tema')}</select></label>
    <div id="count"></div><p>Aplicam-se o período e os filtros globais. A busca do histórico não altera a exportação. Mantenha o CSV fora do repositório.</p>`,'export',ico('download',16)+'Baixar CSV');
  exportCount();
}
function exportCount() {
  const k=$('#export-theme').value;
  const count=new Set(filtered.filter(r=>r.canExport && r.theme===k).map(r=>r.contact)).size;
  $('#count').textContent=count?n(count)+(count===1?' contato único':' contatos únicos'):'';
  $('#modal [type=submit]').disabled=!count;
}

const AUTH_ERRORS={
  offer:'Confira os identificadores, o idioma e a moeda da oferta. Use BRL apenas na Wiapy.',
  conflict:'Essa oferta já está cadastrada ou mudou em outra sessão. Atualize o catálogo.',
  login:'Senha incorreta. Confira e tente de novo.',
  session:'Sua sessão encerrou. Entre novamente.',
  configuration:'Falta configurar o acesso do painel na Vercel.',
  limited:'Muitas tentativas. Aguarde cinco minutos antes de tentar novamente.',
  database:'Não foi possível consultar o Supabase. Verifique o acesso ao banco e tente novamente.',
  refresh:'Os registros mudaram. Atualize o painel e tente novamente.',
  origin:'Abra o painel em https://odontolibrary.com/admin/.'
};
let generation=0, expiryTimer, expiry=0, online=false;
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('odonto-admin'):null;
function clearSession(message=''){
  sales.cancel();
  generation++; online=false; reading=false; expiry=0; clearTimeout(expiryTimer);
  data=null; filtered=[]; points=[]; filters={}; query=''; mode='login';
  closeDialog();modal.replaceChildren();
  $('#sidebar').hidden=true;$('main').hidden=true;
  for(const id of ['#content','#pills','#headline','#data-tools','#nav','#notice']) $(id).replaceChildren();
  $('#login').reset(); $('#password').type='password'; $('#show-password').textContent='Mostrar';
  $('#access').hidden=false; $('#enter').disabled=false; $('#auth-message').textContent=message;
}
function setSession(expires) {
  online=true;
  expiry=expires; clearTimeout(expiryTimer);
  expiryTimer=setTimeout(()=>clearSession(AUTH_ERRORS.session), Math.max(0,expires-Date.now()));
  $('#access').hidden=true;$('#sidebar').hidden=false;$('main').hidden=false;
}
async function call(action,params={}) {
  const current=generation;
  const res=await fetch('/api/admin',{method:'POST',cache:'no-store',credentials:'same-origin',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params}),signal:AbortSignal.timeout(25000)});
  if(current!==generation)throw Error('Sessão alterada.');
  if(!res.ok) {
    const {error}=await res.json().catch(()=>({}));
    if(error==='session')clearSession(action==='session'?'':AUTH_ERRORS.session);
    throw Error(AUTH_ERRORS[error]||'Acesso indisponível. Verifique a conexão e tente novamente.');
  }
  return action==='exportar'?res.text():res.json();
}
async function connect(password) {
  const current=generation;
  $('#enter').disabled=true;
  $('#auth-message').textContent=password?'Entrando…':'Verificando acesso…';
  try {
    const session=await call(password?'login':'session',password?{password}:{});
    if(current!==generation)return;
    $('#login').reset();
    setSession(session.expires);
    await reload();
  } catch(err) {
    if(current===generation)clearSession(err.message);
  }
}
async function logout() {
  clearSession('Encerrando sessão…');
  $('#enter').disabled=true;
  channel?.postMessage('logout');
  try {await call('logout');$('#auth-message').textContent='';}
  catch {$('#auth-message').textContent='Sem conexão para encerrar a sessão no servidor. Reconecte e tente sair novamente.';}
  finally {$('#enter').disabled=false;}
}
channel?.addEventListener('message',e=>{if(e.data==='logout')clearSession();});
$('#login').addEventListener('submit',e=>{e.preventDefault();if(!$('#enter').disabled)connect($('#password').value);});
$('#show-password').addEventListener('click',()=>{
  const field=$('#password');
  field.type=field.type==='password'?'text':'password';
  $('#show-password').textContent=field.type==='password'?'Mostrar':'Ocultar';
});
window.addEventListener('pageshow',event=>{if(event.persisted){clearSession();connect();}});
window.addEventListener('beforeunload',event=>{
  if(sales.hasMedia()){event.preventDefault();event.returnValue=true;}
});
window.addEventListener('pagehide',()=>clearSession());
document.addEventListener('visibilitychange',()=>{if(online && Date.now()>=expiry)clearSession(AUTH_ERRORS.session);});

async function download(theme) {
  const current=generation;
  const selected=new Map();
  for(const r of filtered)if(r.theme===theme && r.canExport)selected.set(r.contact,r.id);
  const ids=[...selected.values()];
  if(!ids.length)throw Error('Escolha um tema com inscrições.');
  const parts=['\uFEFF'];
  for(let i=0;i<ids.length;i+=75) {
    const csv=await call('exportar',{theme,ids:ids.slice(i,i+75)});
    if(current!==generation || !online)return;
    parts.push(i?csv.slice(csv.indexOf('\n')+1):csv);
  }
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(parts,{type:'text/csv;charset=utf-8'}));
  const slug=fold(valueLabel('theme',theme)).replace(/[^a-z0-9]+/g,'-').slice(0,60);
  link.download='avisos-'+slug+'-'+today+'.csv';
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
}
async function reload() {
  if(reading||!online)return;
  reading=true;
  const current=generation;
  if(!data) {
    $('#content').textContent='Consultando a lista de espera…';
    $('#data-tools').innerHTML=button('logout','Sair');
  } else toolHeader();
  try {
    const rows=[], known=new Set(), contacts=new Map();
    let total,until,proof;
    do{
      const part=await call('dados',{offset:rows.length,until,proof});
      if(current!==generation)return;
      if(total!==undefined && (part.total!==total || part.until!==until))throw Error(AUTH_ERRORS.refresh);
      ({total,until,proof}=part);
      if(part.expires!==expiry)throw Error(AUTH_ERRORS.session);
      if(!part.rows.length && rows.length<total)throw Error(AUTH_ERRORS.refresh);
      for(const r of part.rows) {
        if(known.has(r.id))throw Error(AUTH_ERRORS.refresh);
        known.add(r.id);
        if(r.contact && !contacts.has(r.contact))contacts.set(r.contact,contacts.size+1);
        r.contact=contacts.get(r.contact)||0;
        rows.push(r);
      }
    }while(rows.length<total);
    today=D.day(Date.now());
    if(mode!=='live')loadData({rows});
    else {
      data={rows}; lastUpdated=Date.now();pageIndex=0;
      if(period!=='custom')setPeriod(period);
      render();notice('Dados atualizados.');
    }
  } catch(err) {
    if(current!==generation)return;
    if(err.message===AUTH_ERRORS.session){clearSession(err.message);return;}
    if(mode!=='live')loadData({rows:[]},'error');
    else notice('A consulta falhou. Os dados da última leitura continuam na tela.');
  } finally {if(current===generation){reading=false;if(data)toolHeader();}}
}
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');
  if(!target || target.disabled) return;
  const {action,key,field}=target.dataset;
  switch(action) {
    case 'page':go(key);break;
    case 'tab': tab=key;render();break;
    case 'chart': chart=key;render();break;
    case 'filters': editFilters();break;
    case 'dates': editDates();break;
    case 'remove': delete filters[key];pageIndex=0;render();break;
    case 'reset': filters={};pageIndex=0;render();break;
    case 'drill': filters[field]=key;go(field==='status'?'emails':'history');break;
    case 'next': case 'prev': pageIndex+=action==='next'?1:-1;$('#records').innerHTML=historyRows();break;
    case 'source':sourceDialog();break;
    case 'logout':logout();break;
    case 'reload':closeDialog();if(page==='sales')sales.load();else reload();break;
    case 'campaign-open': sales.loadCampaigns();break;
    case 'campaign-back': sales.backFromReport();break;
    case 'campaign-export':sales.campaignExport();break;
    case 'sales-catalog': sales.showCatalog(true);break;
    case 'sales-back': sales.showCatalog(false);break;
    case 'offer-add': sales.edit();break;
    case 'offer-toggle': sales.edit(key);break;
    case 'sales-prev': sales.move(-1);break;
    case 'sales-next': sales.move(1);break;
    case 'sales-review': sales.filter('sales-status','review');break;
    case 'sales-dates': editDates();break;
    case 'export':exportDialog();break;
    case 'close':closeDialog();break;
  }
});
document.addEventListener('change',async event=>{
  const el=event.target;
  if(el.id==='offer-platform'||el.id==='offer-kind'){sales.fields(el.id==='offer-platform');return;}
  if(el.id.startsWith('sales-')){
    if(el.value==='custom'){sales.header();editDates();}
    else sales.filter(el.id,el.value);
    return;
  }
  if(el.id==='period') {
    if(el.value==='custom'){el.value=period;editDates();}
    else {setPeriod(el.value);render();}
  }
  if(el.dataset.media==='unit')sales.mediaInput(el);
  if(el.id==='export-theme')exportCount();
});
document.addEventListener('input',event=>{
  if(event.target.dataset.media&&event.target.dataset.media!=='unit')sales.mediaInput(event.target);
  if(event.target.id==='offer-search')sales.search(event.target.value);
  if(event.target.id==='search') {query=event.target.value;pageIndex=0;$('#records').innerHTML=historyRows();}
});
modal.addEventListener('submit',async event=>{
  event.preventDefault();
  const form=event.target, values=Object.fromEntries(new FormData(form));
  try {
    if(form.dataset.form==='filters')filters=Object.fromEntries(Object.entries(values).filter(([,v])=>v));
    if(form.dataset.form==='dates') {
      if(values.start>values.end)throw Error('A data inicial deve vir antes da final.');
      if(page==='sales'){closeDialog();sales.custom(values.start,values.end);return;}
      [from,to,period]=[values.start,values.end,'custom'];
    }
    if(form.dataset.form==='offer') {
      const save=form.querySelector('[type=submit]');
      if(save.disabled)return;
      save.disabled=true;
      try {await sales.save(values);if(form.isConnected)closeDialog();}
      finally {save.disabled=false;}
      return;
    }
    if(form.dataset.form==='export') {
      const save=form.querySelector('[type=submit]');
      save.disabled=true;
      try {await download(values.theme);if(form.isConnected)closeDialog();}
      finally {save.disabled=false;}
      return;
    }
    closeDialog();pageIndex=0;render();
  } catch(err) {if(form.isConnected)$('#error').textContent=err.message;}
});
window.addEventListener('resize',svgPlot);
connect();
