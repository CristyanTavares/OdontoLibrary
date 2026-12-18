import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const base = new URL('../../public/es/bucomaxilo/', import.meta.url);
const file = path => readFileSync(new URL(path, base), 'utf8');
const offers = ['basico', 'completo', 'upgrade'].map(id => 'https://pay.hotmart.com/ESDEMO?off=' + id);
const page = 'https://odontolibrary.com/es/bucomaxilo/?utm_source=facebook&utm_campaign=atlas&utm_term=cirugia&fbclid=prueba&off=incorrecto&email=no';
function open(links, pixel, url = page, redirects) {
  const dom = new JSDOM(file('index.html'), {url, runScripts: 'outside-only'});
  const {window: w} = dom;
  w.eval(file('ofertas.js'));
  if (links) {
    const config = {...w.ODONTO_CTBMF_ES};
    if (pixel !== undefined) config.pixelId = pixel;
    ['basic','complete','upgrade'].forEach((key, index) => {
      config[key] = {...config[key],checkout:links[index] || ''};
    });
    w.ODONTO_CTBMF_ES = config;
  }
  w.HTMLDialogElement.prototype.showModal = function(){ this.open = true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open = false; };
  w.matchMedia = query => ({ matches: false, addEventListener() {} });
  w.HTMLImageElement.prototype.decode = async function() {};
  w.Image = function() {
    return {
      naturalWidth: 600,
      decode: async () => {},
      set src(value) { queueMicrotask(() => this.onload()); }
    };
  };
  if (redirects) {
    // JSDOM no navega a otros dominios. Capturar el destino real del manejador.
    const location = {
      get search() { return w.location.search; },
      set href(value) { redirects.push(value); }
    };
    w.Function('window', file('atlas.js'))({location, ODONTO_CTBMF_ES: w.ODONTO_CTBMF_ES});
  } else {
    w.eval(file('atlas.js'));
  }
  w.eval(file('../../assets/ofertas/campanhas.js'));
  return w;
}

test('La página ES conserva las once secciones, el lector, las muestras y las dos galerías del original', async () => {
  const w = open([], undefined, 'http://localhost/es/bucomaxilo/');
  const d = w.document;
  assert.match(file('../../content.js'),/es: '\/es\/bucomaxilo\/'/);
  assert.equal(d.documentElement.lang,'es-419');
  assert.deepEqual(Array.from(d.querySelectorAll('main section'), el => el.id || el.getAttribute('aria-labelledby') || ''), [
    'top','pain-title','method','','samples','modules','audience-title','guides','','offer','faq'
  ]);
  const samples = JSON.parse(d.getElementById('sample-data').textContent);
  assert.equal(samples.filter(x=>x.group==='atlas').length,16);
  assert.equal(samples.filter(x=>x.group==='guides').length,9);
  assert.equal(d.querySelectorAll('[data-carousel-pause]').length,2);
  assert.equal(d.querySelectorAll('.ctbmf_galleryItem').length,36);
  assert.equal(d.querySelectorAll('#faq details').length,6);
  for(const el of d.querySelectorAll('[src],link[rel="stylesheet"],link[rel="preload"]')){
    const name = el.getAttribute('src') || el.getAttribute('href');
    assert.ok(existsSync(new URL(name,base)),name);
  }
  for(const {src,thumb,id} of samples) {
    for (const path of [src,thumb]) assert.ok(existsSync(new URL(path,base)),id);
  }
  for (const link of d.querySelectorAll('a[href^="#"]')) assert.ok(d.getElementById(link.hash.slice(1)));
  await d.querySelector('#book-open').onclick();
  assert.equal(d.querySelector('#book-spread').hidden,false);
  assert.match(d.querySelector('#book-left img').src,/atlas-4\.webp$/);
  assert.match(d.querySelector('#book-right img').src,/atlas-5\.webp$/);
  d.querySelector('#book-next').click();
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(d.querySelector('#book-left img').src,/atlas-26\.webp$/);
  d.querySelector('#book-close').click();
  d.querySelector('[data-sample="guia3-051"]').click();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(d.querySelector('#sample-dialog').open,true);
  assert.match(d.querySelector('#sample-full').src,/guia3-51\.webp$/);
  d.querySelector('#sample-close').click();
  assert.equal(d.querySelector('#sample-dialog').open,false);
  w.close();
});

