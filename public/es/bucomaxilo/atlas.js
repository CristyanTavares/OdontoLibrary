(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const sampleDataEl = $('sample-data');
  if (!sampleDataEl) return;

  const allSamples = JSON.parse(sampleDataEl.textContent);
  // First 16 samples belong to the main Atlas (8 two-page spreads)
  const atlasSpreads = allSamples.filter(s => s.group === 'atlas');
  const guideSamples = allSamples.filter(s => s.group === 'guides');
  const narrow = matchMedia('(max-width:640px)');
  const step = () => (narrow.matches ? 1 : 2);
  const imageCache = new Map();

  function loadedImage(path) {
    const url = new URL(path, document.baseURI);
    if (!imageCache.has(url.href)) {
      const promise = new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = async () => {
          try {
            await im.decode();
            if (!im.naturalWidth) throw new Error('Empty image');
            resolve(url.href);
          } catch (err) {
            reject(err);
          }
        };
        im.onerror = () => reject(new Error('Image unavailable'));
        im.src = url.href;
      });
      imageCache.set(url.href, promise);
      promise.catch(() => imageCache.delete(url.href));
    }
    return imageCache.get(url.href);
  }

  async function pageImage(sample) {
    try {
      return await loadedImage(sample.src);
    } catch {
      return loadedImage(sample.thumb);
    }
  }

  /* ========================================================================
     INTERACTIVE TWO-PAGE SPREAD BOOK (ANATOMY & CONCEPT | CLINICAL PROCEDURE)
     ======================================================================== */
  let bookIndex = 0;
  let bookOpened = false;
  let bookBusy = false;
  let bookRequest = 0;

  function updateBookButtons() {
    const prevBtn = $('book-prev');
    const nextBtn = $('book-next');
    if (prevBtn) prevBtn.disabled = !bookOpened || bookBusy || bookIndex === 0;
    if (nextBtn) nextBtn.disabled = !bookOpened || bookBusy || bookIndex + step() >= atlasSpreads.length;
  }

  async function renderBook(nextIndex = bookIndex) {
    const request = ++bookRequest;
    nextIndex = Math.max(0, Math.min(atlasSpreads.length - step(), nextIndex));
    if (step() === 2 && nextIndex % 2 !== 0) nextIndex = Math.max(0, nextIndex - 1);
    bookBusy = true;
    updateBookButtons();

    const bookLabel = $('book-label');
    if (bookLabel) bookLabel.textContent = 'Cargando páginas…';

    try {
      const chosen = atlasSpreads.slice(nextIndex, nextIndex + step());
      const urls = await Promise.all(chosen.map(pageImage));
      if (request !== bookRequest || !bookOpened) return;

      chosen.forEach((s, i) => {
        const btn = $(i === 0 ? 'book-left' : 'book-right');
        if (!btn) return;
        const im = btn.querySelector('img');
        if (im) {
          im.src = urls[i];
          im.alt = s.title;
        }
        btn.hidden = false;
        btn.setAttribute('aria-label', 'Ampliar ' + s.title);
        btn.onclick = () => openSample(s.id);
      });

      const bookRight = $('book-right');
      if (bookRight) bookRight.hidden = step() === 1;

      const bookOpen = $('book-open');
      if (bookOpen) bookOpen.hidden = true;

      const bookSpread = $('book-spread');
      if (bookSpread) bookSpread.hidden = false;

      const bookClose = $('book-close');
      if (bookClose) bookClose.hidden = false;

      bookIndex = nextIndex;
      const bookCount = $('book-count');
      if (bookCount) {
        bookCount.textContent =
          (bookIndex + 1) + (step() === 2 ? '–' + (bookIndex + 2) : '') + ' / ' + atlasSpreads.length;
      }
      if (bookLabel) {
        bookLabel.textContent = atlasSpreads[bookIndex].book + ' · Pág. ' + atlasSpreads[bookIndex].page;
      }

      atlasSpreads.slice(bookIndex + step(), bookIndex + step() * 2).forEach(s => pageImage(s).catch(() => {}));
    } catch {
      if (bookLabel) bookLabel.textContent = 'No se pudieron cargar las páginas. Vuelve a intentarlo.';
    } finally {
      if (request === bookRequest) {
        bookBusy = false;
        updateBookButtons();
      }
    }
  }

  const bookOpenBtn = $('book-open');
  if (bookOpenBtn) {
    bookOpenBtn.onclick = async () => {
      bookOpened = true;
      await renderBook(0);
      const nextBtn = $('book-next');
      if (nextBtn && !nextBtn.disabled) nextBtn.focus({ preventScroll: true });
    };
  }

  const bookCloseBtn = $('book-close');
  if (bookCloseBtn) {
    bookCloseBtn.onclick = () => {
      bookRequest++;
      bookOpened = false;
      bookBusy = false;
      if ($('book-open')) $('book-open').hidden = false;
      if ($('book-spread')) $('book-spread').hidden = true;
      bookCloseBtn.hidden = true;
      if ($('book-count')) $('book-count').textContent = 'ATLAS VOL. I';
      if ($('book-label')) $('book-label').textContent = 'TOCA PARA HOJEAR';
      updateBookButtons();
      if ($('book-open')) $('book-open').focus({ preventScroll: true });
    };
  }

  function turn(dir) {
    if (bookOpened && !bookBusy) renderBook(bookIndex + dir * step());
  }

  if ($('book-prev')) $('book-prev').onclick = () => turn(-1);
  if ($('book-next')) $('book-next').onclick = () => turn(1);

  const bookStage = $('book-stage');
  if (bookStage) {
    bookStage.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        turn(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
    let startX = 0;
    bookStage.addEventListener('touchstart', e => { startX = e.changedTouches[0].screenX; }, { passive: true });
    bookStage.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].screenX - startX;
      if (Math.abs(dx) > 60) turn(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  narrow.addEventListener('change', () => {
    if (bookOpened) renderBook(bookIndex);
  });

  /* ========================================================================
     HIGH-RES PDF SAMPLE ZOOM MODAL
     ======================================================================== */
  const modal = $('sample-dialog');
  let modalSamples = allSamples;
  let modalIndex = 0;
  let modalBusy = false;
  let modalRequest = 0;

  async function renderSample(index) {
    const request = ++modalRequest;
    modalBusy = true;
    const sPrev = $('sample-prev');
    const sNext = $('sample-next');
    if (sPrev) sPrev.disabled = true;
    if (sNext) sNext.disabled = true;

    try {
      const sample = modalSamples[index];
      const url = await pageImage(sample);
      if (request !== modalRequest) return;

      const sampleFull = $('sample-full');
      if (sampleFull) {
        sampleFull.src = url;
        await sampleFull.decode();
        if (request !== modalRequest) return;
        sampleFull.alt = sample.title;
        sampleFull.classList.remove('zoomed');
        sampleFull.title = 'Toca para ampliar';
      }

      if ($('sample-title')) $('sample-title').textContent = sample.title;
      if ($('sample-origin')) $('sample-origin').textContent = sample.book + ' · Pág. ' + sample.page;
      if ($('sample-scroll')) {
        $('sample-scroll').scrollTop = 0;
        $('sample-scroll').scrollLeft = 0;
      }

      modalIndex = index;
      if ($('sample-count')) $('sample-count').textContent = (index + 1) + ' / ' + modalSamples.length;

      if (modal && !modal.open) {
        modal.showModal();
        document.body.classList.add('modal-open');
      }

      if (modalSamples[index + 1]) pageImage(modalSamples[index + 1]).catch(() => {});
    } catch {
      if ($('sample-count')) $('sample-count').textContent = 'Error al cargar la página.';
    } finally {
      if (request === modalRequest) {
        modalBusy = false;
        if (sPrev) sPrev.disabled = modalIndex === 0;
        if (sNext) sNext.disabled = modalIndex === modalSamples.length - 1;
      }
    }
  }

  function openSample(id) {
    const item = allSamples.find(s => s.id === id);
    if (!item) return;
    if (item.group === 'atlas') {
      modalSamples = atlasSpreads;
      renderSample(atlasSpreads.findIndex(s => s.id === id));
    } else if (item.group === 'guides') {
      modalSamples = guideSamples;
      renderSample(guideSamples.findIndex(s => s.id === id));
    } else {
      modalSamples = allSamples;
      renderSample(allSamples.findIndex(s => s.id === id));
    }
  }

  if ($('sample-close') && modal) $('sample-close').onclick = () => modal.close();
  if ($('sample-prev')) {
    $('sample-prev').onclick = () => {
      if (!modalBusy && modalIndex > 0) renderSample(modalIndex - 1);
    };
  }
  if ($('sample-next')) {
    $('sample-next').onclick = () => {
      if (!modalBusy && modalIndex < modalSamples.length - 1) renderSample(modalIndex + 1);
    };
  }
  if ($('sample-full')) {
    $('sample-full').onclick = () => {
      const zoomed = $('sample-full').classList.toggle('zoomed');
      $('sample-full').title = zoomed ? 'Toca para ajustar a la pantalla' : 'Toca para ampliar';
    };
  }

  document.querySelectorAll('[data-sample]').forEach(el => {
    el.addEventListener('click', () => openSample(el.dataset.sample));
  });

  if (modal) {
    modal.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' && $('sample-prev')) $('sample-prev').click();
      if (e.key === 'ArrowRight' && $('sample-next')) $('sample-next').click();
    });
  }

  /* ========================================================================
     CAROUSEL PAUSE / RESUME
     ======================================================================== */
  document.querySelectorAll('[data-carousel-pause]').forEach(btn => {
    const gallery = btn.closest('.ctbmf_gallery');
    if (!gallery) return;
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
    gallery.dataset.paused = String(reduced);

    function syncLabel() {
      const paused = gallery.dataset.paused === 'true';
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Reanudar carrusel ▶' : 'Pausar carrusel Ⅱ';
    }
    syncLabel();
    btn.onclick = () => {
      gallery.dataset.paused = String(gallery.dataset.paused !== 'true');
      syncLabel();
      btn.blur();
    };
  });

  // Español · Los tres importes son totales en USD. El script común gestiona la atribución.
  const config = window.ODONTO_CTBMF_ES;
  const upgradeDialog = $('upgrade-dialog');
  const basicCta = $('cta-basic');
  const plans = ['basic', 'complete', 'upgrade'];
  const money = cents => 'US$ ' + (cents / 100).toFixed(2).replace('.', ',');

  function hotmart(link) {
    try {
      const url = new URL(link);
      if (url.origin !== 'https://pay.hotmart.com' || url.username || url.password ||
          !/^\/[a-z0-9]+\/?$/i.test(url.pathname) || /^\/Y108903735A\/?$/i.test(url.pathname)) return null;
      if (url.searchParams.getAll('off').length > 1) return null;
      if (!url.searchParams.has('checkoutMode')) url.searchParams.set('checkoutMode', '10');
      return url;
    } catch { return null; }
  }

  function configureOffers() {
    if (!config) return;
    const pixelId = config.pixelId?.trim();
    if (/^\d+$/.test(pixelId)) document.body.dataset.pixelId = pixelId;
    const {basic, complete, upgrade} = config;
    for (const key of ['basic', 'complete']) {
      const price = $('price-' + key);
      price.lastChild.textContent = money(config[key].cents).slice(4);
    }
    $('section-complete-price').textContent = money(complete.cents);
    $('upgrade-plan-diff').textContent = money(complete.cents - basic.cents);
    $('upgrade-diff').textContent = money(upgrade.cents - basic.cents);
    $('upgrade-total').textContent = money(upgrade.cents);
    $('upgrade-accept').textContent = 'Sí, quiero la colección completa por ' + money(upgrade.cents) + ' →';
    $('upgrade-decline').textContent = 'No, gracias. Prefiero solo el Atlas por ' + money(basic.cents);

    // Al faltar algún checkout se conserva el formulario de aviso de la edición ES.
    const urls = plans.map(key => hotmart(config[key].checkout));
    if (urls.some(url => !url)) return;
    const unique = new Set(urls.map(u => u.pathname.replace(/\/$/, '') + ':' + (u.searchParams.get('off') || '')));
    if (unique.size !== plans.length) return;

    function checkout(id, index) {
      const link = $(id);
      link.href = urls[index].href;
      link.dataset.plan = plans[index];
      link.dataset.checkout = (config[plans[index]].cents / 100).toFixed(2);
    }
    // El enlace directo del plan básico también conserva los parámetros de campaña.
    checkout('cta-basic', 0);
    checkout('cta-complete', 1);
    checkout('upgrade-accept', 2);
    checkout('upgrade-decline', 0);
    document.body.dataset.sales = 'live';
  }
  configureOffers();

  basicCta.addEventListener('click', event => {
    if (!upgradeDialog.showModal) return;
    event.preventDefault();
    if (!upgradeDialog.open) upgradeDialog.showModal();
    document.body.classList.add('modal-open');
  });
  $('close-upgrade').onclick = () => upgradeDialog.close();
  for (const id of ['upgrade-accept','upgrade-decline']) {
    $(id).addEventListener('click', () => upgradeDialog.close());
  }

  // Conservar los parámetros propios de cada destino (off, checkoutMode, lang, topic).
  for (const link of document.querySelectorAll('a[href]')) {
    const internal = link.getAttribute('href').startsWith('#');
    const fixed = new Set(new URL(link.href).searchParams.keys());

    function destination() {
      const url = new URL(link.href);
      if (internal) {
        url.search = window.location.search;
      } else {
        const incoming = new URLSearchParams(window.location.search);
        // Actualizar sin duplicar parámetros, incluso si la campaña tiene valores repetidos.
        for (const key of new Set(incoming.keys())) {
          if (!fixed.has(key)) url.searchParams.delete(key);
        }
        for (const [key, value] of incoming) {
          if (!fixed.has(key)) url.searchParams.append(key, value);
        }
      }
      return url.href;
    }

    if (!internal) link.href = destination();
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.location.href = destination();
    });
  }

  [modal, upgradeDialog].forEach(d => {
    if (!d) return;
    d.addEventListener('click', e => {
      if (e.target === d) d.close();
    });
    d.addEventListener('close', () => document.body.classList.remove('modal-open'));
  });
})();
