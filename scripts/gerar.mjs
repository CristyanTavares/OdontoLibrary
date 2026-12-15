// node scripts/gerar.mjs [--check] | Sem dependências externas.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { edicao, aviso, guias } from './guias.mjs';
import { leituras, planos, funcoes } from './acervo.mjs';
import { edicoes } from './edicoes.mjs';
import { ofertas } from './ofertas.mjs';
import { paginaOferta } from './pagina-oferta.mjs';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const read = file => readFileSync(resolve(root, file), 'utf8').replace(/\r\n/g, '\n');
const { specialties, products, profiles, upcoming, faqItems } = runInNewContext(
  read('content.js') + '\n;({specialties,products,profiles,upcoming,faqItems})'
);
const base = 'https://odontolibrary.com';
const pt = item => item[0];
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link = (name,path) => `[${name}](${path.startsWith('/') ? base+path : path})`;
const list = items => items.map(x => '- ' + x).join('\n');
const specUrl = s => '/especialidades/' + s.slug;
const guideUrl = g => '/guias/' + g.slug;
const productsOf = s => products.filter(p => p.specialtyId === s.id).sort((a,b)=>a.volume-b.volume);
const area = id => specialties.find(s => s.id === id);
const title = id => pt(products.find(p=>p.id===id).name);
const volumeUrl = p => specUrl(area(p.specialtyId)) + '#volume-' + p.id;
const book = p => '/livros/' + p.id + '.md';
const offerMd = path => '/edicoes/' + path.slice(1,-1).replaceAll('/','-') + '.md';
const editions = p => edicoes.filter(([,id])=>id === p.id);
const status = p => p.status === 'upcoming' ? 'Em breve no catálogo' :
  editions(p).length ? 'Com página de apresentação' : 'Cadastrado, com página de oferta em preparação no portal';
const docs = new Map();
const files = new Map();
const pages = new Set();
const put = (path,body) => {
  if (files.has(path) || !/^\/[a-z0-9./-]+$/.test(path) || path.includes('..')) throw Error(path);
  files.set(path,body.trim()+'\n');
};
function doc(group,path,name,route,blocks,language='pt-BR') {
  docs.set(path,{group,name});
  const label = {'pt-BR':'Página da OdontoLibrary', en:'OdontoLibrary page', es:'Página de OdontoLibrary', it:'Pagina OdontoLibrary'}[language];
  put(path, ['# '+name,link(label,route)+' · '+language, ...blocks,
    link('OdontoLibrary • llms.txt','/llms.txt')].filter(Boolean).join('\n\n'));
}
const specLinks = list(specialties.map(s=>link(pt(s.name),specUrl(s))+' — '+pt(s.tagline)));
const guideLinks = list(Object.values(guias).map(g=>link(g.titulo,guideUrl(g))+' — '+g.descricao));
const roadmap = list(upcoming.map(u=>pt(u.name)+' — '+pt(u.focus)));
const profileLinks = list(profiles.map(p=>link(pt(p.label),'/perfis/'+p.id+'.md')+' — '+planos[p.id][0]));
const bookLinks = ps => list(ps.map(p=>link(pt(p.name),book(p))+' — '+status(p)+'. '+pt(p.stageLabel)+'.'));
const offerLinks = entries => list(entries.map(([path,,,label])=>link(label,path)+' · '+link('Markdown',offerMd(path))));
const faq = faqItems.map(f=>'### '+pt(f.q)+'\n\n'+pt(f.a)).join('\n\n');
const profileName = 'Seletor por perfil de estudo';
const helper = key=>link(funcoes[key][1],'/funcoes/'+key+'.md');
const featureLinks = keys => list(keys.map(helper));

