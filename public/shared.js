(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const ATTRIBUTION_KEYS = [
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id',
    'fbclid', 'gclid', 'ttclid', 'src', 'sck', 'xcod'
  ];
  const AD_SIGNAL_KEYS = ATTRIBUTION_KEYS;

  // Storage resiliente (funciona mesmo em navegação privada restrita)
  const store = {
    get(key, area = localStorage) {
      try { return area.getItem(key); } catch { return null; }
    },
    set(key, value, area = localStorage) {
      try { area.setItem(key, value); return true; } catch { return false; }
    },
    remove(key, area = localStorage) {
      try { area.removeItem(key); } catch {}
    }
  };

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  ));

  const normalizeText = value => String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const isFileProtocol = location.protocol === 'file:';
  const usesHtmlUrls = isFileProtocol || location.pathname.endsWith('.html');

  const assetUrl = path => {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    const clean = path.replace(/^\/+/, '');
    return isFileProtocol ? clean : `/${clean}`;
  };

  const homeUrl = (hash = '') => {
    const base = usesHtmlUrls ? 'index.html' : '/';
    return hash ? `${base}${hash.startsWith('#') ? hash : `#${hash}`}` : base;
  };

  const specialtiesUrl = () => (usesHtmlUrls ? 'especialidades.html' : '/especialidades');

  const specialtyUrl = slug => {
    const safe = encodeURIComponent(slug);
    return usesHtmlUrls ? `especialidade.html?area=${safe}` : `/especialidades/${safe}`;
  };

  // --- Blindagem de Tracking (UTMify + Meta Ads) ---
  // Captura UTMs/fbclid/src/sck/xcod na entrada e preserva intactos durante toda a navegação.
  const captureAttribution = () => {
    let saved = {};
    try {
      saved = JSON.parse(store.get('odonto.attribution', sessionStorage) || '{}');
      if (!saved || typeof saved !== 'object') saved = {};
    } catch {
      saved = {};
    }

    const params = new URLSearchParams(location.search);
    // Uma entrada nova de campanha não herda campos de outra origem na mesma aba.
    if (AD_SIGNAL_KEYS.some(key => params.get(key)?.trim())) saved = {};
    let updated = false;
    ATTRIBUTION_KEYS.forEach(key => {
      const value = params.get(key);
      if (value && value.trim()) {
        saved[key] = value.trim();
        updated = true;
      }
    });

    if (updated) {
      store.set('odonto.attribution', JSON.stringify(saved), sessionStorage);
    }
    return saved;
  };

  let capturedAttribution = captureAttribution();

  const getAttribution = () => {
    capturedAttribution = captureAttribution();
    return capturedAttribution;
  };

  const hasAdAttribution = paramsObj => AD_SIGNAL_KEYS.some(key => Boolean(paramsObj[key]));

  // Aceita tanto rota relativa de proxy ('/endodontia/') quanto URL externa ('https://...')
  const isNavigableOfferUrl = value => {
    const raw = String(value || '').trim();
    if (!raw || raw.startsWith('#')) return false;
    if (raw.startsWith('/')) return true;
    try {
      const parsed = new URL(raw);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  // Resolve o link de oferta de um produto considerando o idioma ativo
  const resolveProductLpUrl = (product, langCode) => {
    if (!product) return '';
    if (typeof product.lpUrl === 'string') return product.lpUrl.trim();
    if (product.lpUrl && typeof product.lpUrl === 'object') {
      const preferred = product.lpUrl[langCode];
      if (isNavigableOfferUrl(preferred)) return preferred.trim();
      for (const fallback of ['pt', 'es', 'en']) {
        if (isNavigableOfferUrl(product.lpUrl[fallback])) return product.lpUrl[fallback].trim();
      }
    }
    return '';
  };

  // Constrói URL final da LP SEM NUNCA sobrescrever UTMs/fbclid vindos de anúncio (UTMify-safe)
  const buildOfferUrl = (rawUrl, placement, itemId) => {
    const raw = String(rawUrl || '').trim();
    if (!isNavigableOfferUrl(raw)) return '';

    const isRelative = raw.startsWith('/');
    const base = isFileProtocol ? 'https://odontolibrary.com' : location.origin;

    try {
      const target = new URL(raw, base);
      const attribution = getAttribution();

      if (hasAdAttribution(attribution)) {
        // Visitante veio de anúncio / campanha: preserva 100% os parâmetros originais intactos
        ATTRIBUTION_KEYS.forEach(key => {
          if (attribution[key] && !target.searchParams.has(key)) {
            target.searchParams.set(key, attribution[key]);
          }
        });
      } else {
        // Tráfego orgânico/direto no Hub: identifica origem interna sem poluir campanhas
        if (!target.searchParams.has('utm_source')) {
          target.searchParams.set('utm_source', siteConfig.utmSource || 'odontolibrary');
        }
        if (!target.searchParams.has('utm_medium')) {
          target.searchParams.set('utm_medium', siteConfig.utmMedium || 'site');
        }
        if (!target.searchParams.has('utm_campaign')) {
          target.searchParams.set('utm_campaign', itemId);
        }
        if (!target.searchParams.has('utm_content')) {
          target.searchParams.set('utm_content', placement);
        }
        if (!target.searchParams.has('src')) {
          target.searchParams.set('src', `site_${placement}_${itemId}`);
        }
      }

      if (isRelative) {
        return `${target.pathname}${target.search}${target.hash}`;
      }
      return target.toString();
    } catch {
      return raw;
    }
  };

  // Meta Pixel opcional no Hub (NUNCA dispara InitiateCheckout — evita conflito com LPs)
  const initMetaPixel = () => {
    const pixelId = String(siteConfig.metaPixelId || '').trim();
    if (!pixelId || isFileProtocol || window.fbq) return;
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
  };

  // Loader opcional do script UTMify (quando configurado em siteConfig.utmifyScriptUrl)
  const initUtmifyScript = () => {
    const src = String(siteConfig.utmifyScriptUrl || '').trim();
    if (!src || isFileProtocol || document.querySelector(`script[src="${src}"]`)) return;
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-utmify-prevent-xcod-sck', '');
    script.setAttribute('data-utmify-prevent-subids', '');
    document.head.appendChild(script);
  };

  const trackEvent = (eventName, params = {}) => {
    // Bloqueio explícito: Hub nunca emite InitiateCheckout para não poluir campanhas das LPs
    if (eventName === 'InitiateCheckout') return;
    if (typeof window.fbq !== 'function') return;
    try {
      const standard = ['PageView', 'ViewContent', 'Lead'];
      window.fbq(standard.includes(eventName) ? 'track' : 'trackCustom', eventName, params);
    } catch {}
  };

  // --- Idioma (Manual > ?lang= > IP via /api/geo > Navegador > PT) ---
  const langToIndex = code => {
    const clean = String(code || '').toLowerCase().slice(0, 2);
    const idx = languages.indexOf(clean);
    return idx >= 0 ? idx : -1;
  };

  const detectBrowserLangIndex = () => {
    const candidates = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || 'pt'];
    for (const candidate of candidates) {
      const idx = langToIndex(candidate);
      if (idx >= 0) return idx;
    }
    return 0;
  };

  const getInitialLanguageIndex = () => {
    const urlLang = new URLSearchParams(location.search).get('lang');
    const urlIdx = langToIndex(urlLang);
    if (urlIdx >= 0) return urlIdx;

    const manual = store.get('odonto.language.manual');
    const manualIdx = langToIndex(manual);
    if (manualIdx >= 0) return manualIdx;

    const cachedGeo = store.get('odonto.geo.lang', sessionStorage);
    const geoIdx = langToIndex(cachedGeo);
    if (geoIdx >= 0) return geoIdx;

    return detectBrowserLangIndex();
  };

  let language = getInitialLanguageIndex();
  const langListeners = new Set();

  const currentLangCode = () => languages[language] || 'pt';

  const t = key => {
    const entry = copy[key];
    if (!entry) return '';
    return entry[language] ?? entry[0] ?? '';
  };

  const pick = tuple => (Array.isArray(tuple) ? (tuple[language] ?? tuple[0] ?? '') : (tuple ?? ''));

  const setLanguage = (code, { manual = false } = {}) => {
    const idx = typeof code === 'number' ? code : langToIndex(code);
    if (idx < 0 || idx >= languages.length) return;
    language = idx;
    if (manual) {
      store.set('odonto.language.manual', languages[idx]);
    }
    root.lang = languages[idx] === 'pt' ? 'pt-BR' : languages[idx];
    langListeners.forEach(fn => {
      try { fn(idx, languages[idx]); } catch {}
    });
  };

  const onLanguageChange = fn => {
    langListeners.add(fn);
    return () => langListeners.delete(fn);
  };

  // Detecção automática de idioma por IP via /api/geo na Vercel
  const detectIpLanguage = async () => {
    if (isFileProtocol) return;
    const urlLang = langToIndex(new URLSearchParams(location.search).get('lang'));
    if (urlLang >= 0) return;
    if (langToIndex(store.get('odonto.language.manual')) >= 0) return;
    if (langToIndex(store.get('odonto.geo.lang', sessionStorage)) >= 0) return;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1800);
      const response = await fetch('/api/geo', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!response.ok) return;
      const data = await response.json();
      if (/^[A-Z]{2}$/.test(data?.country)) store.set('odonto.geo.country', data.country, sessionStorage);
      if (data && data.lang && langToIndex(data.lang) >= 0) {
        store.set('odonto.geo.lang', data.lang, sessionStorage);
        // Só aplica se o visitante não clicou manualmente durante o fetch
        if (langToIndex(store.get('odonto.language.manual')) < 0 && data.lang !== currentLangCode()) {
          setLanguage(data.lang, { manual: false });
        }
      }
    } catch {}
  };

  // --- Estante local (Meus livros) ---
  const savedSet = new Set();
  const validProductIds = new Set(products.map(p => p.id));
  try {
    const raw = JSON.parse(store.get('odonto.saved') || '[]');
    if (Array.isArray(raw)) {
      raw.forEach(id => { if (validProductIds.has(id)) savedSet.add(id); });
    }
  } catch {}
  let canPersist = true;

  const toggleSaved = productId => {
    if (!validProductIds.has(productId)) return false;
    savedSet.has(productId) ? savedSet.delete(productId) : savedSet.add(productId);
    canPersist = store.set('odonto.saved', JSON.stringify([...savedSet]));
    return savedSet.has(productId);
  };

  const isSaved = productId => savedSet.has(productId);
  const getSavedProducts = () => products.filter(p => savedSet.has(p.id));

  // --- Helpers de Catálogo ---
  const specialtyBySlug = slug => specialties.find(s => s.slug === slug || s.id === slug);
  const productById = id => products.find(p => p.id === id);
  const productsBySpecialty = specialtyId => products
    .filter(p => p.specialtyId === specialtyId)
    .sort((a, b) => (a.volume || 99) - (b.volume || 99));
  const featuredReleases = () => products
    .filter(p => p.featured)
    .sort((a, b) => (a.releaseOrder ?? 99) - (b.releaseOrder ?? 99));

  // --- Toast global ---
  let toastTimer = 0;
  const showToast = message => {
    const toast = $('#toast');
    if (!toast || !message) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
  };

  // --- SVG Sprite compartilhado ---
  const SVG_SPRITE = `
    <svg class="symbols" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <symbol id="book" viewBox="0 0 24 24"><path d="M1.7 5Q7 3 12 6.5 17 3 22.3 5v14Q17 17 12 20.5 7 17 1.7 19zM12 6.5v14"/></symbol>
      <symbol id="search" viewBox="0 0 24 24"><circle cx="10.4" cy="10.4" r="7.8"/><path d="m16.2 16.2 5.2 5.2"/></symbol>
      <symbol id="bars" viewBox="0 0 24 24"><path d="M2 5h20M2 12h20M2 19h20"/></symbol>
      <symbol id="down" viewBox="0 0 24 24"><path d="m4 8 8 8 8-8"/></symbol>
      <symbol id="arrow" viewBox="0 0 24 24"><path d="M3 12h18M14 5l7 7-7 7"/></symbol>
      <symbol id="external" viewBox="0 0 24 24"><path d="M4 20 20 4M7 4h13v13"/></symbol>
      <symbol id="globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.6" ry="10"/><path d="M2 12h20M4 6.5q8 2.3 16 0M4 17.5q8-2.3 16 0"/></symbol>
      <symbol id="close" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>
      <symbol id="bookmark" viewBox="0 0 24 24"><path d="M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-4.7Z"/></symbol>
      <symbol id="back" viewBox="0 0 24 24"><path d="M21 12H3m7 7-7-7 7-7"/></symbol>
      <symbol id="check" viewBox="0 0 24 24"><path d="m4.5 12.5 5 5 10-10"/></symbol>
      <symbol id="eye" viewBox="0 0 24 24"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></symbol>
      <symbol id="bolt" viewBox="0 0 24 24"><path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12Z"/></symbol>
      <symbol id="devices" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="13.5" height="10" rx="2"/><path d="M6.2 19h5.6"/><rect x="15.2" y="9" width="6.3" height="10.5" rx="1.6"/></symbol>
      <symbol id="layers" viewBox="0 0 24 24"><path d="m12 3 9 4.8-9 4.8-9-4.8Z"/><path d="m3 12.2 9 4.8 9-4.8"/><path d="m3 16.6 9 4.8 9-4.8"/></symbol>
      <symbol id="spark" viewBox="0 0 24 24"><path d="M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.6 2.6m6.8 6.8L18 18m0-12-2.6 2.6M8.6 15.4 6 18"/></symbol>
      <symbol id="grid" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></symbol>
      <symbol id="bag" viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></symbol>
      <symbol id="send" viewBox="0 0 24 24"><path d="m21 3-9.5 9.5"/><path d="m21 3-6.5 18-3-7.5L4 10.5Z"/></symbol>
      <symbol id="replay" viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4 9.5"/><path d="M4 4.5v5h5"/></symbol>
      <symbol id="bell" viewBox="0 0 24 24"><path d="M6 9a6 6 0 1 1 12 0c0 5 2 7 2 7H4s2-2 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/></symbol>
    </svg>`;

  const mountSprite = () => {
    if (!$('.symbols')) {
      document.body.insertAdjacentHTML('afterbegin', SVG_SPRITE);
    }
  };

  // --- Marca subpágina para abertura multi-páginas ---
  const pageType = document.body.dataset.page || 'home';
  if (pageType !== 'home') {
    store.set('odonto.fromSubpage', '1', sessionStorage);
  }

  // --- Montagem de Cabeçalho, Rodapé e Diálogo (Busca / Meus livros / Menu / Sobre) ---
  const renderShell = () => {
    mountSprite();
    const isHome = pageType === 'home';
    const isCatalog = pageType === 'specialties' || pageType === 'specialty';
    const homeHref = isHome ? '#inicio' : homeUrl();
    const releasesHref = isHome ? '#lancamentos' : homeUrl('#lancamentos');
    const profilesHref = isHome ? '#seu-momento' : homeUrl('#seu-momento');
    const upcomingHref = isHome ? '#proximos' : homeUrl('#proximos');
    const comboHref = isHome ? '#acesso-completo' : homeUrl('#acesso-completo');
    const faqHref = isHome ? '#faq' : homeUrl('#faq');

    const headerSlot = $('#site-header');
    if (headerSlot) {
      headerSlot.innerHTML = `
        <header class="top">
          <div class="head-inner">
            <a class="brand" href="${escapeHtml(homeHref)}" aria-label="${escapeHtml(t('brandHome'))}" data-aria="brandHome">
              <img src="${escapeHtml(assetUrl('/assets/marca.svg'))}" width="80" height="60" alt="">OdontoLibrary
            </a>
            <nav class="desktop nav" aria-label="${escapeHtml(t('main'))}" data-aria="main">
              <a href="${escapeHtml(homeHref)}" ${isHome ? 'aria-current="page"' : ''} data-t="home">${escapeHtml(t('home'))}</a>
              <a href="${escapeHtml(specialtiesUrl())}" ${isCatalog ? 'aria-current="page"' : ''} data-t="areas">${escapeHtml(t('areas'))}</a>
              <a href="${escapeHtml(releasesHref)}" data-t="releases">${escapeHtml(t('releases'))}</a>
              <a href="${escapeHtml(profilesHref)}" data-t="profilesNav">${escapeHtml(t('profilesNav'))}</a>
              <button type="button" data-action="about" data-t="about">${escapeHtml(t('about'))}</button>
            </nav>
            <div class="desktop utilities">
              <button type="button" class="icon-btn" data-action="search" aria-label="${escapeHtml(t('search'))}" data-aria="search"><svg><use href="#search"/></svg></button>
              <div class="menu-wrap">
                <button type="button" class="with-icon" aria-controls="language-menu" aria-expanded="false" aria-label="${escapeHtml(t('language'))}" data-aria="language" data-menu="language-menu">
                  <svg class="globe"><use href="#globe"/></svg><span id="locale">${currentLangCode().toUpperCase()}</span><svg class="chev"><use href="#down"/></svg>
                </button>
                <div class="popover" id="language-menu" hidden>
                  <button type="button" data-lang="pt" lang="pt-BR">Português</button>
                  <button type="button" data-lang="es" lang="es">Español</button>
                  <button type="button" data-lang="en" lang="en">English</button>
                </div>
              </div>
              <span class="divider"></span>
              <button type="button" class="mine with-icon" data-action="saved"><svg><use href="#book"/></svg><span data-t="saved">${escapeHtml(t('saved'))}</span></button>
            </div>
            <div class="mobile tools">
              <button type="button" class="icon-btn" data-action="search" aria-label="${escapeHtml(t('search'))}" data-aria="search"><svg><use href="#search"/></svg></button>
              <button type="button" class="icon-btn" data-action="menu" aria-label="Menu" aria-haspopup="dialog"><svg><use href="#bars"/></svg></button>
            </div>
          </div>
        </header>`;
    }

    const footerSlot = $('#site-footer');
    if (footerSlot) {
      footerSlot.innerHTML = `
        <footer class="site-footer" aria-label="OdontoLibrary">
          <div class="footer-inner">
            <div class="footer-top">
              <div class="footer-brand-col">
                <a class="brand" href="${escapeHtml(homeHref)}" aria-label="${escapeHtml(t('brandHome'))}" data-aria="brandHome">
                  <img src="${escapeHtml(assetUrl('/assets/marca.svg'))}" width="80" height="60" alt="">OdontoLibrary
                </a>
                <p class="footer-purpose" data-t="footerPurpose">${escapeHtml(t('footerPurpose'))}</p>
              </div>
              <nav class="footer-nav" aria-label="${escapeHtml(t('footerNavTitle'))}">
                <h3 class="footer-col-title" data-t="footerNavTitle">${escapeHtml(t('footerNavTitle'))}</h3>
                <ul>
                  <li><a href="${escapeHtml(homeHref)}" data-t="home">${escapeHtml(t('home'))}</a></li>
                  <li><a href="${escapeHtml(specialtiesUrl())}" data-t="areas">${escapeHtml(t('areas'))}</a></li>
                  <li><a href="/guias" lang="pt-BR">Guias de estudo (PT)</a></li>
                  <li><a href="${escapeHtml(releasesHref)}" data-t="releases">${escapeHtml(t('releases'))}</a></li>
                  <li><a href="${escapeHtml(profilesHref)}" data-t="profilesNav">${escapeHtml(t('profilesNav'))}</a></li>
                  <li><a href="${escapeHtml(upcomingHref)}" data-t="upcomingNav">${escapeHtml(t('upcomingNav'))}</a></li>
                  <li><a href="${escapeHtml(comboHref)}" data-t="fullAccessNav">${escapeHtml(t('fullAccessNav'))}</a></li>
                  <li><a href="${escapeHtml(faqHref)}" data-t="faqNav">${escapeHtml(t('faqNav'))}</a></li>
                  <li><button type="button" data-action="about" data-t="about">${escapeHtml(t('about'))}</button></li>
                </ul>
              </nav>
              <div class="footer-access">
                <h3 class="footer-col-title" data-t="footerAccessTitle">${escapeHtml(t('footerAccessTitle'))}</h3>
                <div class="footer-lang" role="group" aria-label="${escapeHtml(t('language'))}" data-aria="language">
                  <button type="button" data-lang="pt" lang="pt-BR">PT</button>
                  <button type="button" data-lang="es" lang="es">ES</button>
                  <button type="button" data-lang="en" lang="en">EN</button>
                </div>
                <div class="footer-actions">
                  ${isHome ? `<button type="button" class="footer-action with-icon" data-action="replay"><svg><use href="#replay"/></svg><span data-t="replay">${escapeHtml(t('replay'))}</span></button>` : ''}
                  <button type="button" class="footer-action footer-member" data-action="saved">
                    <span data-t="studentArea"></span> · <span data-t="areaBuilding"></span>
                  </button>
                </div>
              </div>
            </div>
            <div class="footer-bottom">
              <p class="footer-copy" data-t="footerCopyright">${escapeHtml(t('footerCopyright'))}</p>
              <div class="footer-links">
                <a href="#contato" data-site-link="contact" data-t="footerContact">${escapeHtml(t('footerContact'))}</a>
                <a href="#instagram" data-site-link="instagram" data-t="footerInstagram">${escapeHtml(t('footerInstagram'))}</a>
                <a href="#termos" data-site-link="terms" data-t="footerTerms">${escapeHtml(t('footerTerms'))}</a>
                <a href="#privacidade" data-site-link="privacy" data-t="footerPrivacy">${escapeHtml(t('footerPrivacy'))}</a>
              </div>
            </div>
          </div>
        </footer>`;
    }

    if (!$('#toast')) {
      document.body.insertAdjacentHTML('beforeend', '<div id="toast" class="toast" role="status" aria-live="polite" hidden></div>');
    }

    if (!$('#panel')) {
      document.body.insertAdjacentHTML('beforeend', `
        <dialog id="panel" aria-labelledby="panel-title">
          <header class="panel-head">
            <button type="button" class="icon-btn" id="previous" hidden aria-label="${escapeHtml(t('back'))}" data-aria="back"><svg><use href="#back"/></svg></button>
            <h2 id="panel-title" tabindex="-1"></h2>
            <button type="button" class="icon-btn" data-action="close" aria-label="${escapeHtml(t('close'))}" data-aria="close"><svg><use href="#close"/></svg></button>
          </header>
          <div id="panel-content"></div>
        </dialog>`);
    }
  };

  // --- Link de oferta unificado para qualquer produto ---
  const buildProductCta = (product, placement, labelKey = 'knowOffer', extraClass = 'primary') => {
    const label = t(labelKey);
    if (product.status === 'upcoming') {
      return `<button type="button" class="secondary with-icon" data-action="notify" data-topic="${escapeHtml(pick(product.name))}"><svg><use href="#bell"/></svg><span>${escapeHtml(t('notifyMe'))}</span></button>`;
    }

    const rawLp = resolveProductLpUrl(product, currentLangCode());
    const finalHref = buildOfferUrl(rawLp, placement, product.id);
    if (finalHref) {
      return `<a class="${extraClass} with-icon" href="${escapeHtml(finalHref)}" data-offer-product="${escapeHtml(product.id)}" data-offer-placement="${escapeHtml(placement)}"><span>${escapeHtml(label)}</span><svg><use href="#arrow"/></svg></a>`;
    }

    // Enquanto a URL da LP não é preenchida no content.js, encaminha de forma amigável
    return `<button type="button" class="${extraClass} with-icon" data-action="offer-pending" data-product="${escapeHtml(product.id)}" data-specialty="${escapeHtml(product.specialtyId)}" data-topic="${escapeHtml(pick(product.name))}"><span>${escapeHtml(label)}</span><svg><use href="#arrow"/></svg></button>`;
  };

  // --- Painel Dialog compartilhado (Busca global, Meus livros, Menu mobile, Sobre) ---
  let activePanel = null;
  let returnFocus = null;

  const closeMenus = () => {
    $$('[data-menu]').forEach(btn => {
      btn.setAttribute('aria-expanded', 'false');
      const menu = $('#' + btn.dataset.menu);
      if (menu) menu.hidden = true;
    });
  };

  const bookmarkButton = product => `
    <button type="button" class="icon-btn saved-mark" data-action="mark" data-id="${escapeHtml(product.id)}"
      aria-pressed="${isSaved(product.id)}" aria-label="${escapeHtml(t(isSaved(product.id) ? 'remove' : 'save'))}">
      <svg><use href="#bookmark"/></svg>
    </button>`;

  const renderProductSearchList = (list, emptyKey) => {
    if (!list.length) {
      return `<div class="empty"><p>${escapeHtml(t(emptyKey))}</p>
        <a class="primary with-icon" href="${escapeHtml(specialtiesUrl())}"><span>${escapeHtml(t('explore'))}</span><svg><use href="#arrow"/></svg></a></div>`;
    }
    return list.map(product => {
      const spec = specialtyBySlug(product.specialtyId);
      const rawLp = resolveProductLpUrl(product, currentLangCode());
      const offerHref = buildOfferUrl(rawLp, activePanel === 'saved' ? 'estante' : 'busca', product.id);
      const fallbackHref = spec ? specialtyUrl(spec.slug) : specialtiesUrl();
      const targetHref = product.status === 'upcoming' ? fallbackHref : (offerHref || fallbackHref);
      const badge = product.status === 'upcoming' ? ` · ${t('comingSoon')}` : '';

      return `
        <div class="item">
          <a class="item-info" href="${escapeHtml(targetHref)}" ${offerHref ? `data-offer-product="${escapeHtml(product.id)}" data-offer-placement="${activePanel === 'saved' ? 'estante' : 'busca'}"` : ''}>
            <img class="item-cover theme-${escapeHtml(product.theme)}" src="${escapeHtml(assetUrl(product.coverImage))}" alt="" loading="lazy">
            <span>
              <strong>${escapeHtml(pick(product.name))}</strong>
              <small>${escapeHtml(spec ? pick(spec.name) : '')} · ${escapeHtml(pick(product.volumeLabel))}${escapeHtml(badge)}</small>
            </span>
          </a>
          ${bookmarkButton(product)}
        </div>`;
    }).join('');
  };

  const renderPanelContent = () => {
    const panel = $('#panel');
    const titleEl = $('#panel-title');
    const contentEl = $('#panel-content');
    const prevBtn = $('#previous');
    if (!panel || !activePanel) return;

    prevBtn.hidden = true;
    const lang = currentLangCode();

    if (activePanel === 'search' || activePanel === 'saved') {
      const isSavedMode = activePanel === 'saved';
      titleEl.textContent = t(isSavedMode ? 'studentArea' : 'search');
      const baseList = isSavedMode ? getSavedProducts() : products;
      contentEl.innerHTML = isSavedMode
        ? `<section class="area-preview">
             <span class="area-tag">${escapeHtml(t('areaBuilding'))}</span>
             <p>${escapeHtml(t('areaHelp'))}</p>
           </section>
           <h3 class="saved-here">${escapeHtml(t('savedHere'))}</h3>
           <p class="compact">${escapeHtml(t(canPersist ? 'inBrowser' : 'inMemory'))}</p><div class="items" id="panel-results">${renderProductSearchList(baseList, 'empty')}</div>`
        : `<label class="search-box">
             <svg><use href="#search"/></svg>
             <input id="panel-query" type="search" placeholder="${escapeHtml(t('searchPlaceholder'))}" autocomplete="off">
           </label>
           <div class="items" id="panel-results">${renderProductSearchList(baseList, 'noMatches')}</div>`;

      const queryInput = $('#panel-query', contentEl);
      if (queryInput) {
        queryInput.addEventListener('input', () => {
          const term = normalizeText(queryInput.value.trim());
          const filtered = !term ? products : products.filter(p => {
            const spec = specialtyBySlug(p.specialtyId);
            const hay = normalizeText([
              pick(p.name), pick(p.subtitle), pick(p.volumeLabel), p.terms,
              spec ? pick(spec.name) : '', spec ? spec.terms : ''
            ].join(' '));
            return hay.includes(term);
          });
          $('#panel-results', contentEl).innerHTML = renderProductSearchList(filtered, 'noMatches');
        });
        setTimeout(() => queryInput.focus({ preventScroll: true }), 40);
      }
      return;
    }

    if (activePanel === 'menu') {
      const isHome = pageType === 'home';
      titleEl.textContent = 'OdontoLibrary';
      contentEl.innerHTML = `
        <div class="listing">
          <a href="${escapeHtml(isHome ? '#inicio' : homeUrl())}" data-close-panel>${escapeHtml(t('home'))}<svg><use href="#arrow"/></svg></a>
          <a href="${escapeHtml(specialtiesUrl())}">${escapeHtml(t('areas'))}<svg><use href="#arrow"/></svg></a>
          <a href="${escapeHtml(isHome ? '#lancamentos' : homeUrl('#lancamentos'))}" data-close-panel>${escapeHtml(t('releases'))}<svg><use href="#arrow"/></svg></a>
          <a href="${escapeHtml(isHome ? '#seu-momento' : homeUrl('#seu-momento'))}" data-close-panel>${escapeHtml(t('profilesNav'))}<svg><use href="#arrow"/></svg></a>
          <a href="${escapeHtml(isHome ? '#acesso-completo' : homeUrl('#acesso-completo'))}" data-close-panel>${escapeHtml(t('fullAccessNav'))}<svg><use href="#arrow"/></svg></a>
          <button type="button" data-action="saved">${escapeHtml(t('saved'))} (${savedSet.size})<svg><use href="#arrow"/></svg></button>
          <button type="button" data-action="about">${escapeHtml(t('about'))}<svg><use href="#arrow"/></svg></button>
          ${isHome ? `<button type="button" data-action="replay">${escapeHtml(t('replay'))}<svg><use href="#arrow"/></svg></button>` : ''}
        </div>
        <label class="locale-select"><strong>${escapeHtml(t('language'))}</strong>
          <select id="mobile-lang-select">
            <option value="pt"${lang === 'pt' ? ' selected' : ''}>Português</option>
            <option value="es"${lang === 'es' ? ' selected' : ''}>Español</option>
            <option value="en"${lang === 'en' ? ' selected' : ''}>English</option>
          </select>
        </label>`;
      const select = $('#mobile-lang-select', contentEl);
      if (select) {
        select.addEventListener('change', () => setLanguage(select.value, { manual: true }));
      }
      return;
    }

    if (activePanel === 'about') {
      titleEl.textContent = t('about');
      contentEl.innerHTML = `
        <p>${escapeHtml(t('description'))}</p>
        <div class="panel-actions">
          <a class="primary with-icon" href="${escapeHtml(specialtiesUrl())}"><span>${escapeHtml(t('explore'))}</span><svg><use href="#arrow"/></svg></a>
          ${pageType === 'home' ? `<button type="button" class="secondary with-icon" data-action="replay"><svg><use href="#replay"/></svg><span>${escapeHtml(t('replay'))}</span></button>` : ''}
        </div>`;
    }
  };

  const openPanel = name => {
    const panel = $('#panel');
    if (!panel) return;
    closeMenus();
    if (!panel.open) returnFocus = document.activeElement;
    activePanel = name;
    renderPanelContent();
    if (!panel.open) panel.showModal();
    const titleEl = $('#panel-title');
    if (titleEl && name !== 'search') titleEl.focus({ preventScroll: true });
  };

  const closePanel = () => {
    const panel = $('#panel');
    activePanel = null;
    if (panel && panel.open) panel.close();
    if (returnFocus && typeof returnFocus.focus === 'function') {
      returnFocus.focus({ preventScroll: true });
    }
  };

  // --- Sincronização de links institucionais e traduções estáticas ---
  const syncCommonUI = () => {
    root.lang = currentLangCode() === 'pt' ? 'pt-BR' : currentLangCode();
    $$('[data-t]').forEach(el => {
      const value = t(el.dataset.t);
      if (value) el.textContent = value;
    });
    $$('[data-aria]').forEach(el => {
      const value = t(el.dataset.aria);
      if (value) el.setAttribute('aria-label', value);
    });
    $$('[data-placeholder]').forEach(el => {
      const value = t(el.dataset.placeholder);
      if (value) el.setAttribute('placeholder', value);
    });
    $$('[data-alt]').forEach(el => {
      const value = t(el.dataset.alt);
      if (value) el.alt = value;
    });

    const localeBadge = $('#locale');
    if (localeBadge) localeBadge.textContent = currentLangCode().toUpperCase();
    $$('[data-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === currentLangCode()));
    });

    // Links institucionais do rodapé
    $$('[data-site-link]').forEach(link => {
      const key = link.dataset.siteLink;
      const target = String(siteConfig.links?.[key] || '').trim();
      if (target && !target.startsWith('#')) {
        link.href = target;
        if (/^https?:\/\//i.test(target)) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        link.removeAttribute('data-link-soon');
      } else {
        link.href = `#${key}`;
        link.removeAttribute('target');
        link.removeAttribute('rel');
        link.setAttribute('data-link-soon', '1');
      }
    });

    if (activePanel) renderPanelContent();
  };

  // --- Eventos globais compartilhados ---
  const bindGlobalEvents = () => {
    const panel = $('#panel');
    if (panel) {
      panel.addEventListener('click', event => {
        if (event.target === panel) closePanel();
      });
      panel.addEventListener('cancel', event => {
        event.preventDefault();
        closePanel();
      });
    }

    document.addEventListener('click', event => {
      const menuBtn = event.target.closest('[data-menu]');
      if (menuBtn) {
        const menu = $('#' + menuBtn.dataset.menu);
        if (!menu) return;
        const opening = menu.hidden;
        closeMenus();
        menu.hidden = !opening;
        menuBtn.setAttribute('aria-expanded', String(opening));
        return;
      }
      if (!event.target.closest('.menu-wrap')) closeMenus();

      const langBtn = event.target.closest('[data-lang]');
      if (langBtn) {
        setLanguage(langBtn.dataset.lang, { manual: true });
        closeMenus();
        return;
      }

      const soonLink = event.target.closest('[data-link-soon]');
      if (soonLink) {
        event.preventDefault();
        showToast(t('linkSoonNotice'));
        return;
      }

      const offerLink = event.target.closest('[data-offer-product]');
      if (offerLink) {
        trackEvent('ViewContent', {
          content_ids: [offerLink.dataset.offerProduct],
          content_type: 'product',
          placement: offerLink.dataset.offerPlacement || 'hub'
        });
        return;
      }

      if (event.target.closest('[data-close-panel]')) {
        closePanel();
        return;
      }

      const actionBtn = event.target.closest('[data-action]');
      if (!actionBtn) return;

      const { action, id, topic } = actionBtn.dataset;
      if (action === 'close') { closePanel(); return; }
      if (action === 'search' || action === 'saved' || action === 'menu' || action === 'about') {
        openPanel(action);
        return;
      }
      if (action === 'mark' && id) {
        const nowSaved = toggleSaved(id);
        $$(`[data-action="mark"][data-id="${id}"]`).forEach(btn => {
          btn.setAttribute('aria-pressed', String(nowSaved));
          btn.setAttribute('aria-label', t(nowSaved ? 'remove' : 'save'));
        });
        if (activePanel === 'saved') renderPanelContent();
        return;
      }
      if (action === 'notify') {
        closePanel();
        const topicText = actionBtn.closest('#combo-actions') ? t('comboTitle') : (topic || '');
        const input = $('#suggest-topic');
        if (input) {
          input.value = topicText;
          input.dispatchEvent(new Event('input'));
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => input.focus({ preventScroll: true }), 420);
        } else {
          const query = topicText ? `?topic=${encodeURIComponent(topicText)}` : '';
          location.href = `${homeUrl()}${query}#proximos`;
        }
        return;
      }
      if (action === 'offer-pending') {
        const specSlug = actionBtn.dataset.specialty;
        const topicText = topic || '';
        showToast(t('offerPendingNotice'));
        if (pageType === 'home' && specSlug) {
          // Da Home, direciona para a página da especialidade para o visitante explorar o volume
          setTimeout(() => { location.href = specialtyUrl(specSlug); }, 280);
        } else if (topicText) {
          const input = $('#suggest-topic');
          if (input) {
            input.value = topicText;
            input.dispatchEvent(new Event('input'));
            input.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            setTimeout(() => {
              location.href = `${homeUrl()}?topic=${encodeURIComponent(topicText)}#proximos`;
            }, 600);
          }
        }
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenus();
    });
  };

  // Inicialização global
  renderShell();
  bindGlobalEvents();
  onLanguageChange(() => syncCommonUI());
  syncCommonUI();
  initMetaPixel();
  initUtmifyScript();
  detectIpLanguage();

  window.Odonto = {
    $, $$, root, store, pageType,
    escapeHtml, normalizeText,
    assetUrl, homeUrl, specialtiesUrl, specialtyUrl,
    t, pick,
    getLanguage: () => language,
    getLangCode: currentLangCode,
    setLanguage, onLanguageChange,
    specialtyBySlug, productById, productsBySpecialty, featuredReleases,
    resolveProductLpUrl, buildOfferUrl, buildProductCta, isNavigableOfferUrl,
    bookmarkButton, isSaved, toggleSaved,
    getAttribution, trackEvent, showToast, openPanel, closePanel
  };
})();
