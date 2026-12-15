# OdontoLibrary

Portal editorial multi-páginas da **OdontoLibrary**, construído em **HTML, CSS e JavaScript puros** (zero frameworks, zero bundler), isolado em `public/` para deploy estático seguro na **Vercel**, com detecção automática de idioma por IP (`/api/geo`) e blindagem de rastreamento para **UTMify + Meta Ads**.

## Sugestões e avisos de lançamento

A função pública `odonto-suggestions` recebe sugestões sem e-mail e inscrições com consentimento para o tema escolhido. O país é uma estimativa quando disponível. O portal envia apenas campos de campanha permitidos. O evento Lead só é acionado após a confirmação de um pedido com e-mail e não envia o texto ou o contato ao Pixel.

- A tabela `public.odonto_suggestions` usa RLS. Visitantes e usuários autenticados não têm acesso direto. A gravação usa a função SQL `odonto_register_suggestion` pelo servidor. O portal não leva chaves privadas.
- Cada envio tem um identificador para novas tentativas. A inscrição é única por e-mail e código de interesse ou tema. O limite é de dez registros novos por origem de rede em dez minutos, usando um identificador HMAC com rotação diária. A tabela não guarda IP em claro.
- A migração inicial de 15/12/2026 foi aplicada pelo SQL Editor no projeto OdontoLibrary. O arquivo em `supabase/migrations/` é para novos ambientes. Não repita no mesmo banco. Antes de usar o CLI com o banco existente, reconcilie o histórico de migrações.
- A função em `supabase/functions/odonto-suggestions/index.js` foi publicada pelo editor do Supabase como `index.ts`. A configuração de acesso sem login vale exclusivamente para essa função. A checagem de origem restringe navegadores e não autentica visitantes.
- Para habilitar recibos, configure os segredos `RESEND_API_KEY` e `RESEND_FROM` da editora nas Edge Functions, com remetente verificado. A coluna `receipt_status` indica se o recibo não foi solicitado ou configurado (none), está pendente (pending), foi aceito pelo provedor (sent) ou falhou (failed). Não há campanhas automáticas de lançamento.
- A área do usuário está em construção. Favoritos ficam no navegador. Wiapy e Hotmart continuam nas páginas de venda. O portal não cria contas, assinaturas, registros de compra ou cópias dos livros no Supabase.

Rode `node --test tests/suggestions.test.mjs` com Node 22.18 ou superior. A suíte usa dados sintéticos e simula banco e e-mail. Para acompanhar os interesses sem listar e-mails, use esta consulta no SQL Editor.

```sql
select coalesce(interest_code, 'outros') as interesse, language as idioma,
       count(*) as sugestoes, count(consent_at) as pedidos_de_aviso
from public.odonto_suggestions
group by 1, 2 order by 3 desc;
```

## Arquitetura em 3 camadas

1. **Home (`/`)** — `public/index.html`: abertura animada multi-páginas, hero (`Explorar acervo` → `/especialidades`), grade de especialidades (cada card leva para `/especialidades/<slug>`), carrossel de **Últimos lançamentos** com autoplay + barra de progresso + controles manuais (desktop e mobile), benefícios editoriais, **Seletor Rápido por Perfil** (`Graduação`, `Clínica Geral`, `Cirurgia & Residência`, `Revisão & Provas`), próximas especialidades + formulário de sugestão/aviso, seção **Combo OdontoLibrary** (*Em construção*) e FAQ.
2. **Todas as Especialidades (`/especialidades`)** — `public/especialidades.html`: catálogo completo das especialidades disponíveis (com leque de capas), busca instantânea por especialidade/volume/tema, filtros e especialidades em produção.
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
  { "source": "/especialidades/:slug", "destination": "/especialidade" },
  { "source": "/especialidades/:slug/", "destination": "/especialidade" },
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
