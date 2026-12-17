'use strict';
// Relatório administrativo. O navegador não recebe dados de contato nem guarda as entradas após sair.
(function(root){
  const names={wiapy:'Wiapy',hotmart:'Hotmart'};
  const codes={voyd1nmu:'Básico',crhwhuol:'Upgrade',dgz9cdaz:'Completo'};
  const periods=(stamp,from,to,day)=>stamp&&(!from||day(stamp)>=from)&&day(stamp)<=to;
  const matches=(row,offers)=>offers.some(o=>o.platform==='hotmart'&&o.language==='es'&&
    o.code===row.offer&&row.platform==='hotmart'&&Object.hasOwn(codes,o.variant));
  function audit(offers){
    const linked=offers.filter(o=>o.platform==='hotmart'&&Object.hasOwn(codes,o.variant));
    const same=new Set(linked.map(o=>o.checkout_id)).size===1&&!!linked[0]?.checkout_id;
    const items=Object.entries(codes).map(([code,label])=>{
      const list=linked.filter(o=>o.variant===code),o=list[0];
      const state=!o?'Ausente':list.length>1||!same?'Conflito':o.language!=='es'||o.currency!=='USD'?'Revisar idioma ou moeda':!o.active?'Pausada':'Ativa';
      return {code,label,state};
    });
    return {items,valid:items.every(i=>i.state==='Ativa')};
  }
  const counter=()=>({orders:0,paid:0,gross:0,deductions:0,refunds:0,disputes:0,reviews:0});
  // Os movimentos de aprovação e estorno têm datas distintas no relatório.
  function summarize(reports,{from,to},day){
    const seen=new Set(),groups=new Map(),offers=reports[0].offers;
    const unlinked=[];
    let esCount=0,attributed=0,coverage=true;
    for(const report of reports){
      const sum=counter();
      for(const row of report.rows){
        const key=JSON.stringify([row.platform,row.reference]);
        if(seen.has(key)||row.currency!==report.currency)throw Error('changed');
        seen.add(key);
        const source=row.source||'',campaign=row.campaign||'';
        const id=JSON.stringify([row.platform,row.currency,source,campaign]);
        if(!groups.has(id))groups.set(id,{...counter(),platform:row.platform,currency:row.currency,source,campaign});
        const approved=periods(row.paid_at,from,to,day);
        const reversed=!row.review&&periods(row.reversed_at,from,to,day);
        if(approved){
          if(matches(row,offers))esCount++;
          if(campaign)attributed++;
          if(typeof row.missing_email!=='boolean')coverage=false;
          else if(row.missing_email)unlinked.push({platform:row.platform,product:row.product,plan:row.plan,reference:row.reference,paid_at:row.paid_at});
        }
        for(const s of [sum,groups.get(id)]){
          s.orders++;
          if(approved){s.paid++;s.gross+=row.amount;}
          if(reversed){
            s.deductions+=row.amount;
            if(row.status==='refunded')s.refunds++;
            if(row.status==='chargedback')s.disputes++;
          }
          if(row.review)s.reviews++;
        }
      }
      if(report.count!==report.rows.length||Object.keys(sum).some(k=>sum[k]!==report.totals[k]))throw Error('changed');
    }
    const rows=[...groups.values()].sort((a,b)=>a.currency.localeCompare(b.currency)||b.gross-a.gross||a.campaign.localeCompare(b.campaign));
    const catalog=audit(offers);
    // Ofertas pausadas continuam válidas no histórico. Vínculos ambíguos não atestam o produto.
    if(catalog.items.some(o=>!['Ativa','Pausada'].includes(o.state)))esCount=null;
    return {rows,audit:catalog,esCount,attributed,unlinked:coverage?unlinked:null,orders:seen.size,paid:rows.reduce((n,r)=>n+r.paid,0)};
  }
  async function collect(read,scope,day){
    const get=(currency,page)=>read({...scope,status:'all',currency,page});
    const first=await get(scope.currency,0);
    if(!first.enabled)throw Error('offline');
    const currencies=scope.currency==='auto'&&first.currencies.length?first.currencies.map(c=>c.currency):[first.currency];
    const reports=[];
    const marketsKey=JSON.stringify(first.currencies);
    const consistent=res=>scope.currency!=='auto'||JSON.stringify(res.currencies)===marketsKey;
    for(const currency of currencies){
      const head=currency===first.currency?first:await get(currency,0);
      const market=first.currencies.find(m=>m.currency===currency);
      if(!head.enabled||!consistent(head)||head.currency!==currency||head.count!==head.totals.orders||
        (market&&['orders','gross','deductions'].some(k=>market[k]!==head.totals[k])))throw Error('changed');
      const rows=[...head.rows];
      for(let page=1;page*12<head.count;page++){
        const res=await get(currency,page);
        if(!res.enabled||!consistent(res)||res.count!==head.count||res.currency!==currency||!res.rows.length||
          Object.keys(head.totals).some(k=>head.totals[k]!==res.totals[k]))throw Error('changed');
        rows.push(...res.rows);
      }
      reports.push({...head,rows});
    }
    return {...summarize(reports,scope,day),scope};
  }
  function metrics(r,v={}){
    const spend=String(v.spend??'').trim().replace(',','.'),visits=String(v.visits??'').trim();
    const unit=v.unit||r.currency;
    const precision=new Intl.NumberFormat('pt-BR',{style:'currency',currency:unit}).resolvedOptions().maximumFractionDigits;
    const cost=/^\d{1,11}(\.\d+)?$/.test(spend)&&(spend.split('.')[1]||'').length<=precision?Number(spend):null;
    const traffic=/^\d{1,12}$/.test(visits)?Number(visits):null;
    const amount=r.gross/10**new Intl.NumberFormat('pt-BR',{style:'currency',currency:r.currency}).resolvedOptions().maximumFractionDigits;
    return {traffic,cost,unit,invalid:!!((spend&&cost===null)||(visits&&traffic===null)),
      conversion:traffic?r.paid/traffic:null,roas:unit===r.currency&&cost>0?amount/cost:null,
      cpa:r.paid&&cost!==null?cost/r.paid:null};
  }
  const csvText=s=>'"'+(/^[\s\uFEFF]*[=+@-]/.test(String(s))?"'":"")+String(s).replace(/[\r\n\t]/g,' ').replaceAll('"','""')+'"';
  const number=(n,scale=2)=>n==null?'':n.toFixed(scale).replace('.',',');
  function csv(report,values){
    const {from,to,offer,country}=report.scope;
    const lines=['Início;Fim;Filtro de oferta;Filtro de país;Plataforma;Origem;Campanha;Moeda;Pedidos;Aprovações;Bruto;Reembolsos;Chargebacks;Devoluções;Após devoluções;Conferir;Visitas;Moeda do gasto;Investimento;Aprovações por visita (%);CPA;ROAS bruto'];
    report.rows.forEach((r,i)=>{
      const m=metrics(r,values[i]);
      if(m.invalid)throw Error('input');
      const digits=c=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:c}).resolvedOptions().maximumFractionDigits;
      const money=n=>number(n/10**digits(r.currency),digits(r.currency));
      const fields=[from||'Todo o período',to,offer,country,names[r.platform],r.source,r.campaign,r.currency].map(csvText);
      lines.push([...fields,r.orders,r.paid,money(r.gross),r.refunds,r.disputes,money(r.deductions),money(r.gross-r.deductions),
        r.reviews,m.traffic??'',csvText(m.unit),number(m.cost,digits(m.unit)),number(m.conversion==null?null:m.conversion*100),number(m.cpa,digits(m.unit)),number(m.roas)].join(';'));
    });
    return '\uFEFF'+lines.join('\r\n');
  }
  root.OdontoCampaigns={collect,summarize,audit,metrics,csv};
})(typeof window==='undefined'?module.exports:window);
