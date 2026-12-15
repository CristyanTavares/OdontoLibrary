import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { edicoes } from '../scripts/edicoes.mjs';
import { ofertas } from '../scripts/ofertas.mjs';
import { guias } from '../scripts/guias.mjs';
import { funcoes } from '../scripts/acervo.mjs';

const root = new URL('../public/', import.meta.url);
const file = path => new URL('.'+path,root);
const read = path => readFileSync(file(path),'utf8').replaceAll('\r\n','\n');
const origin = 'https://odontolibrary.com';
const config = JSON.parse(read('/../vercel.json'));
const sitemap = [...read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
const md = readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.md')).map(f=>'/'+f.replaceAll('\\','/'));
const html = path=>path==='/'?'/index.html':path+'.html';
const links = str=>[...str.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map(m=>new URL(m[1]));
const offers = new Set(edicoes.map(e=>e[0]));

for (const [slug,oferta] of Object.entries(ofertas)) {
  test('oferta local, amostras e planos de '+slug,()=>{
    const path='/'+slug+'/', url=origin+path;
    const body=read(path+'index.html');
    assert.ok(offers.has(path) && sitemap.some(u=>u.href===url));
    assert.ok(config.headers.some(h=>h.source===path));
    assert.ok(config.redirects.some(r=>r.source===path.slice(0,-1) && r.destination===path));
    assert.ok(!config.rewrites.some(r=>[path,path+':path*'].includes(r.source)));
    assert.ok(read('/especialidades/'+slug+'.html').includes('href="'+path+'"'));
    assert.ok(body.includes('rel="canonical" href="'+url+'"'));
    assert.ok(body.includes('type="text/markdown" href="'+origin+'/edicoes/'+slug+'.md"'));
    assert.equal(body.match(/<h1\b/g)?.length,1);
    assert.doesNotMatch(body,/noindex|\.pdf\b|undefined|#checkout-|\[object Object\]/i);
    assert.equal(body.match(/data-book="atlas"/g)?.length,16);
    assert.equal(body.match(/data-book="bonus-\d"/g)?.length,6);
    for (const [,ref] of body.matchAll(/(?:src|href)="(\.\.\/[^"]+)"/g)) {
      assert.ok(existsSync(file(new URL(ref,url).pathname)),ref);
    }
    const product=JSON.parse(body.match(/application\/ld\+json">(.+)<\/script>/)[1])['@graph'].at(-1);
    assert.equal(product['@type'],'Product');
    assert.equal(product.url,url);
    assert.ok(existsSync(file(new URL(product.image).pathname)));
    assert.equal(product.offers.length,oferta.planos.length);
    const cards=body.split('<article class="plano ').slice(1);
    oferta.planos.forEach(({checkout,valor},i)=>{
      const card=cards[i].split('</article>')[0];
      assert.ok(card.includes(valor.toFixed(2).replace('.',',')));
      assert.equal(product.offers[i].price,valor.toFixed(2));
      assert.equal(product.offers[i].availability,'https://schema.org/'+(checkout?'InStock':'OutOfStock'));
      if(checkout) {
        assert.equal(new URL(checkout).hostname,'pay.wiapy.com');
        assert.ok(card.includes('href="'+checkout+'"'));
        assert.ok(card.includes('data-checkout="'+valor.toFixed(2)+'"'));
      } else {
        assert.doesNotMatch(card,/data-checkout|pay\./);
        assert.match(card,/href="\/\?topic=[^"]+#proximos"/);
      }
    });
  });
}

test('Endodontia BR oferece somente a coleção completa por R$ 27,90 em pagamento único',()=>{
  const body=read('/endodontia/index.html');
  const planos=ofertas.endodontia.planos;
  assert.equal(planos.length,1);
  assert.equal(planos[0].nome,'Coleção completa');
  assert.equal(planos[0].valor,27.90);
  assert.equal(body.match(/<article class="plano /g)?.length,1);
  assert.match(body,/Pagamento único/);
  assert.deepEqual([...body.matchAll(/data-checkout="([^"]+)"/g)].map(m=>m[1]),['27.90']);
  const texto=body.replace(/<[^>]+>/g,' ');
  const precos=[...texto.matchAll(/R\$\s*([\d.,]+)/g)].map(m=>m[1]);
  assert.deepEqual([...new Set(precos)],['27,90']);
});

test('catálogo regenera os mesmos arquivos',()=>{
  execFileSync(process.execPath,['scripts/gerar.mjs','--check'],{cwd:new URL('../',root)});
});
test('somente o domínio www redireciona permanentemente para o mesmo caminho no domínio principal',()=>{
  const rule=config.redirects[0];
  assert.equal(rule.source,'/:path*');
  assert.deepEqual(rule.has,[{type:'host',value:'www.odontolibrary.com'}]);
  assert.equal(rule.destination,origin+'/:path*');
  assert.equal(rule.permanent,true);
});
test('a home apresenta a editora e mantém o mesmo título nos cartões e nos dados estruturados',()=>{
  const body=read('/index.html');
  const title='OdontoLibrary | Atlas e Livros Ilustrados de Odontologia';
  assert.ok(body.includes('<title>'+title+'</title>'));
  assert.ok(body.includes('property="og:title" content="'+title+'"'));
  assert.ok(body.includes('name="twitter:title" content="'+title+'"'));
  const graph=JSON.parse(body.match(/application\/ld\+json">(.+)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(item=>item['@type']==='WebPage').name,title);
  for(const type of ['Organization','WebSite']){
    const item=graph.find(obj=>obj['@type']===type);
    assert.equal(item.name,'OdontoLibrary');
    assert.equal(item.url,origin+'/');
  }
  assert.match(body,/<h2 id="benefits-title"[^>]*>[^<]*OdontoLibrary/);
});
test('robots permite todas as páginas do mapa e preserva os recursos de renderização',()=>{
  const txt=read('/robots.txt');
  assert.match(txt,/^User-agent: \*$/m);
  assert.match(txt,/^Allow: \/$/m);
  assert.ok(txt.includes('Sitemap: '+origin+'/sitemap.xml'));
  const paths=[...sitemap.map(u=>u.pathname),...md,'/llms.txt','/llms-full.txt','/content.js','/app.js','/styles.css','/shared.js','/assets/marca.svg'];
  for(const [,rule] of txt.matchAll(/^Disallow: (.+)$/gm)) assert.ok(!paths.some(p=>p.startsWith(rule)));
  assert.ok(!config.rewrites.some(r=>r.source.startsWith('/especialidades/')));
  assert.match(read('/especialidade.html'),/noindex,follow/);
});
test('mapa usa URLs absolutas e consistentes com HTML, dados estruturados e Markdown',()=>{
  const routes=new Set(sitemap.map(u=>u.href));
  assert.equal(sitemap.length,routes.size);
  const titles=new Set();
  for(const u of sitemap){
    assert.equal(u.origin,origin);
    assert.equal(u.search+u.hash,'');
    if(offers.has(u.pathname)) continue;
    const body=read(html(u.pathname));
    assert.doesNotMatch(body,/noindex|nofollow/);
    assert.match(body,/<meta property="og:site_name" content="OdontoLibrary">/);
    assert.match(body,/<a class="brand" href="\/"[^>]*><img [^>]+>OdontoLibrary<\/a>/,u.href);
    assert.equal(body.match(/<h1\b/g)?.length,1,u.href);
    assert.equal(body.match(/rel="canonical"/g)?.length,1);
    assert.ok(body.includes('rel="canonical" href="'+u.href+'"'));
    const title=body.match(/<title>(.+)<\/title>/)[1];
    assert.ok(!titles.has(title)); titles.add(title);
    const alt=new URL(body.match(/type="text\/markdown" href="([^"]+)"/)[1]);
    assert.ok(md.includes(alt.pathname));
    const graph=JSON.parse(body.match(/application\/ld\+json">(.+)<\/script>/)[1])['@graph'];
    assert.equal(graph.at(-1).url,u.href);
    assert.ok(existsSync(file(new URL(graph.at(-1).image).pathname)));
    for(const [,href] of body.matchAll(/href="(\/[^"]*)"/g)){
      const path=href.split('#')[0];
      assert.ok(routes.has(origin+path)||offers.has(path)||existsSync(file(path)),path);
    }
  }
  for(const g of Object.values(guias)){
    const path='/guias/'+g.slug;
    assert.ok(routes.has(origin+path));
    for(const text of [read(html(path)),read(path+'.md')]){
      assert.ok(text.includes(g.resumo));
      assert.ok(g.fontes.length && g.fontes.every(([,href])=>text.includes(href)));
    }
  }
});
test('índice inclui todos os Markdown e não expõe dados privados, subpáginas de entrega ou campanhas',()=>{
  const index=read('/llms.txt'), full=read('/llms-full.txt');
  const paths=links(index).map(u=>u.pathname).filter(p=>p.endsWith('.md'));
  assert.deepEqual(paths.sort(),md.sort());
  for(const key of Object.keys(funcoes)) assert.ok(paths.includes('/funcoes/'+key+'.md'));
  for(const [path] of edicoes) {
    assert.ok(existsSync(file(path+'index.html')) || config.rewrites.some(rule=>rule.source===path));
    assert.ok(full.includes('('+origin+path+')'));
  }
  for(const path of md){
    const text=read(path);
    assert.equal(text.match(/^# /gm)?.length,1,path);
    assert.ok(text.length>500,path);
    assert.ok(full.includes(text.trim()),path);
    assert.doesNotMatch(text,/undefined|\[object Object\]|supabase\.co|utm_source|fbclid|pay\.(hotmart|wiapy)|\/gracias|\/obrigado|\/api\/|[\u0400-\u04FF]/i);
    for(const u of links(text)){
      if(u.origin!==origin||offers.has(u.pathname)) continue;
      if(existsSync(file(u.pathname))&&/\.(md|txt|xml)$/.test(u.pathname)) continue;
      const body=read(html(u.pathname));
      if(u.hash) assert.ok(body.includes('id="'+u.hash.slice(1)+'"'),u.href);
    }
  }
});
