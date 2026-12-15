import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const base = new URL('../../public/es/bucomaxilo/', import.meta.url);
const file = path => readFileSync(new URL(path, base), 'utf8');
const offers = ['basico', 'completo', 'upgrade'].map(id => 'https://pay.hotmart.com/ESDEMO?off=' + id);
const page = 'https://odontolibrary.com/es/bucomaxilo/?utm_source=facebook&utm_campaign=atlas&utm_term=cirugia&fbclid=prueba&off=incorrecto&email=no';
function open(links, pixel = '123456789') {
  const dom = new JSDOM(file('index.html'), {url: page, runScripts: 'outside-only'});
  const {window: w} = dom;
  w.eval(file('ofertas.js'));
  if (links) {
    const config = {...w.ODONTO_CTBMF_ES, pixelId: pixel};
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
  w.eval(file('atlas.js'));
  w.eval(file('../../assets/ofertas/campanhas.js'));
  return w;
}

test('La página ES conserva las once secciones, el lector, las muestras y las dos galerías del original', async () => {
  const w = open([]);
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

test('Sin los tres destinos ES, solo hay avisos de lanzamiento, sin Pixel ni eventos de venta', () => {
  for(const links of [[],offers.slice(0,2),[offers[0],offers[0],offers[2]],
    [offers[0],offers[1],'https://pay.hotmart.com/Y108903735A?off=wa7e55c8'],
    [offers[0],offers[1],'https://pay.wiapy.com/test']]){
    const w = open(links);
    const d = w.document;
    assert.equal(d.body.dataset.sales,'preview');
    assert.equal(w.fbq,undefined);
    assert.equal(d.querySelectorAll('[data-checkout],a[href*="pay.hotmart.com"],script[src^="https:"]').length,0);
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

test('La edición ES sin Pixel asignado no usa el Pixel de otro producto', () => {
  const w = open(offers, '');
  assert.equal(w.fbq, undefined);
  assert.equal(w.document.querySelectorAll('script[src*="facebook.net"]').length,0);
  assert.equal(w.document.querySelectorAll('script[src*="cdn.utmify.com.br"]').length,1);
  w.close();
});

test('Hotmart ES con tres enlaces simulados conserva la atribución y envía USD al salir', () => {
  const w = open(offers), d = w.document;
  assert.equal(d.body.dataset.sales,'live');
  const queue = w.fbq.queue;
  assert.deepEqual(Array.from(queue, a => a[1]),['123456789','PageView','ViewContent']);
  assert.equal(d.querySelectorAll('script[src*="cdn.utmify.com.br"]').length,1);
  d.querySelector('#cta-basic').click();
  assert.ok(d.querySelector('#upgrade-dialog').open);
  assert.equal(queue.length,3);
  const expected = [['upgrade-decline','basico',14.90],['cta-complete','completo',24.90],['upgrade-accept','upgrade',19.90]];
  for (const [id,offer,total] of expected) {
    const link = d.getElementById(id);
    const params = new URL(link.href).searchParams;
    assert.deepEqual(params.getAll('off'),[offer]);
    assert.equal(params.get('checkoutMode'),'10');
    assert.equal(params.get('fbclid'),'prueba');
    assert.equal(params.get('utm_source'),'facebook');
    assert.equal(params.get('utm_campaign'),'atlas');
    assert.equal(params.has('email'),false);
    link.addEventListener('click', e=>e.preventDefault());
    link.click();
    const [,event,payload] = queue.at(-1);
    assert.equal(event,'InitiateCheckout');
    assert.equal(payload.value,total);
    assert.equal(payload.currency,'USD');
  }
  assert.equal(queue.length,6);
  w.close();
});
