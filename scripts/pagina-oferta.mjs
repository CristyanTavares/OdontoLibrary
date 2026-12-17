const raiz = '/assets/ofertas';
const numero = n => String(n).padStart(2, '0');
const preco = n => n.toFixed(2).replace('.', ',');
const linhas = (itens, render) => itens.map(render).join('\n      ');

export function paginaOferta({slug, oferta: o, produto, image, guia, esc}) {
  const pasta = raiz + '/' + slug;
  const planos = o.planos.length > 1;
  const vendido = o.planos.some(p => p.checkout);
  const total = o.amostras.length;
  const leitura = o.leitura;
  const alvo = o.amostras.find(([pagina]) => pagina === leitura.pagina);
  const linkOferta = planos ? 'Ver planos' : 'Quero a coleção';
  const aviso = completo => '/?topic=' + encodeURIComponent(produto.name[0]) +
    (slug==='protese'?'&amp;plan='+(completo?'completo':'basico'):'') + '#proximos';
  const logo = `<a class="brand" href="/" aria-label="OdontoLibrary, início"><img src="${pasta}/marca.svg" alt="OdontoLibrary" width="942" height="180"></a>`;

  function amostra([pagina, titulo], livro = 'atlas') {
    const src = `${pasta}/${livro}-${pagina}`;
    return `<a class="sample" data-book="${livro}" data-page="${pagina}" href="${src}.webp" aria-label="Ampliar ${esc(titulo)}, página ${pagina}">
        <img src="${src}-mini.webp" alt="" loading="lazy" width="360" height="510">
        <span>${esc(titulo)}</span><small>Pág. ${pagina} · Ampliar ↗</small>
      </a>`;
  }

  function capa(livro) {
    return `<span class="capa ${livro}">
        <img class="impressao" src="${pasta}/horizontal.svg" alt="" loading="lazy">
        <img class="folha" src="${pasta}/${livro}-1.webp" alt="" loading="lazy">
      </span>`;
  }

  function bonus([nome, qtd, texto, amostras], i) {
    const livro = 'bonus-' + (i+1);
    return `<article class="bonus">
        <div class="bonusTop"><span>BÔNUS ${numero(i+1)}</span>${qtd}</div>
        <div class="vitrine" aria-hidden="true">
          <img loading="lazy" class="paginaFundo" src="${pasta}/${livro}-${amostras[1][0]}-mini.webp" alt="">
          ${capa(livro)}
        </div>
        <div class="bonusBody"><h3>${nome}</h3><p>${texto}</p></div>
        <div class="bonusSamples">${linhas(amostras, item => amostra(item,livro))}</div>
      </article>`;
  }

  function plano({nome, valor, mapas, checkout}) {
    const completo = mapas === 120;
    const itens = completo ? [`120 mapas em ${o.modulos.length} módulos`, ...o.bonus.map(b => b[0])] :
      ['50 mapas essenciais de Prótese sobre Implantes', 'Fundamentos e principais componentes protéticos', 'Seleção digital sem os três bônus'];
    return `<article class="plano ${completo?'completo':'basico'}">
        <span class="eyebrow">${completo?'ATLAS + 3 BÔNUS':'SELEÇÃO ESSENCIAL'}</span>
        <h3>${nome}</h3>
        <ul>${linhas(itens, item => `<li>${item}</li>`)}</ul>
        <div class="preco"><small>R$</small> ${preco(valor)}</div>
        <p>Pagamento único · Edição digital em português</p>
        ${checkout ? `<a class="cta" data-checkout="${valor.toFixed(2)}" href="${esc(checkout)}">${completo?'Quero a coleção completa':'Quero o plano básico'} <span>→</span></a>
        <small>Compra pela Wiapy · 7 dias de garantia</small>` :
        `<a class="${completo?'cta':'ctaOutline'}" href="${aviso(completo)}">Avise-me no lançamento <span>→</span></a>
        <small>Venda em breve · Cadastro gratuito</small>`}
      </article>`;
  }

  const perguntas = [
    ['Para quem é este atlas?', o.para + '. Os mapas servem para acompanhar uma disciplina, rever temas antes de provas ou retomar conceitos entre atendimentos.'],
    ['Vou receber livros impressos?', 'A edição é digital, em PDF. As imagens dos livros ilustram a coleção. Você pode abrir os arquivos no celular, no tablet ou no computador e imprimir as páginas que quiser estudar.'],
    ['O que está incluído na coleção completa?', `O atlas traz 120 mapas em ${o.modulos.length} módulos. A coleção também inclui três PDFs complementares. Os 50 mapas de bolso fazem parte dos bônus e são separados dos 120 mapas do atlas.`],
    ...(planos ? [['Qual é a diferença entre os planos?', 'O básico reúne 50 mapas essenciais, sem os bônus. O completo reúne os 120 mapas e os três bônus. Os 50 mapas de bolso são um complemento em formato vertical.']] : []),
    ...(vendido ? [
      ['Como recebo o material?', 'Depois da confirmação do pagamento, você recebe as instruções de acesso pelo e-mail informado na compra. O pagamento é único e o acesso é vitalício.'],
      ['Qual é o prazo de garantia?', 'Você tem 7 dias após a compra para avaliar o material e solicitar o reembolso pela plataforma de pagamento.']
    ] : [['Como saber quando a edição estará disponível?', 'Selecione “Avise-me no lançamento”, preencha seu e-mail no formulário da OdontoLibrary e autorize o envio do aviso. O cadastro é gratuito.']]),
    ['Este material substitui a orientação clínica?', 'Os mapas são recursos de estudo. Para decisões de atendimento, consulte a bibliografia da disciplina e as diretrizes aplicáveis ao caso, com a orientação do profissional responsável.']
  ];

  return `<!doctype html>
<html lang="pt-BR" class="${slug}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${o.titulo}</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="preload" as="image" href="${image}" fetchpriority="high">
  <script defer src="${raiz}/campanhas.js"></script>
  <script defer src="${raiz}/leitor.js"></script>
</head>
<body data-product="${produto.id}">
<header class="topbar" id="inicio">
  ${logo}
  <nav class="nav" aria-label="Navegação da coleção">
    <a class="nav-link" href="#metodo">Pranchas visuais</a>
    <a class="nav-link" href="#amostras">Amostras</a>
    <a class="nav-link" href="#conteudo">${o.modulos.length} módulos</a>
    <a class="nav-link" href="#guias">3 bônus</a>
    <a class="nav-link" href="#perguntas">Dúvidas</a>
    <a class="headerLink" href="#oferta">${linkOferta} <span>↗</span></a>
  </nav>
</header>
<main class="site">
  <section class="hero">
    <div class="container">
      <div class="heroGrid">
        <div class="heroText">
          <span class="heroAudience">${o.para}</span>
          <h1>${o.chamada}, <em>${o.destaque}</em></h1>
        </div>
        <div class="heroDetails">
          <p class="heroLead">${o.introducao}</p>
          <div class="heroProof">
            <span><strong>120</strong> mapas no atlas</span>
            <span><strong>${o.modulos.length}</strong> módulos visuais</span>
            <span><strong>3</strong> bônus na coleção</span>
          </div>
          <a class="painLink" href="#oferta">${planos?'Comparar planos a partir de':'Coleção completa por'} R$ ${preco(o.planos[0].valor)} →</a>
        </div>
        <figure class="heroArt">
          <div class="heroMedia">
            <img class="heroImage" src="${image}" alt="${o.titulo} e os três bônus da coleção digital" width="1254" height="1254" fetchpriority="high">
            <img class="seal" src="${pasta}/selo.svg" alt="" width="600" height="600">
          </div>
          <figcaption>
            <a class="cta" href="#amostras">
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 6C9 3.5 5 3.5 2 4.5V19c3-1 7-1 10 1.5 3-2.5 7-2.5 10-1.5V4.5C19 3.5 15 3.5 12 6v14.5"/></svg>
              Folhear páginas reais do atlas <span>↓</span>
            </a>
            ${o.titulo} · Edição digital
          </figcaption>
        </figure>
      </div>
      <div class="benefitStrip">${linhas(o.faixa,(frase,i)=>`<span><b>${numero(i+1)}</b> ${frase}</span>`)}</div>
    </div>
  </section>

  <section class="section painSection">
    <div class="container painGrid">
      <div>
        <span class="eyebrow">Da sala de aula à clínica</span>
        <h2>${o.pergunta}<br><em>${o.convite}</em></h2>
        <p>${o.contexto}</p>
        <a class="painLink" href="#amostras">Ver a seleção de páginas →</a>
      </div>
      <div class="painCards">
        ${linhas(o.exemplos,([tag,titulo,texto])=>`<article><span>${tag}</span><h3>${titulo}</h3><p>${texto}</p></article>`)}
      </div>
    </div>
  </section>

  <section class="reading_section" id="metodo">
    <div class="reading_grid">
      <div class="reading_intro">
        <span class="reading_eyebrow">COMO LER UMA PRANCHA</span>
        <h2>${leitura.titulo} <em>${leitura.foco}</em></h2>
        <p>${leitura.texto}</p>
      </div>
      <figure class="reading_visual">
        <div class="reading_frameLabel"><span>PÁGINA REAL</span><span>AMPLIAR ↗</span></div>
        <a class="reading_zoomBtn" data-preview href="${pasta}/atlas-${leitura.pagina}.webp">
          <img src="${pasta}/atlas-${leitura.pagina}.webp" alt="Ampliar ${alvo[1]}" width="1090" height="1540" loading="lazy">
        </a>
        <figcaption><span>MÓDULO ${leitura.modulo}</span>${alvo[1]} · Página ${leitura.pagina}</figcaption>
      </figure>
      <ol class="reading_steps">
        ${linhas(leitura.passos,([titulo,texto],i)=>`<li><span class="reading_number">${numero(i+1)}</span><div><h3>${titulo}</h3><p>${texto}</p></div></li>`)}
      </ol>
      <a class="reading_link" href="#amostras">Folhear mais páginas do atlas <span>→</span></a>
    </div>
  </section>

  <section class="section" id="amostras">
    <div class="sectionHeading">
      <span class="eyebrow">Amostras da edição em português</span>
      <h2>Abra o atlas e <em>explore as ilustrações.</em></h2>
      <p>Folheie ${total} páginas selecionadas do PDF ou escolha um tema nas miniaturas. Toque em uma página para ampliar.</p>
    </div>
    <div class="container ebookPreview" id="leitor" hidden>
      <div class="ebookTopline"><span>${o.titulo.toUpperCase()}</span><small>${total} páginas de amostra</small></div>
      <div class="sample-book-stage">
        <button class="book-cover" id="abrir">
          <span class="book-cover-frame">${capa('atlas')}</span>
          <span class="cover-bottom">FOLHEAR AS PÁGINAS ↗</span>
        </button>
        <div class="book-spread" hidden></div>
        <button class="book-close" id="fechar" hidden>FECHAR LIVRO ×</button>
      </div>
      <div class="ebookControls">
        <button id="anterior" aria-label="Páginas anteriores" disabled>← <span>ANTERIOR</span></button>
        <div aria-live="polite"><strong id="contador">ATLAS</strong><small id="legenda">TOQUE PARA FOLHEAR</small></div>
        <button id="proxima" aria-label="Próximas páginas" disabled><span>PRÓXIMA</span> →</button>
      </div>
    </div>
    <div class="container galeria" aria-label="Páginas do atlas">
      ${linhas(o.amostras, item=>amostra(item))}
    </div>
    <div class="sectionCta"><a class="cta" href="#oferta">${linkOferta} <span>→</span></a></div>
  </section>

  <section class="section softSection" id="conteudo">
    <div class="sectionHeading">
      <span class="eyebrow">Sumário do atlas completo · ${o.modulos.length} módulos</span>
      <h2>${o.sumario}</h2>
      <p>Use os números dos mapas para localizar cada assunto na edição completa.</p>
    </div>
    <div class="container modulesGrid">
      ${linhas(o.modulos,([ultimo,titulo,desc],i)=>`<article class="moduleCard">
        <span class="moduleNum">${numero(i+1)}</span>
        <div><small>MAPAS ${numero(i ? o.modulos[i-1][0]+1 : 1)}–${numero(ultimo)}</small><h3>${titulo}</h3><p>${desc}</p></div>
      </article>`)}
    </div>
  </section>

  <section class="section" id="guias">
    <div class="sectionHeading">
      <span class="eyebrow">Coleção completa · 3 bônus</span>
      <h2>Uma segunda leitura, <em>com foco nos detalhes.</em></h2>
      <p>Abra as amostras de cada PDF para ver as comparações e os mapas de bolso.</p>
    </div>
    <div class="container guidesGrid">
      ${linhas(o.bonus,bonus)}
    </div>
  </section>

  <section class="section oferta" id="oferta">
    <div class="sectionHeading">
      <span class="eyebrow">${o.titulo}</span>
      <h2>${planos?'Escolha como quer estudar':'O atlas e os três bônus em uma coleção'}</h2>
      <p>${vendido?'Acesso vitalício no celular, tablet e computador.':'Os planos em português estão em preparação. Cadastre seu e-mail para receber o aviso de lançamento.'}</p>
    </div>
    <div class="container planos">${planos?'':`
      <img class="avulso" src="${produto.coverImage}" loading="lazy" alt="${o.titulo}" width="900" height="900">`}
      ${linhas(o.planos,plano)}
    </div>
  </section>

  <section class="section" id="perguntas">
    <div class="container faqGrid">
      <div>
        <span class="eyebrow">Dúvidas frequentes</span>
        <h2>Antes de escolher <em>seu material</em></h2>
        <a class="painLink" href="#oferta">${linkOferta} ↑</a>
      </div>
      <div>${linhas(perguntas,([q,a])=>`<details class="faqItem"><summary>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`)}</div>
    </div>
  </section>
</main>
<footer class="footer">
  <div class="container">
    ${logo}
    <p>${o.titulo} · Volume 1</p>
    <div class="footerLine"><a href="/especialidades">Acervo completo</a><a href="/especialidades/${slug}">Ver especialidade</a><a href="${guia}">Guia de estudo gratuito</a><a href="#inicio">Voltar ao início ↑</a></div>
    <small>© OdontoLibrary · Material digital para fins educacionais. A leitura não substitui avaliação clínica individual, supervisão profissional ou diretrizes oficiais.</small>
  </div>
</footer>

<dialog id="zoom" aria-labelledby="titulo-amostra">
  <header><img src="${pasta}/horizontal.svg" alt="OdontoLibrary" width="140" height="20"><strong id="titulo-amostra" aria-live="polite"></strong><button aria-label="Fechar amostra" id="sair" autofocus>×</button></header>
  <div class="rolagem"><button id="ampliar" aria-label="Ampliar imagem" aria-pressed="false"><img alt="" id="imagem"></button></div>
  <div class="zoomNav"><button id="voltar" aria-label="Amostra anterior">←</button><span id="posicao"></span><button id="avancar" aria-label="Próxima amostra">→</button></div>
</dialog>
</body>
</html>`;
}
