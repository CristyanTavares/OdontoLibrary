'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const panel = $('#panel');
  const content = $('#panel-content');
  const heading = $('#panel-title');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
  const escapeHtml = str => String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const store = {
    available: true,
    read(key, fallback) {
      try { return JSON.parse(localStorage.getItem('odonto.' + key)) ?? fallback; }
      catch { this.available = false; return fallback; }
    },
    write(key, value) {
      try { localStorage.setItem('odonto.' + key, JSON.stringify(value)); }
      catch { this.available = false; }
    }
  };

  function markIntroSeen() {
    try {
      sessionStorage.setItem('odonto.seen', '1');
      sessionStorage.removeItem('odonto.fromSubpage');
    } catch {}
  }

  // Rastreamento opcional do Meta Pixel (ativo somente se metaPixelId for preenchido ou fbq já existir).
  function initMetaPixel() {
    const pixelId = (siteConfig.metaPixelId || '').trim();
    if (!pixelId || typeof window.fbq === 'function') return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    try {
      const f = window;
      const b = document;
      const n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      const script = b.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      b.head.appendChild(script);
      window.fbq('init', pixelId);
      window.fbq('track', 'PageView');
    } catch {}
  }

  function trackEvent(eventName, params = {}) {
    try {
      if (typeof window.fbq !== 'function') return;
      const standard = ['PageView', 'ViewContent', 'InitiateCheckout', 'Lead', 'Purchase'];
      window.fbq(standard.includes(eventName) ? 'track' : 'trackCustom', eventName, params);
    } catch {}
  }

  function isHttpUrl(value) {
    if (!value || typeof value !== 'string') return false;
    try {
      const parsed = new URL(value.trim());
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // Separação de métricas (Hotmart src + UTMs) preservando query strings existentes.
  function buildOfferUrl(baseUrl, placement, itemId) {
    const raw = (baseUrl || '').trim();
    if (!isHttpUrl(raw)) return raw || '#acesso-completo';
    const url = new URL(raw);
    url.searchParams.set('utm_source', siteConfig.utmSource || 'odontolibrary');
    url.searchParams.set('utm_medium', siteConfig.utmMedium || 'site');
    url.searchParams.set('utm_campaign', itemId);
    url.searchParams.set('utm_content', placement);
    url.searchParams.set('src', `site_${placement}_${itemId}`);
    return url.toString();
  }

  const bookOfferBase = book => (book?.checkoutUrl || '').trim() || (book?.buyUrl || '').trim() || '#acesso-completo';

  function offerLinkMarkup({ baseUrl, placement, itemId, label, className = 'primary with-icon', iconName = 'bag' }) {
    const href = buildOfferUrl(baseUrl, placement, itemId);
    const external = isHttpUrl(baseUrl);
    const attrs = external
      ? 'target="_blank" rel="noopener noreferrer"'
      : 'data-offer-placeholder="1"';
    return `<a class="${className}" href="${escapeHtml(href)}" data-offer-placement="${escapeHtml(placement)}" data-offer-item="${escapeHtml(itemId)}" ${attrs}>${iconName ? icon(iconName) : ''}<span>${escapeHtml(label)}</span></a>`;
  }

  // Toast acessível para links placeholder e avisos sutis.
  let toastTimer;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 4400);
  }

  const persisted = store.read('saved', []);
  const saved = new Set(Array.isArray(persisted) ? persisted : []);
  let language = 0;
  const t = key => copy[key]?.[language] ?? copy[key]?.[0] ?? '';

  const bookById = id => books.find(book => book.id === id);
  const bookArtURL = book => `assets/art/especialidades/${encodeURIComponent(book.id)}.webp`;
  const pageURL = (book, index) => `assets/amostras/${book.id}-${index}.webp`;
  const featuredBooks = () => books
    .filter(book => book.release && book.release.featured)
    .sort((a, b) => (a.release.order ?? 99) - (b.release.order ?? 99));

  // Estado do carrossel de lançamentos (Seção 2).
  let activeSlide = 0;
  let carouselTimer = null;
  let carouselHover = false;
  let carouselFocus = false;
  let carouselVisible = false;
  let carouselPauseUntil = 0;
  let carouselScrollRaf = 0;
  let lastSuggestFeedback = null;

  function formatCounter(index, total) {
    const pad = n => String(n).padStart(2, '0');
    return `${pad(index + 1)} / ${pad(total)}`;
  }

  function updateCarouselUI() {
    const items = featuredBooks();
    const total = items.length || 1;
    activeSlide = Math.max(0, Math.min(activeSlide, total - 1));
    const counter = $('#carousel-counter');
    if (counter) counter.textContent = formatCounter(activeSlide, total);
    document.querySelectorAll('#releases-dots .release-dot').forEach((dot, idx) => {
      dot.setAttribute('aria-current', idx === activeSlide ? 'true' : 'false');
    });
  }

  function goToSlide(index, smooth = true) {
    const track = $('#releases-track');
    const items = featuredBooks();
    if (!track || !items.length) return;
    const total = items.length;
    activeSlide = ((index % total) + total) % total;
    const targetLeft = activeSlide * track.clientWidth;
    track.scrollTo({ left: targetLeft, behavior: smooth && !motion.matches ? 'smooth' : 'auto' });
    updateCarouselUI();
  }

  function stopCarouselAutoplay() {
    clearInterval(carouselTimer);
    carouselTimer = null;
  }

  function startCarouselAutoplay() {
    stopCarouselAutoplay();
    if (motion.matches || featuredBooks().length < 2) return;
    carouselTimer = setInterval(() => {
      if (motion.matches || panel.open || document.hidden || carouselHover || carouselFocus || !carouselVisible || root.classList.contains('opening')) return;
      if (Date.now() < carouselPauseUntil) return;
      goToSlide(activeSlide + 1, true);
    }, 7500);
  }

  function renderReleases() {
    const track = $('#releases-track');
    const dots = $('#releases-dots');
    if (!track || !dots) return;
    const items = featuredBooks();
    if (!items.length) return;
    activeSlide = Math.min(activeSlide, items.length - 1);

    track.innerHTML = items.map((book, idx) => {
      const rel = book.release;
      const theme = rel.theme || book.id;
      const page1 = pageURL(book, 1);
      const page2 = pageURL(book, Math.min(2, book.pages));
      const loadingAttr = idx === 0 ? 'eager' : 'lazy';
      const visual = rel.bannerImage
        ? `<img class="slide-banner" src="${escapeHtml(rel.bannerImage)}" alt="${escapeHtml(book.name[language])}" loading="${loadingAttr}">`
        : `<div class="collage" aria-hidden="true">
            <img class="collage-page back" src="${escapeHtml(page2)}" alt="" loading="${loadingAttr}">
            <img class="collage-page front" src="${escapeHtml(page1)}" alt="" loading="${loadingAttr}">
            <div class="collage-thumb theme-${escapeHtml(theme)}">
              <img src="${bookArtURL(book)}" alt="" loading="${loadingAttr}">
            </div>
          </div>`;

      const highlights = (rel.highlights || []).map(item =>
        `<li>${icon('check')}<span>${escapeHtml(item[language])}</span></li>`
      ).join('');

      return `
        <article class="release-slide theme-${escapeHtml(theme)}" role="group" aria-roledescription="slide" aria-label="${idx + 1} ${escapeHtml(t('slideOf'))} ${items.length} · ${escapeHtml(book.name[language])}">
          <div class="slide-inner">
            <div class="slide-copy">
              <div class="slide-meta">
                <span class="slide-badge">${escapeHtml(rel.badge[language])}</span>
                <span class="slide-lang">${escapeHtml(book.lang)}</span>
                <span class="slide-area">${escapeHtml(t(book.id))}</span>
              </div>
              <h3 class="slide-title">${escapeHtml(book.name[language])}</h3>
              <p class="slide-pitch">${escapeHtml(rel.pitch[language])}</p>
              <ul class="slide-highlights">${highlights}</ul>
              <div class="slide-actions">
                ${offerLinkMarkup({
                  baseUrl: bookOfferBase(book),
                  placement: 'carrossel',
                  itemId: book.id,
                  label: t('buy'),
                  className: 'primary with-icon',
                  iconName: 'bag'
                })}
                <button type="button" class="secondary with-icon" data-action="sample" data-id="${escapeHtml(book.id)}">${icon('book')}<span>${escapeHtml(t('preview'))}</span></button>
              </div>
            </div>
            <div class="slide-visual">${visual}</div>
          </div>
        </article>`;
    }).join('');

    dots.innerHTML = items.map((book, idx) =>
      `<button type="button" class="release-dot" data-slide="${idx}" aria-current="${idx === activeSlide ? 'true' : 'false'}" aria-label="${escapeHtml(t('goToSlide'))} ${idx + 1}: ${escapeHtml(t(book.id))}"></button>`
    ).join('');

    updateCarouselUI();
    requestAnimationFrame(() => goToSlide(activeSlide, false));
  }

  // Seção 4: Trilhas por objetivo de estudo.
  function renderTracks() {
    const container = $('#tracks-grid');
    if (!container) return;
    container.innerHTML = tracks.map(track => {
      const primaryBook = bookById(track.primaryBookId) || books[0];
      const recommended = track.bookIds.map(id => bookById(id)).filter(Boolean);
      const bookButtons = recommended.map(book => `
        <button type="button" class="track-book" data-action="details" data-id="${escapeHtml(book.id)}">
          <img src="${bookArtURL(book)}" alt="" loading="lazy">
          <span>
            <strong>${escapeHtml(t(book.id))}</strong>
            <small>${escapeHtml(book.name[language])}</small>
          </span>
          ${icon('arrow')}
        </button>`).join('');

      return `
        <article class="track-card">
          <span class="track-step tone-${escapeHtml(track.theme)}">${escapeHtml(track.step[language])}</span>
          <h3>${escapeHtml(track.title[language])}</h3>
          <p class="track-desc">${escapeHtml(track.description[language])}</p>
          <p class="track-label">${escapeHtml(t('recommendedBooks'))}</p>
          <div class="track-books">${bookButtons}</div>
          <div class="track-actions">
            ${offerLinkMarkup({
              baseUrl: bookOfferBase(primaryBook),
              placement: 'trilha',
              itemId: track.id,
              label: t('trackBuyCta'),
              className: 'primary with-icon',
              iconName: 'bag'
            })}
            <button type="button" class="secondary with-icon" data-action="sample" data-id="${escapeHtml(primaryBook.id)}">${icon('book')}<span>${escapeHtml(t('trackSampleCta'))}</span></button>
          </div>
        </article>`;
    }).join('');
  }

  // Seção 5: Roadmap + Chips de sugestão rápida.
  function renderUpcoming() {
    const grid = $('#upcoming-grid');
    if (!grid) return;
    grid.innerHTML = upcoming.map(item => `
      <article class="upcoming-card theme-${escapeHtml(item.theme)}">
        <div class="upcoming-top">
          <span class="upcoming-icon" aria-hidden="true">${icon(item.icon)}</span>
          <span class="status-pill">${escapeHtml(t('inProduction'))}</span>
        </div>
        <h3>${escapeHtml(item.name[language])}</h3>
        <p>${escapeHtml(item.focus[language])}</p>
      </article>`).join('');
  }

  function syncChipPressed() {
    const topicInput = $('#suggest-topic');
    const val = (topicInput?.value || '').trim().toLowerCase();
    document.querySelectorAll('#suggest-chips .chip').forEach(chip => {
      chip.setAttribute('aria-pressed', chip.textContent.trim().toLowerCase() === val ? 'true' : 'false');
    });
  }

  function renderSuggestChips() {
    const wrap = $('#suggest-chips');
    if (!wrap) return;
    wrap.innerHTML = suggestionChips.map((chip, idx) =>
      `<button type="button" class="chip" data-chip="${idx}" aria-pressed="false">${escapeHtml(chip[language])}</button>`
    ).join('');
    syncChipPressed();
  }

  // Seção 6: FAQ (atualiza textos preservando estado aberto/fechado de cada <details>).
  function renderFaq() {
    const list = $('#faq-list');
    if (!list) return;
    const existing = Array.from(list.querySelectorAll('details.faq-item'));
    if (existing.length === faqItems.length) {
      faqItems.forEach((item, idx) => {
        const summarySpan = existing[idx].querySelector('summary span');
        const answer = existing[idx].querySelector('p');
        if (summarySpan) summarySpan.textContent = item.q[language];
        if (answer) answer.textContent = item.a[language];
      });
      return;
    }
    list.innerHTML = faqItems.map(item => `
      <details class="faq-item">
        <summary><span>${escapeHtml(item.q[language])}</span>${icon('down')}</summary>
        <p>${escapeHtml(item.a[language])}</p>
      </details>`).join('');
  }

  // Sincroniza links configuráveis de siteConfig (Combo, Área de Membros e links institucionais).
  function syncConfigLinks() {
    const comboCta = $('#combo-cta');
    if (comboCta) {
      const base = (siteConfig.bundleUrl || '').trim() || '#oferta-combo';
      const external = isHttpUrl(base);
      comboCta.href = buildOfferUrl(base, 'combo', 'acervo-completo');
      if (external) {
        comboCta.target = '_blank';
        comboCta.rel = 'noopener noreferrer';
        comboCta.removeAttribute('data-offer-placeholder');
      } else {
        comboCta.removeAttribute('target');
        comboCta.removeAttribute('rel');
        comboCta.setAttribute('data-offer-placeholder', '1');
      }
    }

    const memberLink = $('#footer-member-link');
    if (memberLink) {
      const memberUrl = (siteConfig.memberAreaUrl || '').trim();
      if (isHttpUrl(memberUrl)) {
        memberLink.href = memberUrl;
        memberLink.hidden = false;
      } else {
        memberLink.hidden = true;
      }
    }

    document.querySelectorAll('[data-site-link]').forEach(link => {
      const key = link.dataset.siteLink;
      const target = (siteConfig.links?.[key] || '').trim();
      if (target) {
        link.href = target;
        link.removeAttribute('data-soon-link');
        if (isHttpUrl(target)) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        } else {
          link.removeAttribute('target');
          link.removeAttribute('rel');
        }
      } else {
        link.href = '#' + key;
        link.removeAttribute('target');
        link.removeAttribute('rel');
        link.setAttribute('data-soon-link', '1');
      }
    });
  }

  function setLanguage(locale) {
    language = Math.max(0, languages.indexOf(locale));
    locale = languages[language];
    root.lang = locale === 'pt' ? 'pt-BR' : locale;
    $('#locale').textContent = locale.toUpperCase();
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    for (const [key, attr] of [['aria', 'aria-label'], ['alt', 'alt'], ['placeholder', 'placeholder']]) {
      document.querySelectorAll('[data-' + key + ']').forEach(el => el.setAttribute(attr, t(el.dataset[key])));
    }
    document.querySelectorAll('[data-lang]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === locale)));
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute('content', locale === 'pt' ? 'pt_BR' : locale === 'es' ? 'es_ES' : 'en_US');
    document.title = 'OdontoLibrary — ' + t('tag');
    store.write('language', locale);

    renderReleases();
    renderTracks();
    renderUpcoming();
    renderSuggestChips();
    renderFaq();
    syncConfigLinks();
    const feedbackEl = $('#suggest-feedback');
    if (lastSuggestFeedback && feedbackEl && !feedbackEl.hidden) {
      renderSuggestFeedback(lastSuggestFeedback.type, lastSuggestFeedback.key, lastSuggestFeedback.topic);
    }
    if (panel.open) renderPanel();
  }

  initMetaPixel();
  setLanguage(store.read('language', 'pt'));

  // Abertura animada: instantes correspondem aos quadros da abertura original, a 30 fps.
  const strokes = [2, 4, 6, 7, 10, 12, 14, 15, 18, 20, 21, 24, 26, 28, 31];
  const wave = $('#wave');
  let frame, timer, waiting, imageURL, take = 0;

  function finish() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    clearTimeout(waiting);
    clearTimeout(window.introFailSafe);
    wave.onload = wave.onerror = null;
    if (imageURL) URL.revokeObjectURL(imageURL);
    imageURL = null;
    root.classList.remove('opening', 'playing', 'rising');
    $('#page').inert = false;
    markIntroSeen();
  }

  function play(replay = false) {
    finish();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (motion.matches && !replay) return;
    markIntroSeen();
    root.classList.add('opening');
    $('#page').inert = true;
    const text = t('greeting');
    const typed = $('#typed');
    $('#measure').textContent = text;
    typed.textContent = '';
    const run = ++take;
    let started = false;
    const start = () => {
      if (started || !root.classList.contains('opening')) return;
      started = true;
      root.classList.add('playing');
      const startTime = performance.now();
      const step = now => {
        const elapsed = now - startTime;
        const count = strokes.filter(x => elapsed >= x * 1000 / 30).length;
        const length = Math.round(count * text.length / strokes.length);
        if (length !== typed.textContent.length) typed.textContent = text.slice(0, length);
        if (elapsed < 1433) frame = requestAnimationFrame(step);
        else {
          root.classList.add('rising');
          timer = setTimeout(finish, 715);
        }
      };
      frame = requestAnimationFrame(step);
    };
    wave.onerror = () => {
      wave.onerror = null;
      wave.src = 'assets/art/aceno-inicio.webp';
      start();
    };
    waiting = setTimeout(() => {
      if (!started) {
        wave.src = 'assets/art/aceno-inicio.webp';
        start();
      }
    }, 1850);
    if (location.protocol === 'file:') {
      wave.onload = start;
      wave.src = 'assets/art/aceno.webp' + (replay ? '?replay=' + run : '');
    } else {
      window.waveDownload ??= fetch('assets/art/aceno.webp').then(r => r.ok ? r.blob() : null).catch(() => null);
      window.waveDownload.then(blob => {
        if (run !== take || started || !root.classList.contains('opening')) return;
        if (!blob) return start();
        imageURL = URL.createObjectURL(blob);
        wave.onload = start;
        wave.src = imageURL;
      });
    }
  }

  $('#intro').addEventListener('click', finish);
  motion.addEventListener?.('change', () => {
    finish();
    if (motion.matches) stopCarouselAutoplay();
    else startCarouselAutoplay();
  });
  if (root.classList.contains('opening')) play();

  // Controles do carrossel de lançamentos.
  const releasesSection = $('#lancamentos');
  const releasesTrack = $('#releases-track');
  if (releasesSection && releasesTrack) {
    releasesSection.addEventListener('mouseenter', () => { carouselHover = true; });
    releasesSection.addEventListener('mouseleave', () => { carouselHover = false; });
    releasesSection.addEventListener('focusin', () => { carouselFocus = true; });
    releasesSection.addEventListener('focusout', e => {
      if (!releasesSection.contains(e.relatedTarget)) carouselFocus = false;
    });
    releasesTrack.addEventListener('pointerdown', () => { carouselPauseUntil = Date.now() + 12000; }, { passive: true });
    releasesTrack.addEventListener('touchstart', () => { carouselPauseUntil = Date.now() + 12000; }, { passive: true });
    releasesTrack.addEventListener('scroll', () => {
      if (carouselScrollRaf) return;
      carouselScrollRaf = requestAnimationFrame(() => {
        carouselScrollRaf = 0;
        const width = releasesTrack.clientWidth;
        if (!width) return;
        const nextIdx = Math.round(releasesTrack.scrollLeft / width);
        if (nextIdx !== activeSlide) {
          activeSlide = nextIdx;
          updateCarouselUI();
        }
      });
    }, { passive: true });
    releasesSection.addEventListener('keydown', event => {
      if (panel.open) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); carouselPauseUntil = Date.now() + 10000; goToSlide(activeSlide - 1, true); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); carouselPauseUntil = Date.now() + 10000; goToSlide(activeSlide + 1, true); }
      else if (event.key === 'Home') { event.preventDefault(); carouselPauseUntil = Date.now() + 10000; goToSlide(0, true); }
      else if (event.key === 'End') { event.preventDefault(); carouselPauseUntil = Date.now() + 10000; goToSlide(featuredBooks().length - 1, true); }
    });
    window.addEventListener('resize', () => goToSlide(activeSlide, false), { passive: true });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        carouselVisible = entries.some(entry => entry.isIntersecting);
      }, { threshold: 0.35 });
      io.observe(releasesSection);
    } else {
      carouselVisible = true;
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopCarouselAutoplay();
      else startCarouselAutoplay();
    });
    startCarouselAutoplay();
  }

  // Seção 5: Formulário de sugestão de especialidade/tema.
  const suggestForm = $('#suggest-form');
  const suggestTopic = $('#suggest-topic');
  const suggestEmail = $('#suggest-email');
  const suggestFeedback = $('#suggest-feedback');
  const suggestSubmit = $('#suggest-submit');

  function buildWhatsappUrl(topic) {
    const raw = (siteConfig.suggestionWhatsapp || '').trim();
    if (!raw) return '';
    const text = encodeURIComponent(`${t('suggestWhatsappText')} ${topic}`);
    if (isHttpUrl(raw)) {
      const url = new URL(raw);
      url.searchParams.set('text', `${t('suggestWhatsappText')} ${topic}`);
      return url.toString();
    }
    const digits = raw.replace(/\D/g, '');
    return digits ? `https://wa.me/${digits}?text=${text}` : '';
  }

  function renderSuggestFeedback(type, messageKey, topic = '') {
    if (!suggestFeedback) return;
    lastSuggestFeedback = { type, key: messageKey, topic };
    const message = t(messageKey);
    suggestFeedback.className = 'suggest-feedback ' + (type === 'error' ? 'is-error' : 'is-success');
    const waUrl = type !== 'error' && topic ? buildWhatsappUrl(topic) : '';
    suggestFeedback.innerHTML = `<span>${escapeHtml(message)}</span>` + (waUrl
      ? `<a class="whatsapp-btn" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">${icon('external')}<span>${escapeHtml(t('suggestWhatsappCta'))}</span></a>`
      : '');
    suggestFeedback.hidden = false;
  }

  if (suggestTopic) {
    suggestTopic.addEventListener('input', () => {
      syncChipPressed();
      if (suggestFeedback && suggestFeedback.classList.contains('is-error')) {
        suggestFeedback.hidden = true;
        lastSuggestFeedback = null;
      }
    });
  }

  if (suggestForm) {
    suggestForm.addEventListener('submit', async event => {
      event.preventDefault();
      const topic = (suggestTopic?.value || '').trim();
      const email = (suggestEmail?.value || '').trim();
      if (!topic) {
        renderSuggestFeedback('error', 'suggestErrorEmpty');
        suggestTopic?.focus();
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        renderSuggestFeedback('error', 'suggestErrorEmail');
        suggestEmail?.focus();
        return;
      }

      const payload = {
        topic,
        email,
        language: languages[language],
        source: siteConfig.utmSource || 'odontolibrary',
        createdAt: new Date().toISOString()
      };

      const savedSuggestions = store.read('suggestions', []);
      const list = Array.isArray(savedSuggestions) ? savedSuggestions : [];
      list.push(payload);
      store.write('suggestions', list.slice(-30));
      trackEvent('Lead', { content_name: 'specialty_suggestion', topic });

      const endpoint = (siteConfig.suggestionEndpoint || '').trim();
      if (isHttpUrl(endpoint)) {
        const labelEl = suggestSubmit?.querySelector('[data-t]');
        if (suggestSubmit) suggestSubmit.disabled = true;
        if (labelEl) labelEl.textContent = t('suggestSending');
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          suggestForm.reset();
          syncChipPressed();
          renderSuggestFeedback('success', 'suggestSuccessRemote', topic);
        } catch {
          renderSuggestFeedback('success', 'suggestErrorRemote', topic);
        } finally {
          if (suggestSubmit) suggestSubmit.disabled = false;
          if (labelEl) labelEl.textContent = t('suggestSubmit');
        }
      } else {
        suggestForm.reset();
        syncChipPressed();
        renderSuggestFeedback('success', 'suggestSuccessLocal', topic);
      }
    });
  }

  // Acervo e leitor. Uma única caixa de diálogo mantém o foco e o histórico local.
  let stack = [];
  let cleanupDrag = null;
  const current = () => stack.at(-1);
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const action = (name, label, id = '', style = 'primary with-icon') =>
    `<button class="${style}" data-action="${name}" data-id="${id}">${label}</button>`;

  function mark(book, large = false) {
    const active = saved.has(book.id);
    return `<button class="${large ? 'save with-icon' : 'icon-btn saved-mark'}" data-action="mark" data-id="${book.id}" aria-pressed="${active}" aria-label="${active ? t('remove') : t('save')} · ${escapeHtml(book.name[language])}">
      ${icon('bookmark')}${large ? escapeHtml(t(active ? 'added' : 'save')) : ''}</button>`;
  }

  function results() {
    const { name, query } = current();
    const words = normalize(query).split(/\s+/);
    const filtered = books.filter(book => {
      if (name === 'saved') return saved.has(book.id);
      const haystack = normalize([t(book.id), ...book.name, ...book.topic, book.terms].join(' '));
      return words.every(word => haystack.includes(word));
    });
    $('#results').innerHTML = filtered.map(book => `
      <div class="item">
        <button class="item-info" data-action="details" data-id="${book.id}">
          <img src="${bookArtURL(book)}" alt="">
          <span><strong>${escapeHtml(t(book.id))}</strong><small>${escapeHtml(book.name[language])} · ${escapeHtml(book.lang)}</small></span>
        </button>${mark(book)}
      </div>`).join('') || `<div class="empty"><p>${escapeHtml(t(name === 'saved' ? 'empty' : 'noMatches'))}</p>
        ${action('catalog', escapeHtml(t('explore')))}</div>`;
  }

  function detachReaderDrag() {
    if (cleanupDrag) {
      cleanupDrag();
      cleanupDrag = null;
    }
  }

  function bindReaderPaper(paper) {
    detachReaderDrag();
    if (!paper) return;
    let dragging = false;
    let moved = false;
    let suppressClick = false;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;

    const onMouseDown = e => {
      if (e.button !== 0 || !paper.classList.contains('zoom')) return;
      e.preventDefault();
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      startLeft = paper.scrollLeft;
      startTop = paper.scrollTop;
      paper.classList.add('dragging');
    };

    const onMouseMove = e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) moved = true;
      if (moved) {
        paper.scrollLeft = startLeft - dx;
        paper.scrollTop = startTop - dy;
      }
    };

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      paper.classList.remove('dragging');
      if (moved) {
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 0);
      }
    };

    const onClick = e => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      zoom(e);
    };

    paper.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('blur', stopDrag);
    paper.addEventListener('click', onClick);

    cleanupDrag = () => {
      paper.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('blur', stopDrag);
      paper.removeEventListener('click', onClick);
    };
  }

  function openPanel(name, id) {
    if (current()?.name === 'catalog' && name === 'catalog') stack.pop();
    stack.push({ name, id, query: '', page: 1 });
    renderPanel();
    if (!panel.open) panel.showModal();
    if (name === 'details' || name === 'sample') {
      const book = bookById(id);
      if (book) {
        trackEvent('ViewContent', {
          content_ids: [book.id],
          content_name: book.name[0],
          content_type: name === 'sample' ? 'sample' : 'product',
          placement: name === 'sample' ? 'amostra' : 'detalhes'
        });
      }
    }
    if (name === 'search') $('#query').focus();
    else heading.focus({ preventScroll: true });
  }

  function renderPanel() {
    detachReaderDrag();
    const { name, id, query, page } = current();
    const book = bookById(id);
    const list = name === 'catalog' || name === 'search' || name === 'saved';
    panel.classList.toggle('reader', name === 'sample');
    $('#previous').hidden = stack.length < 2;
    heading.textContent = name === 'menu' ? 'OdontoLibrary'
      : name === 'guide' ? t('help')
      : name === 'details' ? t(id)
      : name === 'sample' ? t(id) + ' · ' + book.lang
      : t(name);
    content.scrollTop = 0;

    if (list) {
      const field = `<label class="search-box">${icon('search')}<input type="search" id="query" autocomplete="off" aria-label="${escapeHtml(t('search'))}" placeholder="${escapeHtml(t('search'))}"></label>`;
      content.innerHTML = (name === 'saved' ? `<p class="compact">${escapeHtml(t(store.available ? 'inBrowser' : 'inMemory'))}</p>` : field)
        + '<div id="results" class="items" aria-live="polite"></div>';
      if ($('#query')) {
        $('#query').value = query;
        $('#query').oninput = e => { current().query = e.target.value; results(); };
      }
      results();
    } else if (name === 'menu') {
      content.innerHTML = `<nav class="listing">
        <a href="#inicio" data-action="close">${escapeHtml(t('home'))}</a>
        ${action('catalog', escapeHtml(t('catalog')), '', '')}
        <a href="#especialidades" data-action="close">${escapeHtml(t('areas'))}</a>
        <a href="#lancamentos" data-action="close">${escapeHtml(t('releases'))}</a>
        <a href="#trilhas" data-action="close">${escapeHtml(t('tracksNav'))}</a>
        <a href="#acesso-completo" data-action="close">${escapeHtml(t('fullAccessNav'))}</a>
        ${['saved', 'about', 'replay'].map(key => action(key, escapeHtml(t(key)), '', '')).join('')}
        </nav>
        <label class="locale-select">${escapeHtml(t('language'))}
          <select id="language"><option value="pt">Português</option><option value="es">Español</option><option value="en">English</option></select>
        </label>`;
      $('#language').value = languages[language];
      $('#language').onchange = e => { setLanguage(e.target.value); $('#language').focus(); };
    } else if (name === 'about') {
      content.innerHTML = `<p>${escapeHtml(t('description'))}</p><div class="button-row">${action('catalog', escapeHtml(t('explore')))}${action('replay', escapeHtml(t('replay')), '', 'save')}</div>`;
    } else if (name === 'guide') {
      content.innerHTML = `<p>${escapeHtml(t('choose'))}</p><div class="listing">${books.map(item =>
        action('details', `<div>${escapeHtml(item.topic[language])}<span>${escapeHtml(t(item.id))}</span></div>${icon('arrow')}`, item.id, '')).join('')}</div>`;
    } else if (name === 'details') {
      // .preview-strip permanece não clicável conforme regra do projeto.
      content.innerHTML = `<div class="preview-strip">${Array.from({ length: book.pages }, (_, i) =>
        `<img alt="" src="${pageURL(book, i + 1)}">`).join('')}</div>
        <p class="tag">${escapeHtml(t('sampleLanguage'))} · ${escapeHtml(book.lang)}</p>
        <h3>${escapeHtml(book.name[language])}</h3><p>${escapeHtml(book.topic[language])}</p>
        <div class="button-row">
          ${offerLinkMarkup({
            baseUrl: bookOfferBase(book),
            placement: 'detalhes',
            itemId: book.id,
            label: t('buy'),
            className: 'primary with-icon',
            iconName: 'bag'
          })}
          ${action('sample', icon('book') + `<span>${escapeHtml(t('preview'))}</span>`, id, 'secondary with-icon')}
          ${mark(book, true)}
        </div>`;
    } else if (name === 'sample') {
      const isLast = page === book.pages;
      content.innerHTML = `<div class="paper" tabindex="0" role="region" aria-label="${escapeHtml(t('preview'))}">
          <img src="${pageURL(book, page)}" alt="${escapeHtml(book.name[language])} · ${escapeHtml(t('page'))} ${page}" draggable="false">
        </div>
        <div class="reader-control${isLast ? ' is-final' : ''}">
          <div class="reader-pager">
            <button class="icon-btn" data-action="prev" aria-label="${escapeHtml(t('prev'))}" ${page === 1 ? 'disabled' : ''}>${icon('back')}</button>
            <span aria-live="polite">${page} / ${book.pages}</span>
            <button class="icon-btn" data-action="next" aria-label="${escapeHtml(t('next'))}" ${page === book.pages ? 'disabled' : ''}>${icon('arrow')}</button>
            <button class="icon-btn" data-action="zoom" aria-label="${escapeHtml(t('zoom'))}" aria-pressed="false">${icon('plus')}</button>
          </div>
          ${offerLinkMarkup({
            baseUrl: bookOfferBase(book),
            placement: 'amostra',
            itemId: book.id,
            label: isLast ? t('buyLastPage') : t('buy'),
            className: `reader-buy with-icon${isLast ? ' is-final' : ''}`,
            iconName: 'bag'
          })}
        </div>`;
      bindReaderPaper($('.paper'));
    }
  }

  function zoom(event) {
    const paper = $('.paper');
    if (!paper) return;
    const img = paper.querySelector('img');
    const box = img.getBoundingClientRect();
    const ratio = img.naturalWidth / img.naturalHeight || .707;
    const height = Math.min(box.height, box.width / ratio);
    const x = event ? .5 + (event.clientX - box.x - box.width / 2) / (height * ratio) : .5;
    const y = event ? .5 + (event.clientY - box.y - box.height / 2) / height : .5;
    const enlarged = paper.classList.toggle('zoom');
    paper.classList.remove('dragging');
    $('[data-action="zoom"]').setAttribute('aria-pressed', String(enlarged));
    if (enlarged) {
      paper.scrollLeft = x * img.offsetWidth - paper.clientWidth / 2;
      paper.scrollTop = y * img.offsetHeight - paper.clientHeight / 2;
    }
  }

  function turn(direction) {
    const item = current();
    const next = item.page + direction;
    if (next < 1 || next > bookById(item.id).pages) return;
    item.page = next;
    renderPanel();
    const target = direction > 0 ? 'next' : 'prev';
    const btn = $('[data-action="' + target + '"]');
    (btn.disabled ? heading : btn).focus({ preventScroll: true });
  }

  function toggleMark(id, button) {
    saved.has(id) ? saved.delete(id) : saved.add(id);
    store.write('saved', Array.from(saved));
    if (current().name === 'saved') { results(); heading.focus(); return; }
    button.outerHTML = mark(bookById(id), current().name === 'details');
    $('[data-action="mark"][data-id="' + id + '"]').focus({ preventScroll: true });
  }

  function closeMenus(except) {
    document.querySelectorAll('[data-menu]').forEach(button => {
      if (button === except) return;
      button.setAttribute('aria-expanded', 'false');
      document.getElementById(button.dataset.menu).hidden = true;
    });
  }

  function closePanel() {
    detachReaderDrag();
    if (panel.open) panel.close();
    stack = [];
  }

  function previousPanel() {
    if (stack.length < 2) return closePanel();
    stack.pop();
    renderPanel();
    heading.focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-menu]');
    closeMenus(trigger);
    if (trigger) {
      const menu = document.getElementById(trigger.dataset.menu);
      trigger.setAttribute('aria-expanded', String(menu.hidden));
      menu.hidden = !menu.hidden;
      return;
    }

    const locale = event.target.closest('[data-lang]');
    if (locale) return setLanguage(locale.dataset.lang);

    // Logotipo da Home rola suavemente para o topo sem repetir a abertura.
    const brandHome = event.target.closest('a.brand[href="#inicio"]');
    if (brandHome) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: motion.matches ? 'auto' : 'smooth' });
      return;
    }

    const carouselDir = event.target.closest('[data-carousel]');
    if (carouselDir) {
      carouselPauseUntil = Date.now() + 10000;
      goToSlide(activeSlide + (carouselDir.dataset.carousel === 'next' ? 1 : -1), true);
      return;
    }

    const slideDot = event.target.closest('[data-slide]');
    if (slideDot) {
      carouselPauseUntil = Date.now() + 10000;
      goToSlide(Number(slideDot.dataset.slide), true);
      return;
    }

    const chipBtn = event.target.closest('[data-chip]');
    if (chipBtn && suggestTopic) {
      const text = chipBtn.textContent.trim();
      const same = suggestTopic.value.trim().toLowerCase() === text.toLowerCase();
      suggestTopic.value = same ? '' : text;
      syncChipPressed();
      if (suggestFeedback && suggestFeedback.classList.contains('is-error')) {
        suggestFeedback.hidden = true;
        lastSuggestFeedback = null;
      }
      suggestTopic.focus();
      return;
    }

    const offerLink = event.target.closest('[data-offer-placement]');
    if (offerLink) {
      const placement = offerLink.dataset.offerPlacement;
      const itemId = offerLink.dataset.offerItem || 'material';
      trackEvent('InitiateCheckout', { content_ids: [itemId], content_name: itemId, placement });
      if (offerLink.hasAttribute('data-offer-placeholder')) {
        event.preventDefault();
        if (panel.open) closePanel();
        if (placement !== 'combo') {
          $('#acesso-completo')?.scrollIntoView({ behavior: motion.matches ? 'auto' : 'smooth' });
          showToast(t('offerPlaceholderNotice'));
        } else {
          showToast(t('offerComboNotice'));
        }
      }
      return;
    }

    const soonLink = event.target.closest('[data-soon-link]');
    if (soonLink) {
      event.preventDefault();
      showToast(t('linkSoonNotice'));
      return;
    }

    if (event.target === panel) {
      const r = panel.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closePanel();
      return;
    }

    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { action: name, id } = button.dataset;
    switch (name) {
      case 'close': closePanel(); break;
      case 'replay': closePanel(); play(true); break;
      case 'mark': toggleMark(id, button); break;
      case 'back': previousPanel(); break;
      case 'zoom': zoom(); break;
      case 'prev': turn(-1); break;
      case 'next': turn(1); break;
      default: openPanel(name, id);
    }
  });

  panel.addEventListener('cancel', event => { event.preventDefault(); previousPanel(); });
  panel.addEventListener('close', detachReaderDrag);
  document.addEventListener('focusin', e => { if (!e.target.closest('.menu-wrap')) closeMenus(); });
  document.addEventListener('keydown', event => {
    if (root.classList.contains('opening') && ['Escape', 'Enter', ' ', 'Tab'].includes(event.key)) return finish();
    if (event.key === 'Escape' && !panel.open) {
      const expanded = $('[data-menu][aria-expanded=true]');
      closeMenus();
      expanded?.focus();
    }
    if (current()?.name === 'sample' && !$('.paper')?.classList.contains('zoom')) {
      if (event.key === 'ArrowLeft') turn(-1);
      if (event.key === 'ArrowRight') turn(1);
    }
  });
})();
