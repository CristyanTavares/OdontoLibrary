import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const config=JSON.parse(readFileSync(new URL('../../vercel.json',import.meta.url),'utf8'));
const main='/bucomaxilo/volume-2/';
const next=main+'continuar/';
test('Pós-compra BR tem destinos com barra final antes da regra geral de Bucomaxilo',()=>{
  const fallback=config.rewrites.findIndex(r=>r.source==='/bucomaxilo/:path*');
  assert.ok(fallback>=0);
  for(const path of [main,next]){
    const i=config.rewrites.findIndex(r=>r.source===path);
    assert.ok(i>=0 && i<fallback);
    const dest=new URL(config.rewrites[i].destination);
    assert.equal(dest.origin,'https://ctbmf.vercel.app');
    assert.equal(dest.pathname,path.slice('/bucomaxilo'.length));
    assert.equal(dest.search,'');
    assert.ok(!config.redirects.some(r=>r.source===path));
    const asset=new URL(path===main?'../assets/js/volume-2.js':'../../assets/js/volume-2.js',
      'https://odontolibrary.com'+path);
    assert.equal(asset.pathname,'/bucomaxilo/assets/js/volume-2.js');
  }
});
test('Recusa sem JavaScript e URLs sem barra chegam à rota canônica do Vol. 2',()=>{
  for(const [source,destination] of [[main.slice(0,-1),main],[next.slice(0,-1),next],
    ['/volume-2/continuar/',next],['/volume-2/continuar',next]]) {
    const rules=config.redirects.filter(r=>r.source===source);
    assert.equal(rules.length,1);
    assert.equal(rules[0].destination,destination);
    assert.equal(rules[0].permanent,false);
  }
});
