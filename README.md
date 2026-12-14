# OdontoLibrary

Portal editorial multi-páginas da **OdontoLibrary**, construído em **HTML, CSS e JavaScript puros** (zero frameworks, zero bundler), isolado em `public/` para deploy estático seguro na **Vercel**, com detecção automática de idioma por IP (`/api/geo`) e blindagem de rastreamento para **UTMify + Meta Ads**.

## Arquitetura em 3 camadas

1. **Home (`/`)** — `public/index.html`: abertura animada multi-páginas, hero (`Explorar acervo` → `/especialidades`), grade de especialidades (cada card leva para `/especialidades/<slug>`), carrossel de **Últimos lançamentos** com autoplay + barra de progresso + controles manuais (desktop e mobile), benefícios editoriais, **Seletor Rápido por Perfil** (`Graduação`, `Clínica Geral`, `Cirurgia & Residência`, `Revisão & Provas`), próximas especialidades + formulário de sugestão/aviso, seção **Combo OdontoLibrary** (*Em construção*) e FAQ.
2. **Todas as Especialidades (`/especialidades`)** — `public/especialidades.html`: catálogo completo das especialidades disponíveis (com leque de capas e contagem de volumes), busca instantânea por especialidade/volume/tema, filtros e especialidades em produção.
3. **Página da Especialidade (`/especialidades/:slug`)** — `public/especialidade.html` (roteada via `vercel.json`): vitrine editorial elaborada com mapa de progressão entre volumes (ex.: Bucomaxilofacial Vol. 1 → Vol. 2 → Vol. 3 Em breve), composição visual em camadas (mockup 3D/capa + pranchas reais ao fundo), especificações, indicação de perfil e CTA direto para a **LP da oferta**.

## Estrutura do projeto

| Arquivo / Pasta | Função |
| --- | --- |
| `api/geo.js` | Serverless Function da Vercel que lê `x-vercel-ip-country` e retorna `{ country, lang }` (`pt` / `es` / `en`) sem API externa nem rate limit. |
| `vercel.json` | Configuração da Vercel (`outputDirectory: "public"`, `cleanUrls: true`, rewrite `/especialidades/:slug` → `/especialidade.html`, cache controlado de assets e espaço pronto para `rewrites` das LPs). |
| `public/index.html` | Home editorial da OdontoLibrary. |
| `public/especialidades.html` | Página de todas as especialidades ("Explorar acervo"). |
| `public/especialidade.html` | Template dinâmico da vitrine elaborada de cada especialidade. |
| `public/content.js` | Base central: `siteConfig`, `specialties[]`, `products[]`, `profiles[]`, `upcoming[]`, `suggestionChips[]`, `faqItems[]` e `copy` em `PT / ES / EN`. |
| `public/shared.js` | Núcleo compartilhado: idioma automático por IP (`/api/geo` + override manual), shell (cabeçalho, rodapé, busca global, Meus livros), e blindagem UTMify/Meta Ads (`captureAttribution`, `buildOfferUrl`, `trackEvent`). |
| `public/app.js` | Controladores da Home (abertura, carrossel com autoplay/progresso, Seletor por Perfil, formulário), `/especialidades` e `/especialidades/:slug`. |
| `public/styles.css` | Design system responsivo completo (desktop, tablet e mobile). |
| `public/assets/capas/` | Mockups 3D e capas reais dos produtos (`buco-vol1-3d.webp`, `buco-vol2-3d.webp`, `buco-vol3.webp`, `odontopediatria-vol1-3d.webp`, `endodontia-vol1.webp`, `protese-vol1.webp`). |
| `public/assets/amostras/` | Pranchas reais usadas apenas como composição visual de palco (o leitor interativo fica exclusivamente nas LPs). |
| `public/assets/art/` | Avatar animado, ilustrações do hero e artes transparentes de `especialidades/`. |
| `public/assets/fonts/` | Fontes locais Poppins e Inter (`.woff`) com licenças OFL. |

## Como conectar as LPs de projetos separados (Vercel + Git) sem quebrar UTMify nem Meta Ads

Cada LP (`endodontia.pt`, `Odontopediatria`, `Bucomaxilofacial`, etc.) continua no seu próprio repositório Git e projeto Vercel independente. Para servi-las sob o **mesmo domínio** (`odontolibrary.com`) preservando cookies first-party (`_fbp`, `_fbc`) e `localStorage` da UTMify:

1. No `vercel.json`, adicione um `redirect` (sem barra → com barra) e dois `rewrites` (com barra final `/`, essencial para os caminhos relativos `assets/...`, `css/...`, `images/...` das LPs funcionarem sem 404):

```json
"redirects": [
  { "source": "/endodontia", "destination": "/endodontia/", "permanent": true },
  { "source": "/odontopediatria", "destination": "/odontopediatria/", "permanent": true },
  { "source": "/bucomaxilo", "destination": "/bucomaxilo/", "permanent": true }
],
"rewrites": [
  { "source": "/especialidades/:slug", "destination": "/especialidade.html" },
  { "source": "/especialidades/:slug/", "destination": "/especialidade.html" },
  { "source": "/endodontia/", "destination": "https://SEU-PROJETO-ENDO.vercel.app/" },
  { "source": "/endodontia/:path*", "destination": "https://SEU-PROJETO-ENDO.vercel.app/:path*" },
  { "source": "/odontopediatria/", "destination": "https://SEU-PROJETO-ODONTOPED.vercel.app/" },
  { "source": "/odontopediatria/:path*", "destination": "https://SEU-PROJETO-ODONTOPED.vercel.app/:path*" },
  { "source": "/bucomaxilo/", "destination": "https://SEU-PROJETO-BUCO.vercel.app/" },
  { "source": "/bucomaxilo/:path*", "destination": "https://SEU-PROJETO-BUCO.vercel.app/:path*" }
]
```

2. Em `public/content.js`, preencha `lpUrl` de cada produto sempre com a barra final (ex.: `pt: '/endodontia/'`, `pt: '/bucomaxilo/'`, `pt: '/odontopediatria/'`) — ou uma URL completa `https://...` caso prefira link direto.

### Regras de blindagem já ativas em `public/shared.js`
- **Nunca sobrescreve anúncios:** se o visitante chegou com `utm_source`, `fbclid`, `gclid`, `ttclid`, `sck` ou `xcod`, o Hub preserva 100% os parâmetros originais intactos até a LP (inclusive atravessando várias páginas internas via `sessionStorage`).
- **Fallback orgânico limpo:** só adiciona `utm_source=odontolibrary&utm_medium=site&utm_campaign=<produto>&utm_content=<origem>&src=site_<origem>_<produto>` quando não há parâmetros de anúncio.
- **Zero conflito de Meta Pixel:** o Hub nunca dispara `InitiateCheckout` (evento reservado 100% ao checkout real dentro das LPs).

## Como trocar as capas provisórias de Endodontia e Prótese por Mockups 3D

1. Substitua `public/assets/capas/endodontia-vol1.webp` e/ou `public/assets/capas/protese-vol1.webp` pelo novo mockup 3D.
2. Em `public/content.js`, mude `coverStyle: '2d'` para `coverStyle: '3d'` no produto correspondente.

## Detecção automática de idioma por IP

- Ordem de prioridade: `?lang=pt|es|en` na URL → escolha manual do visitante (`localStorage['odonto.language.manual']`) → país detectado por `/api/geo` (`x-vercel-ip-country`, cacheado na sessão) → idioma do navegador (`navigator.languages`) → `pt`.
