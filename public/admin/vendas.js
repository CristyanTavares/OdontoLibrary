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
  const catalog=window.createCatalogView({esc,ico,button,section,dialog,empty,amount,provider,offerName});
  const defaults=()=>({platform:'all',currency:'auto',offer:'all',country:'all'});
  let filters=defaults(),inCatalog=false,inCampaigns=false;
  const countLabel=(count,one,many=one+'s')=>n(count)+' '+(count===1?one:many);
  const labels={all:'Todos os pedidos',paid:'Aprovado',unpaid:'Pendente',credit_card_declined:'Recusado',
    refunded:'Reembolsado',chargedback:'Chargeback',canceled:'Cancelado',partial:'Estorno parcial',review:'Conferir',
    missing_buyer:'Aprovações sem e-mail'};
  const methods={pix:'Pix',boleto:'Boleto',credit_card:'Cartão'};
  const presets={'7':'Últimos 7 dias','30':'Últimos 30 dias','90':'Últimos 90 dias',all:'Todo o período',custom:'Personalizado'};
  const el=id=>document.getElementById(id);
  let version=0, loading=false, result=null, error=false, updated, index=0, status='all', period='all',start,end;
  function hasMedia(){
    return inCampaigns&&inputs.some(v=>v.spend||v.visits);
  }
  function canLeave(){
    return !hasMedia()||window.confirm('Ao sair, as visitas e o investimento digitados serão apagados. Já baixou o CSV e deseja continuar?');
  }
  function cancel() {
    mixed=null;
    inCampaigns=false;report=null;inputs=[];inCatalog=false;filters=defaults();catalog.clear();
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
    el('headline').innerHTML=inCampaigns?
      `<div><h1>Campanhas</h1><p>Origem, aprovações e investimento em mídia</p></div>
        <div class="actions">${button('campaign-back',ico('left',14)+'Voltar a vendas')}</div>`:inCatalog?
      `<div><h1>Produtos e ofertas</h1><p>Identificadores dos checkouts e adicionais</p></div>
        <div class="actions">${button('sales-back',ico('left',14)+'Vendas')}${button('offer-add','Cadastrar oferta','btn primary',result?'':'disabled')}</div>`:
      `<div><h1>Vendas</h1><p>Wiapy · Brasil &nbsp; / &nbsp; Hotmart · Internacional</p></div>
        <div class="actions">${button('campaign-open',ico('trend',16)+'Campanhas','btn primary',result?.enabled&&!loading?'':'disabled')}${button('sales-catalog','Produtos e ofertas','btn blue')}${select('sales-range','Período das vendas',presets,period)}</div>`;
    el('pills').innerHTML=!inCampaigns&&!inCatalog&&period==='custom'?button('sales-dates',
      esc(start.split('-').reverse().join('/')+' – '+end.split('-').reverse().join('/'))+' '+ico('calendar',13),'pill'):'';
  }
  function controls() {
    const offers=result.offers.filter(f=>filters.platform==='all'||filters.platform===f.platform);
    const byOffer=Object.fromEntries(offers.map(f=>[f.code,offerName(f)+(f.active?'':' · pausada')]));
    const byCountry=Object.fromEntries(result.countries.filter(c=>filters.platform==='all'||(filters.platform==='wiapy')===(c==='BR')).map(c=>[c,country(c)]));
    const warning=result.alerts.length?`<div class="sales-warning">${ico('alert')}
      <span>Há ofertas sem identificação em checkouts cadastrados.</span>${button('sales-catalog','Conferir')}</div>`:'';
    return `<div class="actions sales-filters">
      ${select('sales-platform','Plataforma',{all:'Todas as plataformas',wiapy:'Wiapy · BR',hotmart:'Hotmart · Internacional'},filters.platform)}
      ${select('sales-country','País do checkout',{all:'Todos os países',...byCountry},filters.country)}
      ${select('sales-offer','Produto e plano',{all:'Todas as ofertas',...byOffer},filters.offer)}
    </div>${warning}<p class="sales-scope">${countLabel(result.totals.orders,'pedido')} · ${filters.currency==='USD'?'Valores em USD':filters.platform==='hotmart'?'Hotmart em USD':filters.platform==='wiapy'?'Wiapy em BRL':'Wiapy em BRL · Hotmart em USD'}</p>`;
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
        ${row.missing_email===true?'<small class="sale-flag">Sem e-mail do comprador</small>':''}
        ${row.review?'<small class="sale-flag">Conferir na '+provider[row.platform]+'</small>':''}</td>
      <td>${provider[row.platform]} · ${esc(row.country)}<small>${methods[row.method]||'—'}</small></td>
      <td class="sale-source">${esc(row.source||'Sem origem')}<small>${esc(row.campaign||'')}</small></td>
      <td class="sale-total"><strong>${row.platform==='wiapy'?amount(row.amount,row.currency):row.producer_usd!=null?amount(row.producer_usd,'USD'):row.paid_at?'A conferir':'—'}</strong>${row.platform==='hotmart'?`<small>Checkout · ${amount(row.amount,row.currency)}</small>`:''}${row.extras.map(x=>`<small>${esc(x.name)} · ${amount(x.cents,row.currency)}</small>`).join('')}${info.map(s=>`<small>${esc(s)}</small>`).join('')}</td>
    </tr>`;
  }
  let report=null,inputs=[];
  const campaigns=window.OdontoCampaigns;
  const dec=(v,suffix='')=>v==null?'—':v.toLocaleString('pt-BR',{maximumFractionDigits:2})+suffix;
  function ratios(r,i){
    const m=campaigns.metrics(r,inputs[i]);
    if(m.invalid)return '<span role="alert">Confira os valores e as casas decimais da moeda.</span>';
    const cpa=m.cpa==null?'—':new Intl.NumberFormat('pt-BR',{style:'currency',currency:m.unit}).format(m.cpa);
    return `<span>Aprovações / visitas <b>${m.conversion==null?'—':dec(m.conversion*100,'%')}</b></span>
      <span>Custo por aprovação <b>${cpa}</b></span>
      <span>ROAS bruto <b>${m.unit!==r.currency?'Moedas distintas':dec(m.roas,'×')}</b></span>`;
  }
  function campaignCard(r,i){
    const v=inputs[i],val=x=>amount(x,r.currency);
    return `<article class="panel camp-row">
      <div class="camp-top"><div><span class="camp-label">${namesForReport(r)}</span>
      <h2>${esc(r.campaign||'Sem campanha informada')}</h2></div>
      <div class="camp-net"><small>Após devoluções · ${esc(r.currency)}</small><strong>${val(r.gross-r.deductions)}</strong></div></div>
      <div class="camp-metrics">
        <div><small>Pedidos</small><strong>${n(r.orders)}</strong></div>
        <div><small>Aprovações</small><strong>${n(r.paid)}</strong></div>
        <div><small>Receita bruta</small><strong>${val(r.gross)}</strong></div>
        <div><small>Devoluções</small><strong>${val(r.deductions)}</strong></div>
      </div>
      <p class="camp-note">${countLabel(r.refunds,'reembolso')} · ${countLabel(r.disputes,'chargeback')} · ${countLabel(r.reviews,'pedido')} para conferir</p>
      <div class="camp-fields" role="group" aria-label="Dados de mídia da campanha ${i+1}">
        <label>Visitas<input type="text" inputmode="numeric" maxlength="12" autocomplete="off" data-media="visits" data-index="${i}" placeholder="Ex. 250" value="${esc(v.visits)}"></label>
        <label>Investimento<input type="text" inputmode="decimal" maxlength="16" autocomplete="off" data-media="spend" data-index="${i}" placeholder="Ex. 50,00" value="${esc(v.spend)}"></label>
        <label>Moeda do gasto<select data-media="unit" data-index="${i}">${[...new Set([r.currency,'BRL','USD','EUR'])].map(c=>`<option ${c===v.unit?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
      </div>
      <div id="camp-result-${i}" class="camp-ratios" aria-live="polite">${ratios(r,i)}</div>
    </article>`;
  }
  function namesForReport(r){return provider[r.platform]+' · '+esc(r.source||'Sem origem informada')+' · '+esc(r.currency);}
  function reportHtml(){
    const q=report.scope;
    const fmt=d=>d.split('-').reverse().join('/');
    const filterNames=[q.from?fmt(q.from)+' a '+fmt(q.to):'Até '+fmt(q.to),provider[q.platform]||'Todas as plataformas',
      q.country==='all'?'Todos os países':country(q.country),q.currency==='auto'?'Todas as moedas':q.currency,
      q.offer==='all'?'Todas as ofertas':report.offerName];
    const cards=`<div class="cards sales-cards">
      ${card('wallet','Pedidos',n(report.orders),'Todas as situações')}
      ${card('check','Aprovações',n(report.paid),countLabel(report.attributed,'com campanha','com campanha'))}
      ${card('book','Bucomaxilo ES',report.esCount===null?'—':n(report.esCount),report.esCount===null?'Vínculos a conferir':'Aprovações do Vol. 1')}
      ${card('target','Sem campanha',n(report.paid-report.attributed),'Origem a conferir','sales-balance')}
    </div>`;
    const audit=section('Bucomaxilo ES · Volume 1',`<div class="camp-audit">${report.audit.items.map(o=>
      `<div><span>${o.label} · ${o.code}</span><strong class="${o.state==='Ativa'?'camp-ok':'camp-check'}">${o.state}</strong></div>`).join('')}</div>
      <p class="camp-note">${report.audit.valid?'As três ofertas estão ativas no catálogo interno, em espanhol e USD, com o mesmo ucode.':'Confira os códigos, o ucode, o idioma e a moeda em Produtos e ofertas.'} Esta conferência usa o catálogo interno completo. Os indicadores acima seguem os filtros selecionados.</p>`);
    const linked=report.unlinked===null?'<p class="camp-note">O relatório recebido não informa o vínculo de comprador por pedido. Confira as aprovações sem e-mail na consulta de conciliação.</p>':
      report.unlinked.length?`<details class="panel"><summary>Aprovações sem e-mail · ${n(report.unlinked.length)}</summary>
        ${report.unlinked.map(o=>`<p class="camp-note">${provider[o.platform]} · ${esc(o.product)} · ${esc(o.plan)} · ${dateFmt.format(new Date(o.paid_at))} · ${esc(o.reference)}</p>`).join('')}</details>`:
        '<p class="camp-note">Aprovações sem e-mail · 0</p>';
    return `<p class="sales-scope">${esc(filterNames.join(' · '))}</p>`+cards+audit+linked+
      `<div class="camp-top"><h2>Resultados por campanha</h2>${button('campaign-export',ico('download',15)+'Baixar CSV','btn blue',report.rows.length?'':'disabled')}</div>
      <p class="camp-note">Informe visitas e investimento do mesmo período e recorte de cada linha. Os campos são manuais e temporários. Baixe o CSV antes de sair ou atualizar. Cada pedido aprovado conta uma vez, inclusive adicionais com transação própria.</p>
      <p id="camp-error" role="alert" hidden></p>`+
      (report.rows.map(campaignCard).join('')||empty('Nenhum pedido neste recorte.'))+
      `<p class="footnote">Brasília · ${dateFmt.format(updated)}. A campanha informada pelo checkout não comprova atribuição de mídia. O ROAS usa a receita bruta e exige investimento positivo na mesma moeda. Os saldos excluem estornos em revisão e não descontam taxas ou mídia.</p>`;
  }
  function updateDates(){
    if(period==='custom')return;
    end=D.day(Date.now());
    start=period==='all'?null:D.shift(end,1-Number(period));
  }
  async function loadCampaigns(){
    if(!active()||inCatalog)return;
    const id=++version;
    updateDates();
    const scope={from:start,to:end,...filters};
    const currentOffer=result?.offers.find(o=>o.code===filters.offer);
    const name=currentOffer?offerName(currentOffer):report?.offerName||scope.offer;
    loading=true;error=false;inCampaigns=true;report=null;inputs=[];mixed=null;render();
    try{
      const data=await campaigns.collect(async params=>{
        if(id!==version||!active())throw Error('stale');
        const res=await call('vendas',params);
        if(id!==version||!active(res.expires))throw Error('stale');
        return res;
      },scope,D.day);
      if(id!==version||!active())return;
      report={...data,offerName:name};
      inputs=report.rows.map(r=>({unit:r.currency,visits:'',spend:''}));
      updated=new Date();
    }catch(e){if(id===version)error=e.message==='changed'?'changed':true;}
    finally{if(id===version&&active()){loading=false;render();}}
  }
  function mediaInput(target){
    if(!report||!active()||!target.dataset.media)return;
    const i=Number(target.dataset.index),key=target.dataset.media;
    if(!Number.isInteger(i)||!inputs[i]||!['visits','spend','unit'].includes(key))return;
    if(key==='unit'&&![report.rows[i].currency,'BRL','USD','EUR'].includes(target.value))return;
    inputs[i][key]=target.value;
    el('camp-result-'+i).innerHTML=ratios(report.rows[i],i);
    el('camp-error').hidden=true;
  }
  function campaignExport(){
    if(!report||!active())return;
    try{
      const blob=new Blob([campaigns.csv(report,inputs)],{type:'text/csv;charset=utf-8'});
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download='campanhas-'+(report.scope.from||'inicio')+'-'+report.scope.to+'.csv';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    }catch{el('camp-error').hidden=false;el('camp-error').textContent='Confira as entradas de mídia e tente baixar novamente.';}
  }
  function backFromReport(){
    if(!canLeave())return;
    inCampaigns=false;report=null;inputs=[];return load();
  }

  function render() {
    header();
    const area=el('content');
    if(loading){area.innerHTML='<p role="status">Consultando os pedidos no Supabase…</p>';return;}
    if(error==='changed'){
      area.innerHTML=section('Os pedidos mudaram durante a consulta','<p role="alert">Atualize para conferir as vendas desde o início. O resultado incompleto foi descartado.</p>',button('reload','Atualizar agora'));return;
    }
    if(error){area.innerHTML=section('Vendas indisponíveis','<p role="alert">Não foi possível carregar todos os pedidos. Atualize a lista para consultar os dados novamente.</p>',button('reload','Tentar de novo'));return;}
    if(inCampaigns){area.innerHTML=reportHtml();return;}
    if(inCatalog){area.innerHTML=catalog.render(result);return;}
    if(!result?.enabled){area.innerHTML=section('Integração pendente','<p>O recebimento de pedidos da Wiapy e da Hotmart está desativado neste ambiente. Confira a configuração do servidor.</p>');return;}
    const {totals:t,count,rows}=result, offset=index*12;
    const all=result.markets||[result];
    const domestic=all.filter(m=>m.currency==='BRL');
    const international=all.filter(m=>m.currency!=='BRL');
    const summary=domestic.map(({currency,totals:t})=>{
      const money=value=>amount(value,currency);
      const heading=result.markets?`<h2 class="sales-scope">Wiapy · BRL · ${countLabel(t.orders,"pedido")}</h2>`:"";
      return heading+`<div class="cards sales-cards">
        ${card('check','Aprovações',n(t.paid),countLabel(t.buyers,'comprador identificado','compradores identificados'))}
        ${card('trend','Valor aprovado',money(t.gross),'Ticket médio '+(t.paid?money(t.gross/t.paid):'—'))}
        ${card('down','Devoluções',money(t.deductions),countLabel(t.refunds,'reembolso')+' · '+countLabel(t.disputes,'chargeback'))}
        ${card('wallet','Após devoluções',money(t.gross-t.deductions),'Antes das taxas da plataforma','sales-balance')}
      </div>`;
    }).join('');
    const usdSummary=(()=>{
      if(!international.length)return '';
      const sum=f=>international.reduce((n,m)=>n+f(m.totals),0);
      const orders=sum(x=>x.orders),paid=sum(x=>x.paid);
      const missing=sum(x=>x.missing_commissions??x.paid);
      const unknown=sum(x=>x.missing_reversals??(x.refunds+x.disputes));
      const gross=sum(x=>x.commissions??0),reversed=sum(x=>x.reversed_commissions??0);
      const usd=n=>amount(n,'USD');
      return `<h2 class="sales-scope">Hotmart · USD · ${countLabel(orders,'pedido')}</h2>
        <div class="cards sales-cards">
        ${card('check','Aprovações',n(paid),countLabel(paid-missing,'comissão identificada','comissões identificadas'))}
        ${card('trend','Comissões informadas',paid&&missing===paid?'—':usd(gross),missing?countLabel(missing,'aprovação','aprovações')+' a conferir':'Comissão do produtor')}
        ${card('down','Comissões revertidas',unknown?'—':usd(reversed),unknown?countLabel(unknown,'estorno')+' a conferir':'Devoluções e chargebacks')}
        ${card('wallet','Após devoluções',unknown||missing?'—':usd(gross-reversed),unknown||missing?'Total incompleto · conferir extrato':'Antes de eventuais ajustes da carteira','sales-balance')}
        </div>`;
    })();
    const warning=t.reviews?`<div class="sales-warning" role="status">${ico('alert')}
      <span>${countLabel(t.reviews,'pedido')} para conferir na plataforma de pagamento. Verifique estornos parciais, valores e datas. Devoluções pendentes de conferência ficam fora do cálculo.</span>
      ${button('sales-review','Conferir','btn')}</div>`:'';
    const table=rows.length?`<div class="table-wrap"><table aria-label="Pedidos por oferta">
      <thead><tr><th>Produto e pedido</th><th>Situação</th><th>Plataforma</th><th>Origem e campanha</th><th class="sale-total">Venda ou comissão</th></tr></thead>
      <tbody>${rows.map(saleRow).join('')}</tbody></table></div>`:empty(t.orders?'Nenhum pedido com essa situação.':'Nenhum pedido registrado no período.');
    const footer=`<div class="pagination">${count?n(offset+1)+'–'+n(offset+rows.length)+' de '+n(count):''}
      ${button('sales-prev',ico('left',15),'btn','aria-label="Pedidos anteriores" '+(!index?'disabled':''))}
      ${button('sales-next',ico('right',15),'btn','aria-label="Próximos pedidos" '+(offset+rows.length>=count?'disabled':''))}</div>`;
    const unlinked=t.missing_buyers>0?`<p class="sales-caption">${countLabel(t.missing_buyers,'aprovação','aprovações')} sem e-mail do comprador. Use o filtro de situação para conferir.</p>`:'';
    area.innerHTML=controls()+summary+usdSummary+warning+unlinked+section('Pedidos',`<p class="sales-caption">${countLabel(t.orders,'pedido')} no período · ${countLabel(t.pending,'pendente')} · ${countLabel(t.declined,'recusado')}. O filtro de situação afeta apenas a tabela.</p>`+
      table+footer,select('sales-status','Situação do pedido',labels,status),'table-panel sales-table')+
      `<p class="footnote">Horário de Brasília · Consulta em ${dateFmt.format(updated)}. O total da Wiapy já inclui os adicionais. Na Hotmart, adicionais com transação própria aparecem separadamente. O filtro de adicional da Wiapy considera o valor integral dos pedidos que o incluem. A tabela mostra o último estado de cada pedido até o fim do período.</p>`;
  }
  // A API pagina uma moeda por vez. "auto" descobre as moedas do recorte.
  // Mesclar antes de paginar evita lacunas quando uma moeda domina a página.
  let mixed=null;
  // A API usa offset. Uma devolução pode mudar a posição de um pedido sem mudar a contagem.
  function addPage(state,stream,response){
    const {rows,count,totals,currency}=response;
    const expected=Math.min(12,stream.count-stream.rows.length);
    if(!response.enabled||currency!==stream.currency||count!==stream.count||rows.length!==expected||
       JSON.stringify(response.currencies)!==state.marketsKey||
       Object.keys(stream.totals).some(k=>stream.totals[k]!==totals[k]))throw Error('changed');
    for(const row of rows){
      const key=JSON.stringify([row.platform,row.reference]);
      if(row.currency!==currency||state.seen.has(key)||stream.rows.at(-1)?.activity<row.activity)throw Error('changed');
      state.seen.add(key);
      stream.rows.push(row);
    }
  }
  async function orders(query,id,navigating) {
    const {page,...scope}=query;
    const key=JSON.stringify(scope);
    const read=async(currency,page)=>{
      if(id!==version||!active())throw Error('stale');
      const report=await call('vendas',{...scope,currency,page});
      if(id!==version||!active(report.expires))throw Error('stale');
      return report;
    };
    if(!navigating||mixed?.key!==key)mixed=null;
    if(!mixed) {
      const first=await read(scope.currency,page);
      if(!first.enabled||scope.currency!=='auto'||first.currencies.length<2)return first;
      const state={seen:new Set(),marketsKey:JSON.stringify(first.currencies),queriedAt:new Date()};
      const streams=await Promise.all(first.currencies.map(async market=>{
        const {currency}=market;
        const report=currency===first.currency&&page===0?first:await read(currency,0);
        if(['orders','gross','deductions'].some(k=>market[k]!==report.totals[k]))throw Error('changed');
        const stream={currency,totals:report.totals,count:report.count,rows:[],pos:0};
        addPage(state,stream,report);
        return stream;
      }));
      if(id!==version)throw Error('stale');
      // Valores e compradores distintos continuam separados por moeda.
      const totals={};
      for(const field of Object.keys(first.totals)) {
        if(!['gross','deductions','buyers'].includes(field))
          totals[field]=streams.reduce((sum,s)=>sum+s.totals[field],0);
      }
      const markets=streams.map(({currency,totals})=>({currency,totals}));
      const count=streams.reduce((sum,s)=>sum+s.count,0);
      mixed={key,streams,state,merged:[],base:{...first,markets,totals,count}};
    }
    const {streams,merged,base,state}=mixed;
    const offset=page*12,end=Math.min(offset+12,base.count);
    while(merged.length<end) {
      let best=null;
      for(const s of streams) {
        if(s.pos===s.count)continue;
        if(s.pos===s.rows.length) {
          const more=await read(s.currency,s.pos/12);
          addPage(state,s,more);
        }
        const next=s.rows[s.pos];
        if(!next)throw Error('changed');
        // Empates entre fluxos mantêm a ordem das moedas e a ordem interna da API.
        if(!best||next.activity>best.rows[best.pos].activity)best=s;
      }
      merged.push(best.rows[best.pos++]);
    }
    return {...base,rows:merged.slice(offset,end)};
  }
  async function load(navigating=false) {
    if(inCampaigns){
      if(!navigating&&hasMedia()&&!window.confirm('Atualizar limpa as entradas de mídia desta consulta. Já baixou o CSV e deseja continuar?'))return;
      return loadCampaigns();
    }
    if(!navigating)mixed=null;
    const id=++version;
    updateDates();
    loading=true;error=false;result=null;render();
    try {
      const next=inCatalog?await call('ofertas'):await orders({from:start,to:end,page:index,status,...filters},id,navigating);
      if(id!==version||!active())return;
      if(!active(next.expires))throw Error('session');
      if(next.enabled&&index>0&&index*12>=next.count){index=0;return load();}
      result=next;updated=next.markets?mixed.state.queriedAt:new Date();
    }catch(e){
      if(id===version){
        mixed=null;error=e.message==='changed'?'changed':true;
        if(error==='changed')index=0;
      }
    }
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
  return {cancel,canLeave,hasMedia,load,header,render,filter,save,loadCampaigns,backFromReport,campaignExport,mediaInput,fields:catalog.fields,
    showCatalog:yes=>{inCatalog=yes;return load();},
    edit:code=>catalog.edit(code,result.offers),
    search:text=>catalog.search(text,result.offers),
    dates:()=>[start||D.shift(end,-29),end],
    custom:(a,b)=>{start=a;end=b;return filter('sales-range','custom');},
    move:delta=>{index=Math.max(0,index+delta);return load(true);}};
};
