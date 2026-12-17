// Atribución común para las páginas de CTBMF ES (Volumen 2, Volumen 3 y Gracias).
(() => {
  'use strict';

  const production = window.location.hostname === 'odontolibrary.com';
  const pixelId = '2275904350009873';
  const storageKey = 'odontolibrary.ctbmf.es.campaign.v1';
  const ttl = 6 * 60 * 60 * 1000;
  const initialSearch = window.location.search;

  // No reutilizar datos personales ni identificadores del pago en enlaces de retorno.
  // Conservar los parámetros de campaña personalizados, repetidos y vacíos.
  const privateKeys = new Set([
    'email','emailaddress','mail','name','fullname','firstname','lastname','nombre','nome','phone',
    'telephone','phonenumber','mobile','celular','cpf','cnpj','document','address','postalcode',
    'order','orderid','ordernumber','transaction','transactionid','purchase','purchaseid','payment',
    'paymentid','hotmarttransaction','token','accesstoken','refreshtoken','idtoken','authtoken',
    'authorization','password','secret','key','apikey','session','sessionid','signature','hottok'
  ]);
  function campaignParams(query) {
    const clean = new URLSearchParams();
    for (const [key, value] of new URLSearchParams(query)) {
      const name = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (privateKeys.has(name) || /^(buyer|purchaser|customer|comprador|subscriber|billing|shipping)/.test(name) ||
          /^(user|contact)(name|email|phone|id)$/.test(name) || /@|%40/i.test(value)) continue;
      clean.append(key, value);
    }
    return clean;
  }

  function loadStoredParams() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (saved && saved.expires > Date.now() && typeof saved.query === 'string') {
        const clean = campaignParams(saved.query);
        if (clean.toString() !== saved.query) {
          try { sessionStorage.setItem(storageKey, JSON.stringify({query:clean.toString(), expires:saved.expires})); } catch {}
        }
        return clean;
      }
    } catch { /* Navegación privada o almacenamiento no disponible. */ }
    return new URLSearchParams();
  }

  function currentParams() {
    const raw = window.location.search || initialSearch;
    const incoming = campaignParams(raw);
    const saved = loadStoredParams();
    if (incoming.toString()) {
      const fixed = new Set(incoming.keys());
      const newSource = ['utm_source','utm_campaign','src','sck','fbclid','gclid','ttclid','xcod']
        .some(name => incoming.get(name) && incoming.get(name) !== saved.get(name));
      for (const [key, value] of saved) {
        if (!newSource && !fixed.has(key)) incoming.append(key, value);
      }
      try {
        sessionStorage.setItem(storageKey, JSON.stringify({ query: incoming.toString(), expires: Date.now() + ttl }));
      } catch {}
      return incoming;
    }
    return saved;
  }

  function mergeSearchParams(targetHref) {
    try {
      const url = new URL(targetHref, window.location.href);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
      const origin = new URL(window.location.href).origin;
      if (url.origin !== origin && url.origin !== 'https://odontolibrary.com' && !isCheckout(url)) return null;
      const incoming = currentParams();
      if (incoming.toString()) {
        const existingKeys = new Set(url.searchParams.keys());
        for (const [key, value] of incoming) {
          if (!existingKeys.has(key)) url.searchParams.append(key, value);
        }
      }
      return url;
    } catch {
      return null;
    }
  }

  function initPixel() {
    if (!window.fbq) {
      const fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      window.fbq = fbq;
      window._fbq = window._fbq || fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.queue = [];
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
    }
    window.fbq('init', pixelId);
    window.fbq('trackSingle', pixelId, 'PageView');
  }

  try { if (production) initPixel(); } catch { /* El checkout funciona incluso con el Pixel bloqueado. */ }

  const isCheckout = url => url && (url.origin === 'https://pay.wiapy.com' || url.origin === 'https://pay.hotmart.com');

  function shouldSkipLink(link) {
    if (!link) return true;
    const rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(rawHref)) return true;
    if (link.id === 'zoom' || link.hasAttribute('data-page') || link.classList.contains('preview')) return true;
    return false;
  }

  const destinations = new WeakMap();
  function applySearchToLink(link) {
    if (shouldSkipLink(link)) return null;
    // Un enlace puede haber recibido parámetros dinámicos desde su primera visita.
    const last = destinations.get(link);
    const base = last && last.rendered === link.href ? last.base : link.href;
    const url = mergeSearchParams(base);
    if (!url) return null;
    if (link.href !== url.href) link.href = url.href;
    destinations.set(link, {base, rendered:link.href});
    return url;
  }

  function updateLinks() {
    currentParams();
    document.querySelectorAll('a[href]').forEach(applySearchToLink);
  }

  document.addEventListener('DOMContentLoaded', updateLinks, { once: true });
  window.addEventListener('pageshow', updateLinks);
  const utmify = document.querySelector('script[src*="cdn.utmify.com.br/scripts/utms/"]');
  utmify?.addEventListener('load', updateLinks, { once: true });

  let navigating = false;
  window.addEventListener('pageshow', () => { navigating = false; });

  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (shouldSkipLink(link)) return;
    const url = applySearchToLink(link);
    if (!url) return;

    const normalClick = !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && !link.target;
    const checkout = isCheckout(url) && !!link.dataset.checkoutValue;

    if (checkout && production) {
      try {
        window.fbq?.('trackSingle', pixelId, 'InitiateCheckout', {
          content_ids: [link.dataset.checkoutId],
          content_name: link.dataset.checkoutName,
          content_type: 'product',
          currency: 'USD',
          value: Number(link.dataset.checkoutValue),
          num_items: 1
        });
      } catch { /* Nunca bloquear la redirección por una falla de medición. */ }
    }

    if (normalClick) {
      event.preventDefault();
      if (navigating) return;
      navigating = true;
      const delay = checkout ? 150 : 0;
      if (delay) {
        setTimeout(() => { window.location.href = url.href; }, delay);
      } else {
        window.location.href = url.href;
      }
      setTimeout(() => { navigating = false; }, 1500);
    }
  });
})();
