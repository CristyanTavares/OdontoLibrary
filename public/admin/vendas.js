'use strict';

window.createSalesView=function({D,call,esc,n,ico,button,section,empty,dateFmt,active,dialog,country}) {
  const provider={wiapy:'Wiapy',hotmart:'Hotmart'};
  const offerName=o=>o.product+' · '+o.plan+' · '+o.language.toUpperCase();
  const formats=new Map();
  function amount(value,currency) {
    if(!formats.has(currency))formats.set(currency,new Intl.NumberFormat('pt-BR',{style:'currency',currency}));
    const fmt=formats.get(currency);
    return esc(fmt.format(value/10**fmt.resolvedOptions().maximumFractionDigits));
  }
  const money=v=>amount(v,result.currency);
  const catalog=window.createCatalogView({esc,ico,button,section,dialog,empty,amount,provider,offerName});
  const defaults=()=>({platform:'all',currency:'auto',offer:'all',country:'all'});
  let filters=defaults(),inCatalog=false;
  const countLabel=(count,one,many=one+'s')=>n(count)+' '+(count===1?one:many);
  const labels={all:'Todos os pedidos',paid:'Aprovado',unpaid:'Pendente',credit_card_declined:'Recusado',
    refunded:'Reembolsado',chargedback:'Chargeback',canceled:'Cancelado',partial:'Estorno parcial',review:'Conferir'};
  const methods={pix:'Pix',boleto:'Boleto',credit_card:'Cartão'};
  const presets={'7':'Últimos 7 dias','30':'Últimos 30 dias','90':'Últimos 90 dias',all:'Todo o período',custom:'Personalizado'};
  const el=id=>document.getElementById(id);
  let version=0, loading=false, result=null, error=false, updated, index=0, status='all', period='all',start,end;
  function cancel() {
    inCatalog=false;filters=defaults();catalog.clear();
    version++;loading=false;result=null;error=false;updated=null;index=0;status='all';period='all';
  }
  function select(id,title,items,value) {
    return `<label class="select-btn">${ico(id==='sales-range'?'calendar':'filter',16)}
      <select id="${id}" aria-label="${title}">${Object.entries(items).map(([k,v])=>
        `<option value="${esc(k)}" ${value===k?'selected':''}>${esc(v)}</option>`).join('')}</select>${ico('down',14)}</label>`;
  }
  function header() {
    el('data-tools').innerHTML=button('source',ico('db',15)+'Fontes','mode '+(error?'error':''))+
      button('reload',ico('refresh',16)+(loading?'Consultando…':'Atualizar'),'btn',loading?'disabled':'')+
      button('logout','Sair','btn logout');
    el('headline').innerHTML=inCatalog?
      `<div><h1>Produtos e ofertas</h1><p>Identificadores dos checkouts e adicionais</p></div>
        <div class="actions">${button('sales-back',ico('left',14)+'Vendas')}${button('offer-add','Cadastrar oferta','btn primary',result?'':'disabled')}</div>`:
      `<div><h1>Vendas</h1><p>Wiapy · Brasil &nbsp; / &nbsp; Hotmart · Internacional</p></div>
        <div class="actions">${button('sales-catalog','Produtos e ofertas','btn blue')}${select('sales-range','Período das vendas',presets,period)}</div>`;
    el('pills').innerHTML=!inCatalog&&period==='custom'?button('sales-dates',
      esc(start.split('-').reverse().join('/')+' – '+end.split('-').reverse().join('/'))+' '+ico('calendar',13),'pill'):'';
  }
  function controls() {
    const offers=result.offers.filter(f=>filters.platform==='all'||filters.platform===f.platform);
    const byOffer=Object.fromEntries(offers.map(f=>[f.code,offerName(f)+(f.active?'':' · pausada')]));
    const byCountry=Object.fromEntries(result.countries.filter(c=>filters.platform==='all'||(filters.platform==='wiapy')===(c==='BR')).map(c=>[c,country(c)]));
    const currencies=Object.fromEntries(result.currencies.map(c=>[c.currency,c.currency]));
    if(filters.currency!=='auto')currencies[filters.currency]=filters.currency;
    const summary=result.currencies.length>1?`<div class="market-strip">${result.currencies.map(c=>
      `<div><strong>${esc(c.currency)} · ${amount(c.gross-c.deductions,c.currency)}</strong>
        <small>${countLabel(c.orders,'pedido')} · após devoluções</small></div>`).join('')}</div>`:'';
    const warning=result.alerts.length?`<div class="sales-warning">${ico('alert')}
      <span>Há ofertas sem identificação em checkouts cadastrados.</span>${button('sales-catalog','Conferir')}</div>`:'';
    return `<div class="actions sales-filters">
      ${select('sales-platform','Plataforma',{all:'Todas as plataformas',wiapy:'Wiapy · BR',hotmart:'Hotmart · Internacional'},filters.platform)}
      ${select('sales-country','País do checkout',{all:'Todos os países',...byCountry},filters.country)}
      ${select('sales-offer','Produto e plano',{all:'Todas as ofertas',...byOffer},filters.offer)}
      ${select('sales-currency','Moeda cobrada',{auto:'Automática · '+result.currency,...currencies},filters.currency)}
    </div>${warning}${summary}<p class="sales-scope">Valores em ${esc(result.currency)} · sem conversão cambial</p>`;
  }
  function card(icon,label,value,note,cls='') {
    return `<article class="metric ${cls}"><div class="metric-label"><span>${ico(icon,17)}</span>${label}</div>
      <div class="metric-count">${value}</div><small>${note}</small></article>`;
  }
  function saleRow(row) {
    const tone=row.review||row.status==='unpaid'?'pending':row.status==='paid'?'sent':'failed';
    const info=[row.paid_at?'Aprovação em '+dateFmt.format(new Date(row.paid_at)):'',
      row.reversed_at?'Reversão em '+dateFmt.format(new Date(row.reversed_at)):'',
      row.parent_payment?'Pedido principal '+row.parent_payment:''].filter(Boolean);
    return `<tr>
      <td class="sale-product"><strong>${esc(row.product)}</strong><small>${esc(row.plan)} · ${esc(row.language.toUpperCase())}</small><small>${dateFmt.format(new Date(row.activity))}</small><small class="sale-ref">${esc(row.reference)}</small></td>
      <td><span class="status ${tone}"><i></i>${labels[row.status]}</span>
        ${row.review?'<small class="sale-flag">Conferir na '+provider[row.platform]+'</small>':''}</td>
      <td>${provider[row.platform]} · ${esc(row.country)}<small>${methods[row.method]||'—'}</small></td>
      <td class="sale-source">${esc(row.source||'Sem origem')}<small>${esc(row.campaign||'')}</small></td>
      <td class="sale-total"><strong>${money(row.amount)}</strong>${row.extras.map(x=>`<small>${esc(x.name)} · ${money(x.cents)}</small>`).join('')}${info.map(s=>`<small>${esc(s)}</small>`).join('')}</td>
    </tr>`;
  }
  function render() {
    header();
    const area=el('content');
    if(loading){area.innerHTML='<p role="status">Consultando os pedidos no Supabase…</p>';return;}
    if(error){area.innerHTML=section('Vendas indisponíveis','<p role="alert">Não foi possível consultar os pedidos. Confira a conexão e a migração de vendas no Supabase.</p>',button('reload','Tentar de novo'));return;}
    if(inCatalog){area.innerHTML=catalog.render(result);return;}
    if(!result?.enabled){area.innerHTML=section('Integração pendente','<p>O recebimento de pedidos da Wiapy e da Hotmart está desativado neste ambiente. Confira a configuração do servidor.</p>');return;}
    const {totals:t,count,rows}=result, offset=index*12;
    const summary=`<div class="cards sales-cards">
      ${card('check','Aprovações',n(t.paid),countLabel(t.buyers,'comprador identificado','compradores identificados'))}
      ${card('trend','Valor aprovado',money(t.gross),'Ticket médio '+(t.paid?money(t.gross/t.paid):'—'))}
      ${card('down','Devoluções',money(t.deductions),countLabel(t.refunds,'reembolso')+' · '+countLabel(t.disputes,'chargeback'))}
      ${card('wallet','Após devoluções',money(t.gross-t.deductions),'Antes das taxas da plataforma','sales-balance')}
    </div>`;
    const warning=t.reviews?`<div class="sales-warning" role="status">${ico('alert')}
      <span>${countLabel(t.reviews,'pedido')} para conferir na plataforma de pagamento. Verifique estornos parciais, valores e datas. Devoluções pendentes de conferência ficam fora do cálculo.</span>
      ${button('sales-review','Conferir','btn')}</div>`:'';
    const table=rows.length?`<div class="table-wrap"><table aria-label="Pedidos por oferta">
      <thead><tr><th>Produto e pedido</th><th>Situação</th><th>Plataforma</th><th>Origem e campanha</th><th class="sale-total">Valor do pedido</th></tr></thead>
      <tbody>${rows.map(saleRow).join('')}</tbody></table></div>`:empty(t.orders?'Nenhum pedido com essa situação.':'Nenhum pedido registrado no período.');
    const footer=`<div class="pagination">${count?n(offset+1)+'–'+n(offset+rows.length)+' de '+n(count):''}
      ${button('sales-prev',ico('left',15),'btn','aria-label="Pedidos anteriores" '+(!index?'disabled':''))}
      ${button('sales-next',ico('right',15),'btn','aria-label="Próximos pedidos" '+(offset+rows.length>=count?'disabled':''))}</div>`;
    area.innerHTML=controls()+summary+warning+section('Pedidos',`<p class="sales-caption">${countLabel(t.orders,'pedido')} no período · ${countLabel(t.pending,'pendente')} · ${countLabel(t.declined,'recusado')}. O filtro de situação afeta apenas a tabela.</p>`+
      table+footer,select('sales-status','Situação do pedido',labels,status),'table-panel sales-table')+
      `<p class="footnote">Horário de Brasília · Consulta em ${dateFmt.format(updated)}. O total da Wiapy já inclui os adicionais. Na Hotmart, adicionais com transação própria aparecem separadamente. O filtro de adicional da Wiapy considera o valor integral dos pedidos que o incluem. A tabela mostra o último estado de cada pedido até o fim do período.</p>`;
  }
  async function load() {
    const id=++version;
    const today=D.day(Date.now());
    if(period!=='custom'){end=today;start=period==='all'?null:D.shift(today,1-Number(period));}
    loading=true;error=false;result=null;render();
    try {
      const next=inCatalog?await call('ofertas'):await call('vendas',{from:start,to:end,page:index,status,...filters});
      if(id!==version||!active())return;
      if(!active(next.expires))throw Error('session');
      if(next.enabled&&index>0&&index*12>=next.count){index=0;return load();}
      result=next;updated=new Date();
    }catch{if(id===version)error=true;}
    finally{if(id===version&&active()){loading=false;render();}}
  }
  function filter(field,value) {
    if(field==='sales-status')status=value;
    else if(field==='sales-range')period=value;
    else {
      const key=field.slice(6);
      if(key==='platform')filters=defaults();
      if(key!=='currency')filters.currency='auto';
      filters[key]=value;
    }
    index=0;return load();
  }
  async function save(values) {
    const current=version;
    const saved=await call('salvarOferta',{change:catalog.change(values)});
    if(current===version&&active(saved.expires)&&inCatalog){catalog.clear();await load();}
  }
  return {cancel,load,header,render,filter,save,fields:catalog.fields,
    showCatalog:yes=>{inCatalog=yes;return load();},
    edit:code=>catalog.edit(code,result.offers),
    search:text=>catalog.search(text,result.offers),
    dates:()=>[start||D.shift(end,-29),end],
    custom:(a,b)=>{start=a;end=b;return filter('sales-range','custom');},
    move:delta=>{index=Math.max(0,index+delta);return load();}};
};
