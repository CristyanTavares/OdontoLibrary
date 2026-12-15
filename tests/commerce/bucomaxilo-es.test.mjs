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
  w.eval(file('atlas.js'));
  w.eval(file('../../assets/ofertas/campanhas.js'));
  return w;
}

test('El catálogo ES abre la página local y todas las muestras existen', () => {
  const w = open([]);
  const d = w.document;
  assert.match(file('../../content.js'),/es: '\/es\/bucomaxilo\/'/);
  assert.equal(d.documentElement.lang,'es-419');
  assert.equal(d.querySelectorAll('[data-page]').length,16);
  assert.equal(d.querySelectorAll('.guideArt').length,3);
  for(const el of d.querySelectorAll('[src],[href^="muestras/"],link[rel=stylesheet]')){
    const name = el.getAttribute('src') || el.getAttribute('href');
    assert.ok(existsSync(new URL(name,base)),name);
  }
  d.querySelector('#next').click();
  assert.equal(d.querySelector('.spread:not([hidden]) a').dataset.page,'4');
  d.querySelector('.spread:not([hidden]) a').click();
  assert.match(d.querySelector('#page').src,/atlas-4\.webp$/);
  d.querySelector('#forward').click();
  assert.match(d.querySelector('#page').src,/atlas-5\.webp$/);
  d.querySelector('#viewer [data-close]').click();
  assert.equal(d.querySelector('#viewer').open,false);
  w.close();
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
    for (const button of d.querySelectorAll('.plans a')) {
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
  d.querySelector('#basic').click();
  assert.ok(d.querySelector('#upgrade').open);
  assert.equal(queue.length,3);
  const expected = [['decline','basico',14.90],['complete','completo',24.90],['accept','upgrade',19.90]];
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
