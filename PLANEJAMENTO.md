# OdontoLibrary — Planejamento estratégico e comercial

**Atualização de 16 de dezembro de 2026** · [Portal](https://odontolibrary.com/) · [Painel administrativo](https://odontolibrary.com/admin/) · [Repositório](https://github.com/CristyanTavares/OdontoLibrary)

A OdontoLibrary está se consolidando como uma editora digital internacional de odontologia. Cada livro pode atrair novos leitores, gerar demanda por volumes complementares e abrir oportunidades de recompra. A assinatura futura deve acrescentar recursos de estudo contínuo e preservar a venda individual dos livros.

## 1. Situação em 16/12/2026

**A primeira página escolhida para tráfego do Meta Ads é [Bucomaxilo em espanhol](https://odontolibrary.com/es/bucomaxilo/).** Ela está publicada com os três checkouts da Hotmart. A prioridade é confirmar a entrega dos arquivos e acompanhar um pedido desde a plataforma até a aba Vendas. O início do tráfego pago e as primeiras vendas da campanha ainda precisam de confirmação.

| Frente | O que já foi feito | Próxima verificação |
|---|---|---|
| Bucomaxilo ES | Página em espanhol latino-americano, marca bordô, amostras, preço em USD, upgrade, Pixel exclusivo e UTMify | Corrigir o contador na Hotmart, conferir entregáveis e validar a atribuição |
| Vendas | Webhooks da Wiapy e da Hotmart ativados em 15/12, com 35 cadastros iniciais no painel | Conferir as três ofertas ES e conciliar a primeira venda real de cada plataforma |
| Brasil | Endodontia e Prótese publicadas. Bucomaxilo e Odontopediatria acessíveis pelo domínio principal | Verificar o erro 404 do pós-compra do Vol. 2, a entrega de Endodontia e os dois planos de Prótese |
| Portal e busca | Navegação em três idiomas, catálogo, guias, páginas em Markdown e 17 URLs no sitemap público | Acompanhar o Search Console e ajustar o redirecionamento de www |
| Lista de espera | Supabase recebe sugestões e inscrições. Resend envia a confirmação por tema | Preparar descadastro e primeiro aviso segmentado |
| Recorrência e leitores | Galeria HTML reservada para a assinatura. Área do leitor em construção | Validar a assinatura antes de implementar Supabase Auth |

### Preparação e acompanhamento da campanha em espanhol

- [x] Publicar a página, conferir o layout em celular e computador e manter o modelo internacional com os mesmos preços da edição em inglês.
- [x] Conferir na Hotmart as três opções em espanhol com o Equador selecionado, em dólares e sem aceitar o desconto de recuperação.
- [x] Testar os destinos com e sem parâmetros, o aceite e a recusa do upgrade e o envio exclusivo de `PageView` pelo código da página.
- [ ] **Hotmart** — substituir “Texto - Contagem ativa” nos três contadores. Conferir o pop-up de recuperação de 20%, os banners e a entrega do básico, da coleção com desconto, da coleção completa e dos adicionais.
- [ ] **Painel** — conferir se o produto ES está no webhook internacional e se as três ofertas estão ativas em **Vendas → Produtos e ofertas**. Usar o identificador do produto recebido no evento.
- [ ] **Atribuição** — abrir a URL final do anúncio com os parâmetros da campanha, testar também a entrada pelo catálogo e confrontar o que chegou à Hotmart, à UTMify e ao Gerenciador de Eventos da Meta.
- [ ] **Após a primeira venda de cada plataforma** — comparar a aprovação com o pedido na aba Vendas e no Supabase. Conferir se o reenvio ou a conclusão do mesmo pedido mantém o total. Quando houver devolução, comparar a data e o valor do estorno.
- [ ] **Resultados** — registrar por campanha e moeda as visitas, compras aprovadas, reembolsos, receita e investimento. Verificar o gasto no Meta Ads e a atribuição na UTMify antes de avaliar retorno.

### Bucomaxilo ES · Volume I

O catálogo liga a edição em espanhol à rota `/es/bucomaxilo/`. A estrutura segue a edição em inglês, com a identidade da OdontoLibrary usada no Brasil. São 11 seções, dois carrosséis, leitor com ampliação, 16 páginas de amostra do Atlas e nove dos guias. O logo aparece no cabeçalho, no rodapé e na oferta especial. A imagem principal traz o selo editorial.

O Atlas contém **253 páginas, 120 temas e dez módulos**. A coleção soma três guias de 63 páginas cada, sobre farmacologia e prescrição, acidentes e emergências e instrumental cirúrgico. São **442 páginas em quatro PDFs**. Os Volumes II e III e os adicionais pagos ficam fora desse pacote.

| Escolha do leitor | Total em USD | Oferta Hotmart | Resultado |
|---|---:|---|---|
| Básico, após recusar o upgrade | US$ 14,90 | [voyd1nmu](https://pay.hotmart.com/R108996730H?off=voyd1nmu&checkoutMode=10) | Apenas o Atlas |
| Básico, após aceitar o upgrade | US$ 19,90 | [crhwhuol](https://pay.hotmart.com/R108996730H?off=crhwhuol&checkoutMode=10) | Atlas e três guias por US$ 5,00 a mais que o básico |
| Coleção completa, compra direta | US$ 24,90 | [dgz9cdaz](https://pay.hotmart.com/R108996730H?off=dgz9cdaz&checkoutMode=10) | Atlas e três guias |

O botão do básico abre a oferta especial antes do pagamento. O preço de US$ 19,90 é o total do pedido com desconto. O checkout mostrou os rótulos “+ Bono” e “+ Completo” para as duas opções com guias. A conferência pública verificou produto e preços. A liberação dos PDFs após o pagamento continua em aberto.

**Rastreamento definido para esta página**

- O Pixel `2275904350009873` envia apenas `PageView` no domínio de produção. A configuração final removeu `InitiateCheckout` tanto da abertura quanto dos cliques. A página também não dispara `ViewContent` ou `Purchase`. Conferir separadamente os eventos da Hotmart.
- A UTMify permanece ativa. Os redirecionamentos usam `window.location.href` e leem `window.location.search` no clique. Repassam UTMs, `fbclid`, `sck`, parâmetros personalizados, valores repetidos e vazios. Os valores próprios do destino têm prioridade, inclusive `off` e `checkoutMode=10`.
- Evitar dados pessoais e credenciais nas URLs de campanha, pois os parâmetros seguem para a próxima página. As prévias locais e da Vercel ficam fora dos disparos de produção.

### Materiais produzidos para a campanha e o catálogo

| Material | Referência dos arquivos de trabalho | Uso |
|---|---|---|
| Edição ES para a América Latina | `Bucomaxilo_ES_LATAM_Completo.zip` | Nove PDFs. Três volumes, três guias e três adicionais do Vol. I. Separar os arquivos por oferta na Hotmart |
| Mockups com a marca | `Bucomaxilo_Mockups_ES_LATAM.zip` e `Bucomaxilo_Mockups_ES_Vista_Previa.jpg` | Conferir a arte usada em cada canal. A página atual usa as fotos originais com títulos traduzidos por `rotulos.js` |
| Banners de checkout ES | `Hotmart_Bucomaxilo_ES_Desktop.jpg` e `Hotmart_Bucomaxilo_ES_Movil.jpg` | Computador (1920 × 800) e celular (1080 × 660) com convite para conhecer a biblioteca |
| Vídeos ES | `Bucomaxilo_ES_LATAM_01-05.zip` e `Bucomaxilo_ES_LATAM_06-10.zip` | Dez peças e roteiro de finalização em `Guia_Antigravity_CBMF_ES_LATAM.txt` |
| Vídeos BR e EN | `Bucomaxilo_PT_BR_4_videos.zip` e `Bucomaxilo_EN_US_4_videos.zip` | Quatro peças por idioma e guia de finalização |
| Banners Wiapy | `Wiapy-Biblioteca.jpg` e `Wiapy-Volume2.jpg` | Divulgação da biblioteca e do Volume 2 no checkout brasileiro |

**Distribuição dos PDFs em espanhol.** O pacote de produção inclui o caderno de tomografia, o guia de comunicação e consentimento e o material de casos complexos e perguntas do tutor. Conferir esses três adicionais separadamente dos guias incluídos na coleção. A entrega do Vol. I deve liberar um PDF no básico ou quatro na coleção, mais os adicionais efetivamente comprados.

**Anúncios e redes sociais.** O arquivo `18_Copies_Meta_Ads_Bucomaxilo_PT_EN_ES.html` reúne os textos de Bucomaxilo em três idiomas. Para Odontopediatria, há dez textos para Facebook e vídeos, incluindo versões com voz e legenda no lote de produção. Para o Instagram, foram criadas seis propostas de perfil e um retrato com distintivo azul. Escolher a imagem final e conferir a leitura da marca no recorte circular. O acervo de poses da avatar 3D está em `avatar 3d/`.

Os nomes acima identificam os materiais já produzidos. A publicação de cada peça, a configuração de cada entrega e a veiculação dos anúncios devem ser registradas separadamente. Manter os arquivos pagos fora do diretório público.

## 2. Endodontia e Prótese no Brasil

As páginas compartilham estrutura, leitor de amostras, estilos e rastreamento. Cada uma tem endereço próprio, apresentação, sumário, identidade visual, preço e chamada para ação. As duas incluem capas em 3D, 16 amostras do atlas principal e prévias dos materiais complementares.

| Página e plano | Conteúdo anunciado | Preço da LP | Destino no projeto |
|---|---|---:|---|
| [Endodontia Clínica](https://odontolibrary.com/endodontia/) · Coleção completa | 120 mapas em 10 módulos e três bônus | R$ 27,90 | [Checkout Wiapy BR confirmado](https://pay.wiapy.com/FHvERJyl9vYI) |
| [Prótese sobre Implantes](https://odontolibrary.com/protese/) · Plano básico | 50 mapas essenciais, sem bônus | R$ 19,90 | Aviso de lançamento |
| [Prótese sobre Implantes](https://odontolibrary.com/protese/) · Coleção completa | 120 mapas em 12 módulos e três bônus | R$ 27,90 | Aviso de lançamento |

Os valores acima correspondem a pagamento único na edição digital em português. Os 50 mapas essenciais do plano básico de Prótese e os 50 mapas de bolso da coleção completa são materiais distintos.

**Bônus de Endodontia.** Atlas Visual de Erros e Acidentes em Endodontia (20 fichas), Guia Visual de Limas, Brocas e Grampos de Isolamento (20 fichas) e 50 Mapas de Bolso de Endodontia.

**Bônus de Prótese.** Atlas Visual de Erros e Complicações Protéticas (30 mapas), Guia Visual de Componentes Protéticos (30 mapas) e 50 Mapas de Bolso de Prótese sobre Implantes.

### Conferência dos checkouts antes de anunciar

A referência histórica `tmp/ofertas-ol/` reúne páginas de vendas e checkouts salvos, prévias para celular e desktop, amostras e arquivos de trabalho. As capturas registram o que foi exibido naquele momento. É preciso conferir a configuração atual de cada oferta na plataforma e testar a entrega.

| Evidência | Ponto a resolver |
|---|---|
| `wiapy-endo.html` menciona material em espanhol. O responsável confirmou o checkout brasileiro e o preço único de R$ 27,90. | Conferir se a descrição e os arquivos entregues no checkout brasileiro correspondem à edição em português e aos três bônus anunciados. |
| `wiapy-basico.html` mostra R$ 17,90. A LP de Prótese mostra R$ 19,90. A captura `wiapy-upgrade.html` mostra R$ 19,90. | Definir o preço do básico e identificar o link de compra inicial. Evitar usar um link de upgrade só porque o valor coincide. |
| `wiapy-completo.html` mostra R$ 27,90. As capturas de Prótese têm descrições semelhantes. | Verificar se a compra do completo libera os 120 mapas e os três bônus, e se a do básico entrega a seleção de 50 mapas. |
| As capturas de Prótese oferecem 50 casos visuais e 35 checklists como adicionais. | Confirmar quais adicionais permanecem pagos e separar esses itens dos bônus incluídos em cada plano. |
| `buena.html` registra a página de Prótese em espanhol. `checkout-prot.html` e `checkout-endo.html` registram os checkouts internacionais da Hotmart. | Preservar a identificação por mercado, idioma, moeda e plataforma. Evitar usar os valores dessas capturas para definir o preço brasileiro. |

**Limite atual da lista de espera.** Os dois botões de Prótese enviam o mesmo tema ao formulário. O painel mede o interesse no atlas como um todo. Para medir preferência pelo básico ou completo, registrar o plano escolhido separadamente, preservando a finalidade do consentimento e a deduplicação por tema.

## 3. Catálogo e estratégia por especialidade

| Produto | Papel comercial | Próximo passo |
|---|---|---|
| Bucomaxilofacial · Vol. 1 | Aquisição em [português](https://odontolibrary.com/bucomaxilo/), [inglês](https://odontolibrary.com/omfs/) e [espanhol](https://odontolibrary.com/es/bucomaxilo/) | Priorizar ES no Meta Ads e comparar os três planos por idioma |
| Bucomaxilofacial · Vol. 2 | Upsell BR de R$ 47,90 e downsell de R$ 37,90. Preço avulso planejado de R$ 68,90 | Criar bônus próprios e página individual antes da venda avulsa |
| Bucomaxilofacial · Vol. 3 | Livro pronto e cadastrado como adicional do Vol. 2 na Wiapy | Confirmar a entrega como adicional. Definir preço, bônus próprios e página antes da oferta avulsa |
| 50 casos avançados de Bucomaxilo | Adicional pago no checkout, ou *order bump* | Preservar o valor comercial independente |
| Galeria interativa em HTML | Candidata à assinatura | Planejar acesso e atualização recorrente |
| [Odontopediatria](https://odontolibrary.com/odontopediatria/) | Atlas, três bônus e oferta desenvolvidos | Validar a identificação dos planos pelo preço-base da Wiapy |
| Endodontia e Prótese | Primeiras ofertas brasileiras com o novo modelo compartilhado | Concluir a validação dos três planos da seção 2 |
| Dentística, Periodontia, Radiologia e Ortodontia | Expansão editorial prevista | Usar inscrições por tema, procura internacional e viabilidade editorial para priorizar a produção |

### Funis brasileiros de Bucomaxilo e Odontopediatria

- O cadastro inicial da Wiapy diferencia o Vol. 1 pelo preço-base. Básico de R$ 37,90, upgrade de R$ 47,90 e completo de R$ 57,90. Os adicionais cadastrados tratam de marcos anatômicos em TC e TCFC, comunicação e consentimento e desafios clínicos.
- O [projeto brasileiro do Vol. 2](https://github.com/CristyanTavares/bucomaxilofacial/tree/main/volume-2) inclui os links do [upsell de R$ 47,90](https://pay.wiapy.com/6b20a9bc8e5ac86a66a1aea0) e do [downsell de R$ 37,90](https://pay.wiapy.com/Nls0cqdyLp), além do rastreamento da Meta e da UTMify nas duas páginas. O valor de R$ 68,90 continua reservado para a futura oferta individual.
- **Produção editorial.** O Vol. 2 passou por revisão de imagens, capas integradas por módulo e preparação de uma versão clicável. O Vol. 3 tem dez módulos, figuras, créditos e galeria HTML. O catálogo ainda não oferece compra individual desses dois volumes. O combo permanece em construção.
- **Conferir as rotas do pós-compra.** O fluxo já funcionou em teste anterior. Em 16/12, as consultas públicas a `/bucomaxilo/volume-2/` e `/bucomaxilo/volume-2/continuar/` retornaram 404. Verificar o destino configurado na Wiapy e testar o caminho completo em `ctbmf.vercel.app` e `odontolibrary.com`. Confirmar que a recusa abre o downsell e que os dois botões de compra mantêm os parâmetros e o preço esperado. O link de recusa no código aponta para `/volume-2/continuar/`, sem o prefixo `/bucomaxilo/`.
- Na Odontopediatria, os preços-base do cadastro inicial são R$ 27,90, R$ 37,90 e R$ 47,90 para básico, upgrade e completo. Conciliar o ID e o preço-base com a Wiapy, pois os adicionais alteram o total do pedido.
- **Entrega de Odontopediatria.** O material inclui o atlas e três bônus sobre operação clínica, comunicação pediátrica e prontuário com termos de consentimento. A Wiapy tem quatro adicionais cadastrados. São eles o caderno de 60 questões, o guia de prescrição e anestesia pediátrica, Endodontia Clínica e Bucomaxilo Vol. 1. Conferir os arquivos liberados em cada combinação.

### Domínio, campanhas e idiomas

- Usar uma URL estável da OdontoLibrary como destino de cada nova oferta. Para Dentística, a rota proposta é `https://odontolibrary.com/dentistica/`. Criar e validar a página antes de iniciar a campanha.
- Direcionar o anúncio de um produto à sua LP. Manter `/especialidades/` para a navegação pelo catálogo e `/guias/` para a descoberta de conteúdo editorial.
- Endodontia BR e Prótese BR são geradas neste repositório. Bucomaxilo ES fica em `public/es/bucomaxilo/` e tem configuração própria. Bucomaxilo BR, OMFS em inglês e Odontopediatria vêm de projetos independentes servidos pelo domínio principal. Os subcaminhos antigos de Endodontia mantêm o encaminhamento previsto na configuração.
- Preservar as edições de Endodontia em espanhol, inglês e italiano nas rotas `/es/endodontia/`, `/en/endodontics/` e `/it/endodonzia/`. A versão espanhola de Prótese tem [página externa](https://buenaoferta.online/odonto/). A versão em inglês de Prótese ainda não tem destino próprio no catálogo.
- Nas páginas brasileiras que usam o script compartilhado, conferir `PageView`, `ViewContent` e um único `InitiateCheckout` ao clicar no checkout, com produto, preço e moeda corretos. O aviso de lançamento não deve contar como início de compra.
- No funil brasileiro de Bucomaxilo, a revisão do Vol. 1, do upsell e do downsell registrou o Pixel `1176988328057082`, `PageView`, `InitiateCheckout` e UTMify. Cinco fluxos simulados passaram. Verificar o pedido real na Meta e na UTMify depois de conferir as rotas de pós-compra.
- Em [Bucomaxilo em espanhol](scripts/README.md#bucomaxilo-em-espanhol), o Pixel exclusivo da página envia apenas `PageView`. Os três destinos da Hotmart preservam os parâmetros de campanha.
- Conferir a continuidade de UTMs, `fbclid` e demais identificadores até o checkout. Validar a compra na plataforma de pagamento antes de atribuir receita à campanha.

## 4. Portal, dados e painel administrativo

### Portal e SEO

O portal oferece busca, catálogo por especialidade, carrossel de lançamentos e recomendações para graduação, clínica geral, cirurgia e residência, revisão e provas. O idioma é sugerido pelo país e pode ser alterado entre português, espanhol e inglês. Os favoritos ficam no navegador. A área do leitor permanece em construção.

- Título da home — **OdontoLibrary | Atlas e Livros Ilustrados de Odontologia**. A marca e o link para a página inicial aparecem no HTML antes do JavaScript. O favicon oficial inclui ICO, SVG e ícone para atalhos da Apple.
- O [sitemap público](https://odontolibrary.com/sitemap.xml) contém 17 URLs, incluindo Endodontia BR, Prótese BR e Bucomaxilo ES. O [robots.txt](https://odontolibrary.com/robots.txt) permite a leitura das páginas públicas, restringe `/api/` e libera `/api/geo`. Os índices [llms.txt](https://odontolibrary.com/llms.txt) e [llms-full.txt](https://odontolibrary.com/llms-full.txt) estão acessíveis.
- Os quatro guias gratuitos tratam de [fraturas mandibulares](https://odontolibrary.com/guias/fraturas-mandibulares), [dente decíduo e permanente imaturo](https://odontolibrary.com/guias/dente-deciduo-e-permanente-imaturo), [canal MB2](https://odontolibrary.com/guias/raiz-canal-mb2) e [implante, pilar e coroa](https://odontolibrary.com/guias/implante-pilar-coroa).
- Verificar no Search Console a URL canônica da home e a leitura do sitemap após a publicação. Manter os guias indexáveis. Corrigir as URLs canônicas relativas das três edições internacionais de Endodontia nos projetos de origem antes de incorporá-las ao mapa.
- O repositório prevê `308` para remover `www`. Em 16/12, a consulta a `www.odontolibrary.com/es/bucomaxilo/?utm_source=teste` retornou `307` para o domínio principal, conservando caminho e parâmetro. Conferir **Settings → Domains** na Vercel e repetir o teste depois do ajuste.

### Dados e consentimento

O formulário aceita sugestões anônimas ou pedidos de aviso com e-mail. A função `odonto-suggestions` grava em `odonto_suggestions` o tema, código de interesse quando identificado, e-mail opcional, idioma, país quando disponível, origem, parâmetros da campanha, data, consentimento e situação da confirmação. Há validação, controle de frequência e proteção contra inscrições duplicadas por e-mail e tema.

O Resend envia confirmações em português, espanhol e inglês a partir de `novidades@avisos.odontolibrary.com`. O fluxo de envio e a deduplicação já foram testados em produção com destinatário de simulação. Ainda faltam uma caixa para respostas, tratamento de descadastros e acompanhamento contínuo de entrega.

**O consentimento atual, `topic-alert-v1`, cobre a confirmação e o aviso de lançamento do tema solicitado.** Para novidades gerais e ofertas relacionadas, criar uma opção específica e registrar a escolha. Manter os cancelamentos vinculados à finalidade correspondente.

### Painel privado

O [painel online](https://odontolibrary.com/admin/) consulta o Supabase por meio da função `/api/admin` na Vercel. O acesso administrativo funciona independentemente do futuro login dos leitores. A sessão dura uma hora e o botão **Atualizar** faz nova consulta ao banco.

| Seção | O que já permite acompanhar |
|---|---|
| Visão geral | Sugestões, inscrições por tema, contatos únicos, falhas e evolução da lista |
| Interesses | Procura por produto, especialidade e tema livre |
| Inscrições | Histórico, busca, filtros por período e exportação de contatos autorizados para um tema |
| Origens | País, idioma, origem e campanha de quem enviou uma sugestão |
| Confirmações | Solicitações aceitas pelo Resend, pendentes, com falha ou sem envio |
| Vendas | Pedidos, aprovações, devoluções e saldo por moeda, com filtros por período, plataforma, país e oferta |
| Vendas → Produtos e ofertas | Cadastro, consulta, pausa, reativação, alertas de identificação e indicador de credenciais |

**Leitura dos números.** Um e-mail inscrito em três temas representa três inscrições e um contato único. Uma sugestão anônima entra somente no total de sugestões. A aba Origens descreve os envios do formulário. A aceitação pelo Resend indica que o serviço recebeu a solicitação de envio.

### Vendas · Wiapy no Brasil e Hotmart no exterior

A compra, o pagamento e a entrega continuam nos checkouts externos. O webhook informa a movimentação ao painel. A UTMify continua responsável pelo acompanhamento das campanhas. O painel consolida pedidos reconhecidos após a ativação, sem importar automaticamente o histórico ou inscrever compradores na lista de e-mails.

**Onde encontrar os dados no Supabase.** A [migração comercial](supabase/migrations/20261215000200_odonto_sales.sql) cria o esquema privado `odonto_sales` com cinco tabelas. A tabela `public.odonto_suggestions` permanece com as mesmas colunas. A implantação de 15/12 registrou a configuração do Supabase e das credenciais na Vercel. Antes de qualquer atualização, conferir o histórico de migrações e preservar os dados existentes.

| Tabela | Função |
|---|---|
| `odonto_sales.offers` | Identificadores autorizados de produtos, planos e adicionais |
| `odonto_sales.mapping_alerts` | Combinações que precisam de conferência |
| `odonto_sales.buyers` | Identificação privada de compradores |
| `odonto_sales.orders` | Pedidos, valores, moedas e situação |
| `odonto_sales.events` | Histórico dos eventos de pagamento e devolução |

**Catálogo inicial da migração.** São 22 ofertas de compra e 13 adicionais, totalizando 35 cadastros. Este é o conteúdo inicial do SQL. O cadastro online pode ter sido ampliado pelo painel.

| Canal | Ofertas principais e variantes | Adicionais identificados |
|---|---|---:|
| Wiapy BR · 9 ofertas | Endodontia (1), Bucomaxilo Vol. 1 (3), Vol. 2 (2) e Odontopediatria (3) | 13 |
| Hotmart internacional · 13 ofertas | Endodontia ES (3), EN (3) e IT (1), Prótese ES (3) e Bucomaxilo EN (3) | Conferir nos eventos |
| Hotmart · Bucomaxilo ES | Três links de pagamento ativos na página. Os códigos não constam na migração inicial | Conferir cadastro no painel e transações dos adicionais |

**Prioridade para o espanhol.** Em **Vendas → Produtos e ofertas**, pesquisar `voyd1nmu`, `crhwhuol` e `dgz9cdaz`. Conferir a combinação de `data.product.ucode` com `data.purchase.offer.code`, idioma `es` e moeda-base `USD`. Obter o ucode no evento da Hotmart. O trecho `R108996730H` do link público identifica o destino do checkout e, por si só, não comprova o ucode. Cadastrar apenas as combinações faltantes e incluir o produto na configuração de envio da plataforma. Uma oferta pode vender pela Hotmart sem aparecer no painel se faltar esse vínculo.

| Canal | Destino do webhook | Regra de identificação |
|---|---|---|
| Wiapy | `https://odontolibrary.com/api/wiapy` | Brasil, BRL. Combinar `checkout.id` e preço-base de `checkout.amount`. Identificar adicionais pelo ID do item |
| Hotmart | `https://odontolibrary.com/api/hotmart` | Internacional. Combinar ucode e oferta. A integração ignora BR e BRL. Conferir transações vinculadas de adicionais |

A [configuração detalhada das integrações](admin/WIAPY.md) reúne as variáveis de ambiente, a autenticação e os eventos aceitos. O painel permite cadastrar, pausar e reativar ofertas. Pausar um cadastro afeta a leitura de novos pedidos no painel e mantém o checkout externo aberto.

**Conciliação por plataforma**

1. Abrir a aba Vendas, selecionar o período do pedido e conferir a oferta, os alertas de identificação e a moeda. Se o pedido estiver ausente, consultar primeiro o histórico de entregas do webhook.
2. Conferir os destinos e os produtos selecionados em cada plataforma, preservando a integração da UTMify. Usar um evento de teste isolado ou reenvio autorizado de uma transação existente.
3. Conferir produto, plano, referência, moeda cobrada, país, valor, adicionais e origem. Validar duplicatas, estornos e combinações desconhecidas. Registrar o resultado separado por canal, sem expor dados de clientes.
4. Comparar os movimentos por moeda e pela data de cada aprovação ou devolução, no horário de São Paulo. Conferir estornos parciais manualmente. O saldo do painel não desconta taxas nem investimento em anúncios.

**Registro de implantação de 15/12.** A Wiapy ficou ativa em quatro checkouts com 22 cadastros brasileiros, incluindo 13 adicionais. A Hotmart ficou ativa em cinco produtos com 13 ofertas internacionais. A integração da UTMify foi mantida. Os oito eventos de teste da Hotmart receberam resposta HTTP 200 e não geraram faturamento fictício. O aviso de R$ 97,00 na Wiapy corresponde a um teste. Ainda falta conciliar a primeira venda real de cada plataforma.

## 5. Roteiro de desenvolvimento

As fases 4 e 5 avançaram em paralelo. A prioridade imediata é validar o funil de Bucomaxilo ES e conciliar os pedidos antes de automatizar campanhas de recompra.

| Fase | Situação | Próxima entrega e critério de conclusão |
|---|---|---|
| 1 · Fundação tecnológica | Concluída | Manter portal, Supabase, sugestões, lista de espera e confirmações em funcionamento |
| 2 · Inteligência comercial | Painel online com gestão da lista e aba Vendas | Conferir totais com o banco e validar a exportação por tema |
| 3 · CRM e lançamentos | Planejada | Cadastrar preferências e cancelamentos. Enviar o primeiro aviso segmentado apenas ao público autorizado e registrar o resultado |
| 4 · Expansão comercial | Endodontia BR, Prótese BR e Bucomaxilo ES publicados | Validar o primeiro tráfego ES, concluir os checkouts de Prótese e planejar as páginas individuais dos Volumes 2 e 3 |
| 5 · Integração de vendas | Webhooks ativos desde 15/12. Conciliação real pendente | Conferir as ofertas ES no painel e conciliar pedidos, adicionais, duplicatas e devoluções em cada plataforma |
| 6 · Assinatura | Em avaliação | Testar valor recorrente com galerias, casos interativos, simulados, flashcards, revisão e novos conteúdos mensais |
| 7 · Área do leitor | Adiada por decisão estratégica | Implementar Supabase Auth, recuperação de senha, biblioteca pessoal, compras, permissões, assinatura, favoritos e progresso |

### Próximas etapas do CRM

- **Contatos e interesses.** `contacts` identifica o contato. `interests` registra os temas escolhidos. `unsubscribes` guarda cancelamentos. Preservar a data, a origem e a versão de cada consentimento ao migrar os registros existentes.
- **Produtos e planos.** Usar `odonto_sales.offers` para os identificadores comerciais. Vincular o catálogo editorial aos planos por plataforma, mercado, idioma e moeda antes de criar outra tabela de produtos.
- **Campanhas.** `email_campaigns` e `email_events` registram público, finalidade, tentativas, entregas e falhas. Preparar modelos por idioma para lançamentos, novidades editoriais e ofertas relacionadas. Filtrar pelo consentimento correspondente, excluir quem cancelou e, em ofertas, quem já possui o produto.
- **Vendas.** Associar pedidos conciliados aos contatos quando houver identificação suficiente. Usar os registros de compra para evitar que um leitor receba uma oferta do mesmo produto que já adquiriu. Preservar as regras de consentimento.
- **Recompra.** Com o histórico de compras consolidado, acompanhar o ticket médio, a receita acumulada por cliente e a proporção de leitores que compram um segundo volume. Usar esses dados para escolher quais combinações de livros oferecer.

## 6. Operação e continuidade

| Item | Referência |
|---|---|
| Hospedagem e código | GitHub e Vercel. O diretório de publicação é `public/` |
| Banco de dados | Supabase · projeto `byacldrpqyjkhbehkdhg` |
| Checkout | Wiapy no Brasil e Hotmart nas ofertas internacionais |
| Catálogo | `public/content.js` |
| Planos e destinos de Endodontia BR e Prótese BR | [scripts/ofertas.mjs](scripts/ofertas.mjs) |
| Bucomaxilo ES | [Página](public/es/bucomaxilo/index.html), [preços, links e Pixel](public/es/bucomaxilo/ofertas.js), [leitor e redirecionamentos](public/es/bucomaxilo/atlas.js), [rótulos das capas](public/es/bucomaxilo/rotulos.js) |
| Vendas e webhooks | [Wiapy](api/wiapy.js), [Hotmart](api/hotmart.js), [guia de ativação](admin/WIAPY.md) e [migração](supabase/migrations/20261215000200_odonto_sales.sql) |
| Modelo e geração | `scripts/pagina-oferta.mjs` e `scripts/gerar.mjs` |
| Recursos das LPs | `public/assets/ofertas/`, incluindo leitor, imagens, estilos e `campanhas.js` |
| Páginas geradas | `public/endodontia/index.html` e `public/protese/index.html` |
| Painel | `public/admin/`, `api/admin.js` e `admin/`. Consultar [instruções do painel](admin/README.md) |
| Publicação | [Instruções de geração e validação](scripts/README.md) |

### Verificações de 16/12/2026

- **Repositório** — a revisão começou em `ff8be6e`, com `main` alinhada à referência local de `origin/main`. Na conferência pública registrada em 16/12, o HTML da edição ES e os arquivos `atlas.js`, `ofertas.js` e `campanhas.js` coincidiram com essa revisão. A página inicial, as páginas brasileiras de Endodontia e Prótese, o HTML do painel e seu script de ofertas também coincidiram.
- **Rotas internacionais** — as páginas de Bucomaxilo EN, Endodontia ES, EN e IT responderam com HTTP 200. As páginas brasileiras de Bucomaxilo Vol. 1 e Odontopediatria também responderam com HTTP 200.
- **Publicação editorial** — `node scripts/gerar.mjs --check` conferiu 50 arquivos Markdown, 13 páginas HTML e 17 URLs. O acervo em Markdown reúne home, catálogo, índice de guias, quatro especialidades, quatro guias, seis livros, nove edições, quatro perfis e vinte funções.
- **Testes locais** — 44 testes passaram, sem falhas. Foram 24 do portal, painel e sugestões e 20 de comércio e da página em espanhol. Os testes de pagamento usam dados simulados. As verificações públicas registradas em 16/12 não geraram compras.

### Histórico de entregas

| Revisão | Entrega |
|---|---|
| `9224b72`, `eb7bfef`, `6f6bc50` | Guias, SEO, índices editoriais, ícones e configuração de domínio |
| `bf2a27a`, `3d41d9a` | Painel privado e páginas brasileiras de Endodontia e Prótese |
| `75bc5db` | APIs de vendas, catálogo inicial e relatórios da Wiapy e Hotmart |
| `8511165`, `57d2634`, `5fb58fd` | Bucomaxilo ES, fidelidade ao modelo internacional e marca bordô |
| `e1af75e` → `91c9242` | Pixel exclusivo, depois ajustado para enviar apenas `PageView`, e três checkouts Hotmart |
| `ff8be6e` | Repasse dos parâmetros de URL e preservação das ofertas |

### Rotina de manutenção

Editar os arquivos de origem da frente correspondente. Quando houver alteração de conteúdo gerado, executar `node scripts/gerar.mjs` e versionar as saídas com as fontes. Para conferir o projeto sem regenerar páginas, usar os dois comandos abaixo na raiz do repositório.

```sh
node scripts/gerar.mjs --check
node --test admin/painel.test.mjs tests/*.test.mjs tests/commerce/*.test.mjs
```

Depois do deploy, conferir domínio, destinos dos botões, eventos e relatórios. Manter capturas de trabalho de `tmp/` fora do conteúdo público.

**Decisões a preservar.** Manter os livros pagos fora do banco e do conteúdo público, as credenciais somente no servidor e os dados de clientes fora do Git. Preservar os canais de checkout e a atribuição de campanhas. Manter os 50 casos avançados como adicional pago e reservar a galeria HTML para recorrência. A OdontoLibrary permanece independente do Faz Tudo Salão. O responsável pelo projeto mantém o controle do push e da publicação.
