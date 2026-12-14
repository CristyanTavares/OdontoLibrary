# OdontoLibrary

Site editorial da **OdontoLibrary** preparado para arquitetura multi-páginas, construído em **HTML, CSS e JavaScript puros** (zero frameworks, zero bundler, zero dependências externas), pronto para prévia local (`http://` ou `file://`) e hospedagem estática na **Vercel**.

## Estrutura do projeto

| Arquivo / Pasta | Função |
| --- | --- |
| `public/index.html` | Home completa: cabeçalho, abertura animada, hero, especialidades, carrossel de lançamentos, benefícios, trilhas, próximos lançamentos + sugestão, acesso completo + FAQ, rodapé e modal do acervo/leitor. |
| `public/content.js` | Configuração central (`siteConfig`), traduções nos 3 idiomas (`pt`, `es`, `en`), catálogo (`books`), lançamentos, trilhas (`tracks`), roadmap (`upcoming`), chips de sugestão e FAQ (`faqItems`). |
| `public/styles.css` | Identidade visual (`--ink`, `--blue`, tons pastel), fontes locais Poppins e Inter, sistema de unidades (`--canvas`, `--unit`, `--gutter`, `--phone`), responsividade completa, abertura, carrossel full-bleed, novas seções e leitor com zoom/arraste. |
| `public/app.js` | Regra multi-páginas da abertura, idioma sincronizado, busca, favoritos locais, carrossel com swipe/teclado/autoplay pausável, arraste (drag-to-pan) no leitor ampliado, formulário de sugestões e rastreamento de ofertas (`buildOfferUrl` e `trackEvent`). |
| `vercel.json` | Configuração estática da Vercel (`outputDirectory: "public"`, `cleanUrls`, `trailingSlash`, cache imutável de fontes/artes, headers de segurança e `rewrites` prontos para LPs no mesmo domínio). Apenas `public/` é publicado no domínio. |
| `public/assets/art/` | Avatar animado em WebP, pose inicial e ilustrações do hero. |
| `public/assets/art/especialidades/` | Imagens transparentes dos cartões e miniaturas do acervo (`<id-do-livro>.webp`) e retrato de “Por onde começar?” (`avatar.webp`). |
| `public/assets/amostras/` | Páginas reais de amostra em WebP usadas no modal, no leitor e na composição visual do carrossel. |
| `public/assets/fonts/` | Fontes locais Poppins e Inter (`.woff`) com licenças OFL. |
| `public/assets/marca.svg` | Símbolo vetorial da marca OdontoLibrary. |

## Seções da Home (`index.html`)

1. **Hero (`#inicio`):** composição dedicada para celular e desktop, com atalhos para o acervo e amostra.
2. **Especialidades (`#especialidades`):** no desktop, grade equilibrada de **4 colunas** (Endodontia, Cirurgia, Prótese e Odontopediatria) na primeira linha e o card horizontal **"Por onde começar?"** em largura total abaixo; no celular e no tablet em retrato, grade 2×2 preservada.
3. **Últimos lançamentos (`#lancamentos`):** carrossel hero **full-bleed** (de canto a canto da tela) alimentado dinamicamente por `content.js`, com swipe nativo (`scroll-snap`), setas no desktop, indicadores clicáveis, contador (`01 / 04`), navegação por teclado e composição automática usando a miniatura e duas páginas reais das amostras.
4. **Como a OdontoLibrary ajuda no estudo (`#beneficios`):** 4 pilares visuais (Aprendizado visual, Consulta rápida, Sua estante pessoal e Conforto em qualquer tela).
5. **Trilhas por objetivo de estudo (`#trilhas`):** 3 trilhas por momento do curso conectadas diretamente aos livros do acervo e com CTA rastreado.
6. **Próximos lançamentos (`#proximos`):** roadmap de especialidades em produção + formulário acolhedor com chips rápidos, validação amigável, persistência local (`odonto.suggestions`), suporte a POST JSON e fallback opcional de WhatsApp.
7. **Acesso completo + FAQ (`#acesso-completo` e `#faq`):** comparativo entre material avulso e Combo Acervo Completo na Hotmart, seguido de 5 perguntas frequentes com `<details>/<summary>` nativos.
8. **Rodapé (`<footer>`):** estrutura reutilizável para páginas internas futuras, com navegação, botão **Rever abertura**, seletor de idioma sincronizado, link condicional **"Já sou aluno"** e links institucionais configuráveis.

## Como editar lançamentos, textos e URLs em `content.js`

Toda a gestão editorial e comercial fica concentrada em `content.js`:

1. **Configuração central (`siteConfig`):**
   - `bundleUrl`: substitua `'#oferta-combo'` pelo link oficial do Combo / Acervo Completo na Hotmart.
   - `memberAreaUrl`: preencha com a URL da área de membros (ex.: Hotmart Club) para exibir automaticamente o botão **"Já sou aluno"** no rodapé.
   - `suggestionEndpoint`: preencha com um endpoint que aceite `POST` em JSON (Formspree, Web3Forms ou webhook próprio) para receber as sugestões da Seção 5; se ficar vazio, as sugestões ficam salvas em `localStorage` (`odonto.suggestions`) sem gerar erro.
   - `suggestionWhatsapp`: preencha com número com DDI (ex.: `'5511999999999'`) ou link `https://wa.me/...` para exibir o botão opcional de envio pelo WhatsApp após sugerir um tema.
   - `metaPixelId`: preencha com o ID numérico do Meta Pixel quando quiser ativar os eventos da Meta diretamente pelo site.
   - `links`: configure `contact`, `instagram`, `terms` e `privacy` para o rodapé.