doc('Portal','/index.md','OdontoLibrary • Biblioteca digital de odontologia','/',[
  'A OdontoLibrary publica atlas e guias ilustrados de odontologia para graduação, clínica geral, residência e revisão para provas. O acervo permite comparar coleções por especialidade, identificar a proposta de cada volume e consultar amostras das edições.',
  '## Qual assunto você quer entender hoje?',guideLinks,
  '## Em qual área está a sua dúvida?',specLinks,
  '## Como escolher um material para a próxima aula?',
  'Em vez de começar pelo número de páginas, escreva uma pergunta. Se o objetivo for reconhecer uma estrutura, compare duas vistas de uma prancha. Se for apresentar um caso, escolha o volume pelo cenário abordado. Para uma prova, confira antes o programa e a bibliografia da disciplina.',
  profileLinks,'## Destaques da página inicial',bookLinks(products.filter(p=>p.featured).sort((a,b)=>a.releaseOrder-b.releaseOrder)),
  '## Próximas áreas da editora',roadmap,
  '## Perguntas frequentes',faq,'## Como usar a biblioteca',featureLinks(Object.keys(funcoes)),aviso
]);
doc('Portal','/especialidades.md','Especialidades odontológicas e volumes da OdontoLibrary','/especialidades',[
  'O catálogo agrupa as obras por disciplina. A busca também aceita termos como “trauma”, “pilar”, “canal” ou “vol 2”. Use os filtros para alternar entre áreas disponíveis e previstas.',
  '## Qual especialidade abrir?',specLinks,...specialties.flatMap(s=>['## '+pt(s.name),bookLinks(productsOf(s)),link('Ver a especialidade',specUrl(s))]),
  '## Em produção',roadmap,'## Páginas de apresentação por idioma',offerLinks(edicoes),
  '## Busca e navegação',featureLinks(['busca','filtros','volumes','amostras','idiomas','avisos'])
]);
doc('Portal','/guias.md','Guias abertos de odontologia','/guias',[
  'Estes guias gratuitos em português são leituras autônomas com uma pergunta central, um exemplo comentado, um exercício de revisão e fontes para consulta. Cada texto está disponível em HTML e Markdown.',
  '## Escolha uma pergunta de estudo',guideLinks,
  '## Como usar em uma sessão de revisão',
  'Responda à pergunta do título antes de ler. Compare sua explicação com o exemplo e anote qual detalhe alterou sua resposta. Feche a página, faça o teste de leitura e indique qual fonte consultaria em seguida.',
  '## Materiais para aprofundar',specLinks,aviso
]);
for (const s of specialties) {
  const g=guias[s.id], ps=productsOf(s);
  doc('Especialidades',specUrl(s)+'.md',pt(s.name)+' • Acervo OdontoLibrary',specUrl(s),[
    pt(s.tagline),'## Uma pergunta que faz diferença na revisão',link(g.titulo,guideUrl(g)),g.resumo,
    '## Como escolher a obra',...ps.flatMap(p=>[
      '### '+pt(p.name),leituras[p.id][1], 'Público da obra — '+pt(p.idealFor),
      list(p.highlights.map(pt)), status(p)+'. '+link('Ficha do volume',book(p))+' · '+link('Abrir no catálogo',volumeUrl(p))
    ]),
    '## Roteiro de estudo',leituras[ps[0].id][2],
    editions(ps[0]).length && '## Edições relacionadas',offerLinks(ps.flatMap(editions)),
    '## Continue explorando',featureLinks(['perfis','favoritos','sugestoes']),aviso
  ]);
  doc('Guias de estudo',guideUrl(g)+'.md',g.titulo,guideUrl(g),[
    'OdontoLibrary · '+pt(s.name)+' · Edição de '+edicao,g.resumo,
    ...g.blocos.flatMap(([heading,...paragraphs])=>['## '+heading,...paragraphs]),
    '## Referências para aprofundar',list(g.fontes.map(([name,url])=>link(name,url))),
    '## Obras relacionadas',bookLinks(ps),link('Catálogo de '+pt(s.name),specUrl(s)),aviso
  ]);
}
for (const p of products) {
  const [question,intro,task,compare]=leituras[p.id], g=guias[p.specialtyId];
  const langs=[...new Set([...p.languagesAvailable,...editions(p).map(e=>e[2].toUpperCase())])];
  doc('Livros e volumes',book(p),pt(p.name),volumeUrl(p),[
    pt(p.subtitle)+'. '+status(p)+'.','## '+question,intro,
    '## Para quem foi elaborado?',pt(p.idealFor),'## O que a ficha informa?',
    list([...p.specs.map(pt),'Idiomas indicados — '+langs.join(', ')]),
    '## Temas em destaque',list(p.highlights.map(pt)),'## Como revisar este tema?',task,
    '## Como comparar as opções?',compare,
    '## Onde encontrar a edição?',editions(p).length ? offerLinks(editions(p)) :
      'A ficha do portal ainda não tem link direto para esta oferta. '+link('Registrar interesse no tema','/#proximos')+'.',
    '## Leitura aberta',link(g.titulo,guideUrl(g)),g.resumo,
    link('Ver a especialidade',specUrl(area(p.specialtyId)))+' · '+helper('acesso'),aviso
  ]);
}
for (const p of profiles) {
  const [question,plan,example]=planos[p.id];
  doc('Perfis de estudo','/perfis/'+p.id+'.md',pt(p.label)+' • Plano de revisão em odontologia','/#seu-momento',[
    '## '+question,plan,'## Seleção da editora para este perfil',
    ...p.recommendations.flatMap(r=>['### '+link(title(r.productId),'/livros/'+r.productId+'.md'),pt(r.reason)]),
    '## Exercício de revisão',example,'## Perguntas para praticar',
    list([...new Set(p.recommendations.map(r=>guias[products.find(v=>v.id===r.productId).specialtyId]))].map(g=>link(g.titulo,guideUrl(g)))),
    helper('perfis')+' · '+helper('favoritos'),aviso
  ]);
}
for (const [key,[route,name,summary,steps,note]] of Object.entries(funcoes)) {
  const extra = {
    faq:['## Respostas da editora',faq], proximos:['## Temas anunciados',roadmap],
    perfis:['## '+profileName,profileLinks], volumes:['## Trilogia de CTBMF',bookLinks(productsOf(area('bucomaxilofacial')))],
    lancamentos:['## Obras em destaque',bookLinks(products.filter(p=>p.featured).sort((a,b)=>a.releaseOrder-b.releaseOrder))],
    idiomas:['## Páginas por idioma',offerLinks(edicoes)], beneficios:['## Exercícios abertos',guideLinks],
    navegacao:['## Áreas do acervo',specLinks]
  }[key] || [];
  doc('Funções do portal','/funcoes/'+key+'.md',name,route,[
    summary,'## Como usar',steps,'## O que vale conferir',note,...extra,
    '## Consulte também',link('Acervo','/especialidades')+' · '+link('Guias abertos','/guias')+' · '+link('Perguntas frequentes','/#faq')
  ]);
}
for (const [path,id,lang,name,intro,q1,a1,q2,a2] of edicoes) {
  const p = products.find(item=>item.id===id), g=guias[p.specialtyId];
  const [related,notice] = {
    'pt-BR':['Leitura aberta e ficha da obra',aviso],
    en:['Related resources in Portuguese','For dental education. Individual care requires a professional assessment.'],
    es:['Recursos relacionados en portugués','Material educativo. La atención individual requiere una evaluación profesional.'],
    it:['Risorse correlate in portoghese','Materiale didattico. Le decisioni sul singolo caso richiedono una valutazione professionale.']
  }[lang];
  doc('Edições por idioma',offerMd(path),name,path,[
    intro,'## '+q1,a1,'## '+q2,a2,'## '+related,link(g.titulo,guideUrl(g))+' · '+link(pt(p.name),book(p)),notice
  ],lang);
}
put('/llms.txt',[
  '# OdontoLibrary',
  '> Editora digital de odontologia. Guias de estudo com referências, catálogo de especialidades, fichas de volumes e ajuda do portal. Conteúdo predominantemente em português do Brasil, com páginas de edições também em inglês, espanhol e italiano.',
  'As fichas informam o estado editorial dos títulos. As condições comerciais são as da oferta vigente. Os guias são educacionais e não substituem a avaliação clínica.',
  ...[...new Set([...docs.values()].map(d=>d.group))].flatMap(group=>[
    '## '+group,list([...docs].filter(([,d])=>d.group===group).map(([path,d])=>link(d.name,path)))
  ]),'## Optional',list([link('Acervo textual consolidado','/llms-full.txt'),link('Mapa de páginas HTML','/sitemap.xml')])
].join('\n\n'));
put('/llms-full.txt',[...docs.keys()].map(path=>files.get(path).trim()).join('\n\n---\n\n'));

