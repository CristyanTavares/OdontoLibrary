# OdontoLibrary — Guia Rápido

Portal editorial multi-páginas da **OdontoLibrary** (HTML, CSS e JS puros, isolado em `public/` para deploy seguro na Vercel).

## Sugestões
A função odonto-suggestions grava as sugestões no Supabase exclusivo da OdontoLibrary. O e-mail é opcional e requer consentimento. Para conferir o banco, os testes e o Resend, consulte README.md. A área do usuário está em construção. As compras permanecem na Wiapy ou Hotmart.

## Estrutura principal
- `public/index.html` — Home (Hero, Especialidades, Carrossel Últimos Lançamentos, Benefícios, Seletor Rápido por Perfil, Próximas Especialidades + Sugestões, Combo Completo *Em construção* e FAQ).
- `public/especialidades.html` — Página de todas as especialidades ("Explorar acervo").
- `public/especialidade.html` — Vitrine elaborada dinâmica de cada especialidade (`/especialidades/:slug`).
- `public/content.js` — Catálogo central (`siteConfig`, `specialties`, `products`, `profiles`, `upcoming`, `faqItems` e textos em PT/ES/EN).
- `public/shared.js` — Idioma automático por IP (`/api/geo`), menu/busca/Meus livros e blindagem de tracking UTMify + Meta Ads.
- `public/app.js` — Controlador das 3 páginas e carrossel com autoplay + controles manuais.
- `api/geo.js` — Endpoint Serverless da Vercel que lê `x-vercel-ip-country` para definir o idioma inicial (PT/ES/EN).
- `vercel.json` — `outputDirectory: "public"`, `cleanUrls: true`, rewrite `/especialidades/:slug` e espaço pronto para proxy das LPs.

## Ordem atual do Carrossel de Últimos Lançamentos (`products[].releaseOrder`)
1. Bucomaxilofacial Volume 2 (`buco-vol-2`)
2. Odontopediatria Volume 1 (`odontopediatria-vol-1`)
3. Bucomaxilofacial Volume 1 (`buco-vol-1`) — com mockup 3D da capa do produto
4. Endodontia Volume 1 (`endodontia-vol-1`)

## Conectar LPs externas (Git/Vercel separados)
1. Configure `redirects` (sem barra → com barra) e `rewrites` com barra final `/` no `vercel.json` apontando para o `.vercel.app` de cada LP.
2. Preencha `lpUrl` em `public/content.js` (ex.: `pt: '/endodontia/'`, `pt: '/bucomaxilo/'`, `pt: '/odontopediatria/'`).
3. O Hub preserva intactos `utm_*`, `fbclid`, `src`, `sck`, `xcod` vindos de anúncios (UTMify-safe) e nunca dispara `InitiateCheckout` fora das LPs.