2. **Livros e carrossel (`books`):**
   - Preencha `buyUrl` (LP dedicada do livro) e, opcionalmente, `checkoutUrl` (se vazio, o site usa `buyUrl`).
   - Controle a aparição e a ordem no carrossel em `release.featured` (`true`/`false`) e `release.order` (menor número aparece primeiro).
   - Se preencher `release.bannerImage`, o slide exibe a arte exclusiva no lugar da colagem automática de amostras.
   - Todos os textos seguem a ordem `[pt, es, en]`.

## Regra da abertura em site multi-páginas

A abertura animada com a avatar acenando executa **apenas** quando:

1. `prefers-reduced-motion: reduce` **não** está ativo e `location.hash` está vazio; **e**
2. É a primeira visita da sessão (`!sessionStorage.getItem('odonto.seen')`) **ou** o visitante retornou à Home vindo de outra página interna (`sessionStorage.getItem('odonto.fromSubpage') === '1'`).

Ao iniciar ou finalizar a abertura na Home, o site grava `odonto.seen = '1'` e remove `odonto.fromSubpage` (sempre em `try/catch`). Por isso:

- Recarregar a Home (`F5`) **não** repete a abertura automaticamente.
- Clicar no logotipo (`.brand`) estando na Home apenas rola suavemente para o topo (`#inicio`).
- O botão **Rever abertura** continua disponível no menu mobile, no modal **Sobre** e no **rodapé**.

### Convenção para futuras páginas internas

Em qualquer página interna criada no projeto (por exemplo `acervo.html`, `sobre.html`, `termos.html`), inclua esta linha no `<head>` para sinalizar o retorno à Home:

```html
<script>try{sessionStorage.setItem('odonto.fromSubpage','1')}catch{}</script>
```

## Separação de métricas (Hotmart + Meta Ads)

Quando `buyUrl`, `checkoutUrl` ou `siteConfig.bundleUrl` contiverem uma URL `http://` ou `https://` válida, a função `buildOfferUrl(baseUrl, placement, itemId)` preserva os parâmetros já existentes na URL e anexa automaticamente:

- `utm_source=odontolibrary`
- `utm_medium=site`
- `utm_campaign=<itemId>`
- `utm_content=<placement>`
- `src=site_<placement>_<itemId>`

Origens (`placement`) identificadas nos relatórios da Hotmart:

| Placement | Origem na página | Exemplo de `src` |
| --- | --- | --- |
| `carrossel` | Botão **Adquirir material** na Seção 2 | `site_carrossel_endodontia` |
| `detalhes` | Botão **Adquirir material** no modal de detalhes | `site_detalhes_cirurgia` |
| `amostra` | Botão na barra inferior do leitor de amostras | `site_amostra_protese` |
| `trilha` | Botão de aquisição nos cards da Seção 4 | `site_trilha_ciclo-basico` |
| `combo` | Botão **Adquirir acervo completo** na Seção 6 | `site_combo_acervo-completo` |

Enquanto a URL ainda for um placeholder interno (iniciado por `#`), clicar no botão rola suavemente para `#acesso-completo` e exibe um aviso amigável sem quebrar a navegação.

O helper `trackEvent(eventName, params)` verifica com segurança se `window.fbq` existe antes de disparar `ViewContent` (abertura de detalhes/amostra), `InitiateCheckout` (clique em aquisição) e `Lead` (envio de sugestão), sem gerar erros quando o Pixel não está instalado.

## Como configurar `rewrites` na Vercel para LPs no mesmo domínio

Manter as landing pages sob o mesmo domínio principal (`https://odontolibrary.com/endodontia`, etc.) preserva cookies first-party, verificação de domínio no Gerenciador de Eventos da Meta e consistência dos eventos do Meta Ads.

No arquivo `vercel.json`, substitua `"rewrites": []` apontando cada rota pública para o destino hospedado (como outro projeto Vercel ou servidor de LP), **sem redirecionar o domínio da barra de endereços**:

```json
"rewrites": [
  {
    "source": "/endodontia",
    "destination": "https://lp-endodontia.seu-projeto.vercel.app/"
  },
  {
    "source": "/endodontia/:path*",
    "destination": "https://lp-endodontia.seu-projeto.vercel.app/:path*"
  },
  {
    "source": "/cirurgia",
    "destination": "https://lp-cirurgia.seu-projeto.vercel.app/"
  },
  {
    "source": "/cirurgia/:path*",
    "destination": "https://lp-cirurgia.seu-projeto.vercel.app/:path*"
  }
]
```

**Boas práticas para não quebrar o Meta Ads:**
- Use `rewrites` (proxy transparente) em vez de `redirects` para LPs do mesmo domínio, preservando `fbclid`, `utm_*` e `src`.
- Caso a LP externa use assets relativos (como `/assets/...`), prefira hospedar seus assets sob um prefixo próprio (ex.: `/endodontia/assets/...`) para não colidir com `/assets/` da Home.
- Mantenha o arquivo `vercel.json` em JSON estritamente válido (sem comentários `//`).

## Prévia local

Abra `public/index.html` diretamente no navegador (`file://`) ou suba um servidor estático local servindo a pasta `public`:

```powershell
python -m http.server 8080 -d public
```

Depois acesse `http://localhost:8080`.
