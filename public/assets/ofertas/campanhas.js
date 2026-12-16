// As páginas de venda têm Pixel próprio. O portal institucional continua em shared.js.
(() => {
  'use strict';
  if (location.protocol === 'file:') {
    for (const link of document.querySelectorAll('a[href^="/"]')) {
      link.href = new URL(link.getAttribute('href'), 'https://odontolibrary.com').href;
    }
    return;
  }
  const produto = document.body.dataset.product;
  const moeda = document.body.dataset.currency || 'BRL';
  const pixelId = document.body.hasAttribute('data-sales')
    ? document.body.dataset.pixelId : '1390555636571453';
  const chaves = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id',
    'fbclid','gclid','ttclid','src','sck','xcod'];
  const parametros = new URLSearchParams(location.search);
  let campanha = {};
  try {
    const salvo = JSON.parse(sessionStorage.getItem('odonto.attribution'));
    if (salvo && typeof salvo === 'object') campanha = salvo;
  } catch {}
  for (const chave of chaves) {
    const valor = parametros.get(chave);
    if (valor) campanha[chave] = valor;
  }
  try { sessionStorage.setItem('odonto.attribution',JSON.stringify(campanha)); } catch {}
  const preLancamento = document.body.dataset.sales === 'preview';
  const checkoutAoCarregar = document.body.dataset.metaCheckout === 'load';
  if (preLancamento && !checkoutAoCarregar) return;

  const produtoMeta = {content_ids:[produto], content_type:'product', content_name:document.title};
  for (const link of document.querySelectorAll('[data-checkout]')) {
    const url = new URL(link.href);
    for (const chave of chaves) {
      if (campanha[chave] && !url.searchParams.has(chave)) url.searchParams.set(chave,campanha[chave]);
    }
    link.href = url.href;
    if (checkoutAoCarregar) continue;
    link.addEventListener('click', () => {
      window.fbq?.('track','InitiateCheckout',{...produtoMeta, currency:moeda,value:Number(link.dataset.checkout)});
    });
  }

  // Sem eventos de teste nas campanhas durante a revisão local ou em previews.
  if (location.hostname !== 'odontolibrary.com') return;
  function carregar(src, atributos = []) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    for (const atributo of atributos) script.setAttribute(atributo,'');
    document.head.append(script);
  }
  if (pixelId && !window.fbq) {
    const fila = function() {
      if (fila.callMethod) fila.callMethod.apply(fila,arguments);
      else fila.queue.push(arguments);
    };
    Object.assign(fila,{push:fila,loaded:true,version:'2.0',queue:[]});
    window.fbq = fila;
    if (!window._fbq) window._fbq = fila;
    carregar('https://connect.facebook.net/en_US/fbevents.js');
    fila('init',pixelId);
    fila('track','PageView');
    if (checkoutAoCarregar) fila('track','InitiateCheckout');
  }
  if (preLancamento) return;
  if (pixelId && !checkoutAoCarregar) window.fbq?.('track','ViewContent',produtoMeta);
  carregar('https://cdn.utmify.com.br/scripts/utms/latest.js',
    ['data-utmify-prevent-xcod-sck','data-utmify-prevent-subids']);
})();
