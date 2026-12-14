# OdontoLibrary

Site editorial da **OdontoLibrary** (arquitetura preparada para múltiplas páginas), construído em HTML, CSS e JavaScript puros, com fontes e imagens locais. Funciona sem instalar pacotes, sem etapa de compilação e pronto para deploy estático na **Vercel**.

## Estrutura do projeto

| Arquivo | Função |
| --- | --- |
| `public/index.html` | Home completa: cabeçalho, abertura animada, hero, especialidades, carrossel de lançamentos, benefícios, trilhas, próximos lançamentos com sugestão, acesso completo + FAQ, rodapé e modal do acervo/leitor. |
| `public/content.js` | Configuração central (`siteConfig`), textos da interface nos 3 idiomas (`pt`, `es`, `en`), catálogo (`books`), lançamentos, trilhas, roadmap e FAQ. |
| `public/styles.css` | Tokens visuais, fontes locais, responsividade (mobile, tablet retrato e desktop), abertura, carrossel full-bleed e componentes. |
| `public/app.js` | Regra multi-páginas da abertura, buscas, menus, idioma, favoritos, carrossel, leitor com zoom/arraste, sugestões e rastreamento de métricas. |
| `vercel.json` | Configuração de deploy na Vercel (`outputDirectory: "public"`, `cleanUrls`, cache de assets e espaço pronto para `rewrites` de LPs no mesmo domínio). Apenas `public/` vai para o ar. |
| `public/assets/art/` | Avatar em WebP animado com transparência, pose inicial, ilustrações e miniaturas (`especialidades/`). |
| `public/assets/marca.svg` | Símbolo vetorial da marca. O nome ao lado é texto. |
| `public/assets/amostras/` | Páginas de amostra dos materiais em WebP. |
| `public/assets/fonts/` | Fontes locais Poppins e Inter (`.woff`) e respectivas licenças. *(Opcional futuro: converter para `.woff2` para reduzir ~30% o peso.)* |

## Seções da Home (`index.html`)

1. **Hero (`#inicio`):** composição responsiva dedicada para celular e desktop, com acesso ao acervo e amostra.
2. **Especialidades (`#especialidades`):** grade com os 4 materiais visíveis também no desktop (4 colunas + banner horizontal *"Por onde começar?"* abaixo).
3. **Últimos lançamentos (`#lancamentos`):** carrossel em formato de segundo hero **de canto a canto da tela** (`full-bleed`), alimentado por `content.js`, com swipe nativo (`scroll-snap`), setas, indicadores e montagem visual automática usando páginas reais das amostras.
4. **Como a OdontoLibrary ajuda no estudo (`#beneficios`):** 4 pilares visuais de aprendizado e usabilidade.
5. **Trilhas de estudo (`#trilhas`):** caminhos por momento do curso ligados diretamente aos materiais do acervo.
6. **Próximos lançamentos (`#proximos`):** roadmap de especialidades em produção + formulário para os visitantes sugerirem novos temas.
7. **Acesso completo + FAQ (`#acesso-completo`):** comparativo transparente entre materiais avulsos e o combo completo na Hotmart, seguido de perguntas frequentes com `<details>/<summary>` nativo.
8. **Rodapé (`<footer>`):** estrutura editorial pronta para ser reaproveitada em outras páginas do site, com idioma sincronizado e botão **Rever abertura**.

## Como atualizar lançamentos e links de oferta

Toda atualização editorial acontece em `content.js`:

1. **Novo lançamento no carrossel** — Adicione o novo livro em `books` (com `release.featured = true` e `release.order` no topo), coloque a miniatura em `public/assets/art/especialidades/ID.webp` e as amostras em `public/assets/amostras/ID-1.webp`, `ID-2.webp`, etc. O carrossel atualiza automaticamente em PT, ES e EN.
   - Se quiser uma arte exclusiva no slide do carrossel, preencha `release.bannerImage`. Se deixar vazio, o site monta automaticamente a composição com a miniatura e as páginas de amostra.
2. **Links de venda (Hotmart / LPs):**
   - Preencha `buyUrl` (LP dedicada do livro) e opcionalmente `checkoutUrl` (checkout direto Hotmart) em cada item de `books`.
   - Preencha `siteConfig.bundleUrl` com o link do **Combo / Acervo Completo** na Hotmart para a Seção 6.
   - Preencha `siteConfig.memberAreaUrl` quando quiser exibir o atalho para a área de membros (Hotmart Club).
3. **Sugestões da Seção 5:** preencha `siteConfig.suggestionEndpoint` (ex.: Formspree, Web3Forms ou webhook próprio) e/ou `siteConfig.suggestionWhatsapp`. Sem endpoint configurado, o formulário funciona em modo local sem quebrar.

## Comportamento da abertura em site multi-páginas

- A abertura animada roda **apenas** quando:
  - o visitante abre o site pela **primeira vez na sessão** (`odonto.seen` ainda não existe em `sessionStorage`); **ou**
  - o visitante **retorna para a Home vindo de outra página do site** (`odonto.fromSubpage === '1'`).
- A abertura **não** roda ao recarregar a Home (F5), ao abrir links com `#hash`, quando `prefers-reduced-motion: reduce` está ativo, nem ao clicar no logotipo estando na Home (na Home, o logotipo apenas rola suavemente para o topo).
- **Para novas páginas do site** (ex.: `acervo.html`, `sobre.html`): inclua esta linha de script na página interna para que voltar à Home acione a abertura novamente:
  ```html
  <script>try{sessionStorage.setItem('odonto.fromSubpage','1')}catch{}</script>
