'use strict';

window.createCatalogView=function({esc,ico,button,section,dialog,empty,amount,provider,offerName}) {
  const kinds={main:'Principal',upgrade:'Upgrade',upsell:'Upsell',downsell:'Downsell',bump:'Order bump'};
  const el=id=>document.getElementById(id);
  const searchKey=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  let query='';
  function listing(offers) {
    const list=offers.filter(f=>searchKey([offerName(f),provider[f.platform],f.checkout_id,f.variant,kinds[f.kind],f.currency].join(' ')).includes(searchKey(query)));
    if(!list.length)return empty('Nenhuma oferta encontrada.');
    return list.map(f=>{
      const br=f.platform==='wiapy';
      const detail=br?(f.kind==='bump'?'Adicional '+f.variant:amount(+f.variant,'BRL')):'Oferta '+f.variant;
      return `<article class="offer-item">
        <div><strong>${esc(f.product)}</strong><small>${esc(f.plan)} · ${kinds[f.kind]}</small></div>
        <div>${provider[f.platform]} · ${esc(f.language.toUpperCase())} · ${esc(f.currency)}
          <small>${esc(detail)}</small><code>${br?'Checkout':'Ucode'} ${esc(f.checkout_id)}</code></div>
        <div class="actions"><span class="status ${f.active?'sent':'pending'}"><i></i>${f.active?'Ativa':'Pausada'}</span>
          ${button('offer-toggle',f.active?'Pausar':'Reativar','btn',`data-key="${esc(f.code)}" aria-label="${f.active?'Pausar':'Reativar'} ${esc(offerName(f))}"`)}</div>
      </article>`;
    }).join('');
  }
  function render({offers,alerts,platforms}) {
    const lines=Object.keys(provider).map(p=>{
      const total=offers.filter(o=>o.platform===p&&o.active).length;
      return `<div><strong>${provider[p]} · ${p==='wiapy'?'Brasil':'Internacional'}</strong>
        <small>${total} cadastros ativos · ${platforms[p]?'Token configurado':'Falta configurar o token'}</small></div>`;
    }).join('');
    const notices=alerts.length?section('Ofertas para conferir',alerts.map(a=>
      `<p class="offer-alert">${provider[a.platform]} · ${esc(a.checkout_id)} · ${a.variant==='missing'?'Identificador ausente':a.platform!=='wiapy'?esc(a.variant):a.variant.length===24?'Adicional '+esc(a.variant):amount(+a.variant,'BRL')}</p>`).join('')+
      '<p>Confira os dados no checkout e cadastre as ofertas identificadas. Reenvie os eventos das ofertas principais. Os adicionais da Wiapy serão identificados após o cadastro.</p>'):'';
    return `<div class="market-strip">${lines}</div>`+notices+
      section('Catálogo · '+offers.length,`<div id="offer-list">${listing(offers)}</div>`,
        `<label class="search">${ico('search',16)}<input id="offer-search" type="search" aria-label="Pesquisar oferta" placeholder="Produto, plano ou código" value="${esc(query)}"></label>`,'offer-list')+
      '<p class="footnote">O cadastro controla a leitura de vendas futuras. Os links e preços continuam na plataforma de pagamento. Confirme a entrega com um evento de teste em cada plataforma.</p>';
  }
  function edit(code,offers) {
    if(code) {
      const f=offers.find(o=>o.code===code);
      if(!f)return;
      const action=f.active?'Pausar':'Reativar';
      const detail=f.kind==='bump'&&f.platform==='wiapy'?'O total do pedido continuará incluindo esse adicional. A pausa oculta o detalhamento nas próximas vendas.':
        'A pausa interrompe a entrada de novos pedidos. Os pedidos anteriores continuam recebendo atualizações e estornos.';
      return dialog(action+' oferta',`<p>${esc(offerName(f))} · ${provider[f.platform]}</p>
        <p>${f.active?detail:'Novas vendas dessa oferta voltarão a entrar no painel.'} O checkout continua funcionando.</p>
        <input type="hidden" name="code" value="${esc(f.code)}"><input type="hidden" name="active" value="${!f.active}">`,'offer',action);
    }
    dialog('Cadastrar oferta',`<p>Use os identificadores da OdontoLibrary informados no webhook. A oferta precisa existir na plataforma de pagamento.</p>
      <div class="fields">
        <label>Mercado<select id="offer-platform" name="platform"><option value="wiapy">Wiapy · Brasil</option><option value="hotmart">Hotmart · Internacional</option></select></label>
        <label>Tipo<select id="offer-kind" name="kind">${Object.entries(kinds).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
        <label>Produto<input type="text" name="product" maxlength="90" required></label>
        <label>Plano ou adicional<input type="text" name="plan" maxlength="90" required></label>
        <label class="offer-wide"><span id="offer-id-label"></span><input type="text" name="checkout_id" maxlength="96" required></label>
        <label class="offer-wide"><span id="offer-variant-label"></span><input type="text" name="variant" maxlength="96" required></label>
        <label>Idioma<input type="text" name="language" minlength="2" maxlength="2" placeholder="en" required></label>
        <label>Moeda da oferta<input type="text" name="currency" minlength="3" maxlength="3" placeholder="USD" required></label>
      </div>`,'offer','Cadastrar');
    fields(true);
  }
  function fields(reset) {
    const form=el('form').elements;
    const br=form.platform.value==='wiapy',bump=form.kind.value==='bump';
    el('offer-id-label').textContent=br?'ID do checkout · checkout.id':'Ucode do produto · product.ucode';
    el('offer-variant-label').textContent=br?(bump?'ID do adicional · checkout.orderbump[].id':'Preço-base em reais · sem adicionais ou descontos'):'Código da oferta · purchase.offer.code';
    const mode=br&&!bump?'decimal':'text';
    if(reset||form.variant.inputMode!==mode)form.variant.value='';
    form.variant.inputMode=mode;
    form.variant.placeholder=mode==='decimal'?'47,90':'';
    if(reset) {
      form.checkout_id.value='';
      form.language.readOnly=form.currency.readOnly=br;
      form.language.value=br?'pt':'';
      form.currency.value=br?'BRL':'';
    }
  }
  function change(v) {
    if(v.code)return {action:'toggle',code:v.code,active:v.active==='true'};
    let variant=v.variant.trim();
    if(v.platform==='wiapy'&&v.kind!=='bump') {
      if(!/^\d{1,8}([.,]\d{1,2})?$/.test(variant))throw Error('Informe o preço em reais, como 47,90.');
      const [units,fraction='']=variant.split(/[.,]/);
      variant=String(Number(units+fraction.padEnd(2,'0')));
    }
    return {...v,action:'create',variant,checkout_id:v.checkout_id.trim(),language:v.language.trim().toLowerCase(),currency:v.currency.trim().toUpperCase()};
  }
  return {render,edit,fields,change,clear:()=>{query='';},
    search:(text,offers)=>{query=text;el('offer-list').innerHTML=listing(offers);}};
};
