(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const config = window.ODONTO_CTBMF_ES;
  const money = cents => 'US$ ' + (cents / 100).toFixed(2).replace('.', ',');
  const plans = ['basic', 'complete', 'upgrade'];

  // Nunca enviar interesados a la edición inglesa ni registrar reservas como compras.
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

  function setOffers() {
    if (!config) return;
    document.querySelectorAll('[data-price]').forEach(el => {
      el.textContent = money(config[el.dataset.price].cents);
    });
    const destinations = plans.map(key => hotmart(config[key].checkout));
    if (destinations.some(url => !url)) return;
    const unique = new Set(destinations.map(u => u.pathname.replace(/\/$/, '') + ':' + (u.searchParams.get('off') || '')));
    if (unique.size !== plans.length) return;
    const [basic, complete, upgrade] = destinations;
    function link(id, url, plan, label) {
      const a = byId(id);
      a.textContent = label;
      a.href = url.href;
      a.dataset.checkout = (config[plan].cents / 100).toFixed(2);
      a.dataset.plan = plan;
    }
    link('complete', complete, 'complete', 'Quiero la colección completa →');
    link('decline', basic, 'basic', 'Seguir solo con el Atlas por ' + money(config.basic.cents));
    link('accept', upgrade, 'upgrade', 'Quiero la colección por ' + money(config.upgrade.cents));
    byId('upgradeTitle').querySelector('em').textContent = money(config.upgrade.cents - config.basic.cents) + ' más';
    const modal = byId('upgrade');
    const trigger = byId('basic');
    if (modal.showModal) {
      const button = document.createElement('button');
      button.id = trigger.id;
      button.type = 'button';
      button.className = trigger.className;
      button.textContent = 'Quiero solo el Atlas →';
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => modal.showModal());
      trigger.replaceWith(button);
    } else {
      link('basic', basic, 'basic', 'Quiero solo el Atlas →');
    }
    byId('availability').textContent = 'Elige una opción y completa tu compra en Hotmart.';
    document.body.dataset.sales = 'live';
    if (/^\d+$/.test(config.pixelId.trim())) document.body.dataset.pixelId = config.pixelId.trim();
  }
  setOffers();

  const spreads = [...document.querySelectorAll('.spread')];
  const tabs = document.querySelector('.tabs');
  let active = 0;
  function display(index) {
    active = (index + spreads.length) % spreads.length;
    spreads.forEach((spread, i) => {
      spread.hidden = i !== active;
      tabs.children[i].setAttribute('aria-pressed', String(i === active));
    });
    const spread = spreads[active];
    for (const link of spread.querySelectorAll('a')) {
      const img = link.querySelector('img');
      if (img.src !== link.href) img.src = link.getAttribute('href');
    }
    byId('count').textContent = 'TEMA ' + (active + 1) + ' / ' + spreads.length;
    byId('topic').textContent = spread.dataset.topic;
  }
  spreads.forEach((spread, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = spread.querySelector('a').getAttribute('aria-label').split(',')[0];
    tab.addEventListener('click', () => display(i));
    tabs.append(tab);
  });
  display(0);
  document.querySelector('.controls').hidden = tabs.hidden = false;
  byId('prev').onclick = () => display(active - 1);
  byId('next').onclick = () => display(active + 1);

  const viewer = byId('viewer');
  const zoom = byId('zoom');
  const list = [...document.querySelectorAll('[data-page],.guideArt')];
  let position = 0;
  function resetZoom() {
    zoom.setAttribute('aria-pressed', 'false');
    zoom.parentElement.scrollTop = zoom.parentElement.scrollLeft = 0;
  }
  function showPage(index) {
    const entry = list[index];
    if (!entry) return;
    position = index;
    const caption = entry.dataset.guide || entry.closest('.spread').dataset.topic;
    const page = byId('page');
    page.alt = caption;
    page.src = entry.href;
    byId('caption').textContent = caption + ' · Pág. ' + (entry.dataset.page || 3);
    byId('back').disabled = index === 0;
    byId('forward').disabled = index === list.length - 1;
    resetZoom();
  }
  document.querySelectorAll('[data-page],[data-guide]').forEach(link => {
    link.addEventListener('click', event => {
      if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPage(list.findIndex(item => item.href === link.href));
      viewer.showModal();
    });
  });
  zoom.onclick = () => {
    if (zoom.getAttribute('aria-pressed') === 'true') resetZoom();
    else zoom.setAttribute('aria-pressed', 'true');
  };
  byId('back').onclick = () => showPage(position - 1);
  byId('forward').onclick = () => showPage(position + 1);
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPage(position - 1);
    if (event.key === 'ArrowRight') showPage(position + 1);
  });
  document.querySelectorAll('[data-close]').forEach(button => {
    button.onclick = () => button.closest('dialog').close();
  });
})();