test('La edición ES conserva la identidad de OdontoLibrary en color burdeos', () => {
  const d = new JSDOM(file('index.html')).window.document;
  assert.equal(d.querySelector('meta[property="og:site_name"]').content, 'OdontoLibrary');
  assert.equal(d.querySelector('meta[name="theme-color"]').content, '#7a1226');
  assert.equal(d.querySelector('link[rel="icon"]').getAttribute('href'), 'marca/simbolo.svg');
  for (const [selector, name] of [
    ['.ctbmf_topbar .ctbmf_brand img', 'odontolibrary'],
    ['.ctbmf_heroArt .ctbmf_seal', 'selo'],
    ['.ctbmf_footer .ctbmf_brand', 'odontolibrary'],
    ['.sample_header img', 'simbolo'],
    ['.upgrade_panel .upgrade_logo', 'odontolibrary-horizontal']
  ]) {
    const src = d.querySelector(selector).getAttribute('src');
    assert.equal(src, 'marca/' + name + '.svg');
    assert.match(file(src), /#7a1226/i);
  }
  d.defaultView.close();
});

function checkMetaES(w) {
  assert.equal(w.document.querySelectorAll('script[src="https://connect.facebook.net/en_US/fbevents.js"]').length, 1);
  assert.deepEqual(Array.from(w.fbq.queue, args => Array.from(args)), [
    ['init', '2275904350009873'],
    ['track', 'PageView']
  ]);
}

test('En producción el Pixel ES se inicia al cargar aunque los botones aún lleven al aviso de lanzamiento', () => {
  for(const links of [[],offers.slice(0,2),[offers[0],offers[0],offers[2]],
    [offers[0],offers[1],'https://pay.hotmart.com/Y108903735A?off=wa7e55c8'],
    [offers[0],offers[1],'https://pay.wiapy.com/test']]){
    const w = open(links);
    const d = w.document;
    assert.equal(d.body.dataset.sales,'preview');
    checkMetaES(w);
    assert.equal(d.querySelectorAll('[data-checkout],a[href*="pay.hotmart.com"],script[src*="cdn.utmify.com.br"]').length,0);
    for (const button of d.querySelectorAll('#cta-basic,#cta-complete,#upgrade-accept,#upgrade-decline')) {
      const target = new URL(button.href);
      assert.equal(target.searchParams.get('lang'), 'es');
      assert.match(target.searchParams.get('topic'), /CTBMF Vol\. I ES/);
      assert.equal(target.hash, '#sugerir');
      assert.ok(file('../../index.html').includes('id="sugerir"'));
    }
    w.close();
  }
});

test('Las pruebas locales y las vistas previas de Vercel no envían eventos reales', () => {
  for (const host of ['http://127.0.0.1:43761', 'https://odonto-preview.vercel.app']) {
    for (const links of [[], offers]) {
      const w = open(links, undefined, page.replace('https://odontolibrary.com', host));
      assert.equal(w.fbq, undefined);
      assert.equal(w.document.querySelectorAll('script[src^="https:"]').length, 0);
      w.close();
    }
  }
});

test('La edición ES sin Pixel asignado no usa el Pixel de otro producto', () => {
  const w = open(offers, '');
  assert.equal(w.fbq, undefined);
  assert.equal(w.document.querySelectorAll('script[src*="facebook.net"]').length,0);
  assert.equal(w.document.querySelectorAll('script[src*="cdn.utmify.com.br"]').length,1);
  w.close();
});

test('Las tres ofertas de Hotmart ES conservan la atribución y solo envían PageView', () => {
  const expected = [
    ['cta-basic', 'voyd1nmu', 14.90],
    ['upgrade-decline', 'voyd1nmu', 14.90],
    ['upgrade-accept', 'crhwhuol', 19.90],
    ['cta-complete', 'dgz9cdaz', 24.90]
  ];
  for (const url of [page.split('?')[0], page, page + '&checkoutMode=1&ad_id=12&tag=a%2Bb&tag=c%26d&empty=&x=%C3%B1']) {
    // Cargar la configuración de producción sin reemplazar los enlaces de ofertas.js.
    const redirects = [];
    const w = open(undefined, undefined, url, redirects), d = w.document;
    assert.equal(d.body.dataset.sales,'live');
    assert.equal(d.body.dataset.currency,'USD');
    assert.equal(d.querySelectorAll('script[src*="cdn.utmify.com.br"]').length,1);
    checkMetaES(w);
    const dialog = d.getElementById('upgrade-dialog');
    for (const [id,offer,total] of expected) {
      const link = d.getElementById(id);
      const target = new URL('https://pay.hotmart.com/R108996730H?off=' + offer + '&checkoutMode=10');
      const incoming = new URL(url).searchParams;
      for (const [key, value] of incoming) {
        if (!['off','checkoutMode'].includes(key)) target.searchParams.append(key, value);
      }
      assert.equal(link.href, target.href);
      assert.equal(Number(link.dataset.checkout), total);
      if (id === 'cta-basic') continue;
      if (id.startsWith('upgrade-')) {
        d.getElementById('cta-basic').click();
        assert.ok(dialog.open);
        assert.equal(redirects.length, 0);
        checkMetaES(w);
      }
      link.click();
      assert.deepEqual(redirects.splice(0), [target.href]);
      assert.equal(dialog.open, false);
      checkMetaES(w);
    }
    w.close();
  }
});

test('La navegación conserva anclas y parámetros actuales, incluidos los agregados después de cargar', () => {
  const redirects = [];
  const w = open(undefined, undefined, page, redirects);
  w.history.replaceState(null, '', '?ref=ad&ref=otro&source_id=42');
  w.document.querySelector('a[href="#offer"]').click();
  assert.equal(redirects.pop(), w.location.href + '#offer');
  const link = w.document.getElementById('cta-complete');
  link.search += '&sck=utmify';
  link.click();
  const target = new URL(redirects.pop());
  assert.deepEqual(target.searchParams.getAll('ref'), ['ad','otro']);
  assert.equal(target.searchParams.get('source_id'), '42');
  assert.equal(target.searchParams.get('sck'), 'utmify');
  assert.equal(target.searchParams.get('off'), 'dgz9cdaz');
  w.close();
});

test('Las demás páginas mantienen su Pixel y registran el checkout solo al hacer clic', () => {
  const {window: w} = new JSDOM(file('../../endodontia/index.html'), {
    url: 'https://odontolibrary.com/endodontia/', runScripts: 'outside-only'
  });
  w.eval(file('../../assets/ofertas/campanhas.js'));
  assert.deepEqual(Array.from(w.fbq.queue, args => args[1]), ['1390555636571453', 'PageView', 'ViewContent']);
  const link = w.document.querySelector('[data-checkout]');
  link.addEventListener('click', e => e.preventDefault());
  link.click();
  assert.equal(w.fbq.queue.length, 4);
  const [, event, payload] = w.fbq.queue.at(-1);
  assert.equal(event, 'InitiateCheckout');
  assert.equal(payload.currency, 'BRL');
  assert.equal(payload.value, Number(link.dataset.checkout));
  w.close();
});

test('Catálogo em espanhol preserva a origem nas três ofertas, inclusive src e UTM isolados', () => {
  for (const query of ['src=campanha_es','utm_campaign=cirugia','utm_source=meta&utm_campaign=vol1&fbclid=clique&sck=anuncio&xcod=canal&src=teste']) {
    const {window: portal} = new JSDOM(file('../../index.html'), {
      url: 'https://odontolibrary.com/?lang=es&'+query+'&off=erro&email=privado&token=nao',
      runScripts:'outside-only'
    });
    portal.fetch = async () => ({ok:false});
    portal.matchMedia = () => ({matches:false, addEventListener(){}});
    portal.eval(file('../../content.js')+'\n'+file('../../shared.js'));
    const hub = portal.Odonto;
    const offer = hub.resolveProductLpUrl(hub.productById('buco-vol-1'), 'es');
    const url = new URL(hub.buildOfferUrl(offer,'catalogo','bucomaxilo'),portal.location.origin);
    assert.equal(url.pathname,'/es/bucomaxilo/');
    assert.equal(url.searchParams.has('email'),false);
    assert.equal(url.searchParams.has('token'),false);
    const redirects=[];
    const w=open(undefined,undefined,url.href,redirects);
    for (const [target,code] of [['cta-complete','dgz9cdaz'],['upgrade-accept','crhwhuol'],['upgrade-decline','voyd1nmu']]) {
      if(target.startsWith('upgrade')) w.document.getElementById('cta-basic').click();
      w.document.getElementById(target).click();
      const checkout=new URL(redirects.pop());
      for(const [k,v] of new URLSearchParams(query)) assert.equal(checkout.searchParams.get(k),v);
      assert.equal(checkout.searchParams.get('off'),code);
      assert.equal(checkout.searchParams.get('checkoutMode'),'10');
      assert.equal(checkout.searchParams.has('email'),false);
      assert.equal(checkout.searchParams.has('token'),false);
      checkMetaES(w);
    }
    w.close();
    portal.close();
  }
});
