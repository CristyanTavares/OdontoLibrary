import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { edicoes } from '../scripts/edicoes.mjs';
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
    assert.ok(config.rewrites.some(rule=>rule.source===path));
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