const org={'@type':'Organization','@id':base+'/#editora',name:'OdontoLibrary',url:base+'/',logo:base+'/assets/marca.svg'};
const site={'@type':'WebSite','@id':base+'/#site',name:'OdontoLibrary',url:base+'/',publisher:{'@id':org['@id']}};
// O cabeçalho interativo substitui este link quando shared.js carrega.
const brandHeader=`      <header class="top">
        <nav class="head-inner" aria-label="Navegação principal">
          <a class="brand" href="/" aria-label="${site.name} · Início"><img src="/assets/marca.svg" width="80" height="60" alt="">${site.name}</a>
        </nav>
      </header>`;
function page(path,source,name,description,opts={}) {
  const url=base+path, md=opts.oferta?offerMd(path):path==='/'?'/index.md':path+'.md', image=base+(opts.image||'/assets/art/livro-desktop.webp');
  if(!docs.has(md)) throw Error('Sem Markdown '+path);
  const type=opts.guide?'Article':opts.oferta?'Product':path==='/'?'WebPage':'CollectionPage';
  const title=path==='/' ? site.name+' | '+name : name+' | '+site.name;
  const schema={'@type':type,'@id':url+'#conteudo',name:path==='/'?title:name,description,url,image,inLanguage:'pt-BR',
    isPartOf:{'@id':site['@id']},publisher:{'@id':org['@id']}};
  if(opts.guide) Object.assign(schema,{headline:name,author:{'@id':org['@id']},datePublished:edicao,
    citation:opts.guide.fontes.map(f=>f[1]),mainEntityOfPage:url});
  if(opts.oferta) {
    schema.brand={'@id':org['@id']};
    schema.offers=opts.oferta.planos.map(p=>({
      '@type':'Offer',name:p.nome,url:url+'#oferta',price:p.valor.toFixed(2),priceCurrency:'BRL',
      availability:'https://schema.org/'+(p.checkout?'InStock':'OutOfStock')
    }));
  }
  if(opts.items) schema.mainEntity={'@type':'ItemList',itemListElement:opts.items.map(([label,route],i)=>({
    '@type':'ListItem',position:i+1,name:label,url:base+route
  }))};
  const head=`<title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" type="text/markdown" href="${base+md}">
  <link rel="describedby" type="text/plain" href="${base}/llms.txt">
  <meta property="og:type" content="${opts.guide?'article':'website'}">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:locale" content="pt_BR">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${image}">
  <link rel="stylesheet" href="${opts.oferta?'/assets/ofertas/estilo.css':'/guias.css'}">
  <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[org,site,schema]}).replaceAll('<','\\u003c')}</script>`;
  const html=source.replace('  <meta name="robots" content="noindex,follow">\n','')
    .replace(/  (?:<meta name="description"|<title>)[\s\S]*?(?=  <link rel="icon")/,()=> '  '+head+'\n');
  if(!html.includes(head)) throw Error('Cabeçalho inesperado '+path);
  pages.add(path);
  // As ofertas ficam um nível abaixo da raiz. Caminhos relativos também permitem revisão local.
  if(opts.oferta) put(path+'index.html',html.replace(/(href|src)="\/(assets\/|favicon\.svg)/g,'$1="../$2'));
  else put(path==='/'?'/index.html':path+'.html',mount(html,'site-header',brandHeader,'    '));
}
function mount(source,id,markup,indent='        ') {
  const re=new RegExp('(<div id="'+id+'"[^>]*>)[\\s\\S]*?</div>');
  if(!re.test(source) || markup.includes('</div>')) throw Error('Contêiner inválido '+id);
  return source.replace(re,(_,open)=>open+'\n'+markup+'\n'+indent+'</div>');
}
const areaList = specialties.map(s=>[pt(s.name),specUrl(s)]);
const a = (label,path) => `<a href="${esc(path)}">${esc(label)}</a>`;
const strip = (name,href) => `<aside class="study-strip" lang="pt-BR">${a(name,href)}</aside>`;
function studyLink(source) {
  const html=source.replace(/\s*<aside class="study-strip".*?<\/aside>/g,'');
  return html.replace('    </main>','      '+strip('Guias abertos de odontologia · Perguntas, exercícios e referências →','/guias')+'\n    </main>');
}
let home=mount(read('index.html'),'home-specialties-tiles',specialties.map(s=>
  `          <a class="tile ${s.theme}" href="${specUrl(s)}"><img src="${s.artImage}" alt="" loading="lazy"><span>${esc(pt(s.shortName))}</span></a>`).join('\n'));
home=mount(home,'faq-list',faqItems.map(f=>`          <details class="faq-item"><summary>${esc(pt(f.q))}</summary><p>${esc(pt(f.a))}</p></details>`).join('\n'));
page('/',studyLink(home),'Atlas e Livros Ilustrados de Odontologia',
  'A OdontoLibrary é uma editora de odontologia. Explore atlas e livros ilustrados por especialidade, veja amostras e acesse guias de estudo gratuitos.');
let catalog=mount(read('especialidades.html'),'specialties-catalog-grid',specialties.map(s=>
  `          <article><h3>${a(pt(s.name),specUrl(s))}</h3><p>${esc(pt(s.tagline))}</p></article>`).join('\n'));
page('/especialidades',studyLink(catalog),'Especialidades odontológicas e livros por volume',
  'Compare as coleções por tema, público e idioma. Encontre os volumes de CTBMF, Endodontia, Odontopediatria e Prótese sobre Implantes.',{items:areaList});
const template=read('especialidade.html');
const shell = content => template.replace('data-page="specialty"','data-page="guide"')
  .replace('<div id="specialty-view"></div>',content);
const crumb = current => `<nav class="breadcrumb" aria-label="Caminho">${a('Início','/')} / ${current?a('Guias','/guias')+' / ':''}<span aria-current="page">${esc(current||'Guias')}</span></nav>`;
const cards = specialties.map((s,i)=>{
  const g=guias[s.id];
  return `<a class="study-card" href="${guideUrl(g)}">
      <img src="${s.artImage}" width="130" height="130" alt="">
      <span class="study-label">0${i+1} · ${esc(pt(s.name))}</span>
      <h2>${esc(g.titulo)}</h2><p>${esc(g.descricao)}</p><strong>Ler guia →</strong></a>`;
}).join('\n');
page('/guias',shell(`<section class="study" lang="pt-BR">
    ${crumb()}
    <p class="study-label">OdontoLibrary · Leitura aberta</p>
    <h1>Guias de estudo em odontologia</h1>
    <p class="study-intro">Escolha uma pergunta. Antes de abrir o guia, tente respondê-la. Depois, compare seu raciocínio com o exemplo e faça o exercício no fim da leitura.</p>
    <div class="study-cards">${cards}</div>
    <p class="study-tools">${a('Explorar livros','/especialidades')} · ${a('Índice em Markdown','/guias.md')} · ${a('Todos os arquivos de leitura','/llms.txt')}</p>
  </section>`),'Guias de estudo em odontologia',
  'Responda a perguntas de anatomia, cirurgia, odontopediatria e prótese com exemplos comentados, exercícios e referências. Leitura gratuita da OdontoLibrary.',
  {items:Object.values(guias).map(g=>[g.titulo,guideUrl(g)])});
for (const s of specialties) {
  const ps=productsOf(s), g=guias[s.id], name=pt(s.name);
  const summary=ps.map(p=>`<article id="volume-${p.id}">
          <h2>${esc(pt(p.name))}</h2><p>${esc(pt(p.subtitle))}</p><p>${esc(pt(p.idealFor))}</p>
          <ul>${p.highlights.map(h=>'<li>'+esc(pt(h))+'</li>').join('')}</ul>
          <p>${esc(status(p))}. ${editions(p).map(([path,,,label])=>a(label,path)).join(' · ')}</p>
        </article>`).join('\n');
  const html=template.replace('data-page="specialty"',`data-page="specialty" data-specialty="${s.slug}"`)
    .replace('<div id="specialty-view"></div>',`<div id="specialty-view">
        <section class="study">
          ${a('Todas as especialidades','/especialidades')}<h1>${esc(name)}</h1><p>${esc(pt(s.tagline))}</p>
          ${summary}
        </section>
      </div>
      ${strip('Guia aberto · '+g.titulo+' →',guideUrl(g))}`);
  page(specUrl(s),html,name,
    pt(s.tagline)+' Confira os temas, o público e as edições da OdontoLibrary.',{
      items:ps.map(p=>[pt(p.name),volumeUrl(p)]),image:s.artImage
    });
  const sections=g.blocos.map(([question,...body])=>`<section><h2>${esc(question)}</h2>
      ${body.map(b=>'<p>'+esc(b)+'</p>').join('\n      ')}</section>`).join('\n    ');
  page(guideUrl(g),shell(`<article class="study study-article" lang="pt-BR">
    ${crumb(name)}
    <p class="study-label">Guia de estudo · ${esc(name)}</p>
    <h1>${esc(g.titulo)}</h1>
    <p class="study-byline">OdontoLibrary · <time datetime="${edicao}">${edicao.split('-').reverse().join('/')}</time></p>
    <p class="study-answer">${esc(g.resumo)}</p>
    ${sections}
    <section class="study-sources"><h2>Referências para aprofundar</h2>
      <ul>${g.fontes.map(([label,path])=>'<li>'+a(label,path)+'</li>').join('')}</ul>
      <p>${esc(aviso)}</p></section>
    <p class="study-tools">${a('Livros de '+name,specUrl(s))} · ${a('Outros guias','/guias')} · ${a('Ler em Markdown',guideUrl(g)+'.md')}</p>
  </article>`),g.titulo,g.descricao,{guide:g,image:s.artImage});
}
for (const [slug,oferta] of Object.entries(ofertas)) {
  const path='/'+slug+'/';
  const produto=products.find(p=>p.lpUrl?.pt===path && p.specialtyId===slug);
  if (!produto) throw Error('Link da oferta desatualizado '+path);
  const image='/assets/ofertas/'+slug+'/colecao.webp';
  const html=paginaOferta({slug,oferta,produto,image,guia:guideUrl(guias[slug]),esc});
  page(path,html,oferta.titulo,oferta.descricao,{oferta,image});
}
// As edições internacionais de Endodontia ainda apontam o canonical para a raiz.
const mapRoutes=[...pages,...edicoes.filter(([path,id])=>!pages.has(path) && id!=='endodontia-vol-1').map(([path])=>path)];
put('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${mapRoutes.map(path=>`  <url><loc>${esc(base+path)}</loc></url>`).join('\n')}
</urlset>`);

for(const [url,body] of files) {
  const target=resolve(root,url.slice(1));
  if(process.argv.includes('--check')) {
    if(!existsSync(target) || read(url.slice(1))!==body) throw Error('Arquivo desatualizado '+url);
  } else {
    mkdirSync(dirname(target),{recursive:true});
    if(!existsSync(target) || read(url.slice(1))!==body) writeFileSync(target,body);
  }
}
console.log(`${docs.size} arquivos Markdown, ${pages.size} páginas HTML e ${mapRoutes.length} URLs no sitemap.`);
