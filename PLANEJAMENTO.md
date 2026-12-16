# OdontoLibrary — Planejamento estratégico e comercial

**Atualização de 15 de dezembro de 2026** · [Portal](https://odontolibrary.com/) · [Painel administrativo](https://odontolibrary.com/admin/) · [Repositório](https://github.com/CristyanTavares/OdontoLibrary)

A OdontoLibrary está se consolidando como uma editora digital internacional de odontologia. Cada livro pode atrair novos leitores, gerar demanda por volumes complementares e abrir oportunidades de recompra. A assinatura futura deve acrescentar recursos de estudo contínuo e preservar a venda individual dos livros.

## 1. Onde estamos e o que vem primeiro

**As páginas brasileiras de Endodontia e Prótese estão publicadas.** A próxima entrega técnica é ativar e conciliar os [webhooks da Wiapy e da Hotmart](admin/WIAPY.md). O código e os testes estão preparados localmente. O responsável pelo projeto mantém o controle do push e da publicação.

| Frente | Situação em 15/12 | Próxima decisão ou verificação |
|---|---|---|
| Portal e busca | Home com marca no título, favicon, catálogo, guias e conteúdo multilíngue | Confirmar redirecionamento permanente do domínio e acompanhar a home no Google |
| Lista de espera | Sugestões e inscrições no Supabase, confirmações pelo Resend | Preparar o primeiro aviso de lançamento por tema |
| Painel administrativo | Acesso online confirmado pelo responsável | Conciliar os totais com o banco e acompanhar a procura por produto |
| Endodontia em português | Página publicada e checkout brasileiro confirmado por R$ 27,90 | Conferir a entrega em português, bônus e atribuição |
| Prótese em português | Página publicada com dois planos e cadastro de interesse | Confirmar preços e associar os dois checkouts corretos |
| Vendas e CRM | Catálogo e relatórios por moeda preparados localmente com eventos simulados | Aplicar a migração, configurar os dois tokens, publicar e validar as entregas de cada plataforma |

### Sequência recomendada para a próxima publicação

- [x] Confirmar o link brasileiro de Endodontia e manter a coleção completa em pagamento único de R$ 27,90.
- [ ] Confirmar preços e links de Prótese na Wiapy. Verificar o idioma e os arquivos entregues nos dois produtos.
- [x] Publicar as duas páginas brasileiras. Manter Prótese na lista de espera enquanto os links estiverem pendentes.
- [ ] Conferir no celular e no desktop as rotas, capas, amostras, ampliação, botões e destino final de cada plano.
- [ ] Testar uma visita direta de anúncio e outra vinda do catálogo. Conferir os parâmetros da campanha e os eventos de cada fluxo antes de iniciar tráfego pago para compra.
- [ ] Testar a entrega de cada oferta liberada e registrar qual identificador da Wiapy corresponde a cada plano.
- [ ] Medir separadamente o interesse, as inscrições e as compras. Integrar a primeira oferta validada ao painel antes de repetir o processo nas demais.

## 2. Um modelo de LP para duas ofertas brasileiras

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

A pasta `tmp/ofertas-ol/` reúne páginas de vendas e checkouts salvos, prévias para celular e desktop, amostras e arquivos de trabalho. As capturas registram o que foi exibido naquele momento. É preciso conferir a configuração atual de cada oferta na plataforma e testar a entrega.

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
| Bucomaxilofacial · Vol. 1 | Principal produto de aquisição | Manter a [oferta brasileira](https://odontolibrary.com/bucomaxilo/) e a [edição em inglês](https://odontolibrary.com/omfs/) |
| Bucomaxilofacial · Vol. 2 | Upsell, com venda individual planejada por R$ 68,90 | Criar bônus próprios e página individual. O catálogo ainda não tem link de venda direta para esse volume |
| Bucomaxilofacial · Vol. 3 | Conteúdo finalizado e adicional no checkout do Vol. 2 | Acompanhar avisos, definir bônus, preço e página de vendas |
| 50 casos avançados de Bucomaxilo | Adicional pago no checkout, ou *order bump* | Preservar o valor comercial independente |
| Galeria interativa em HTML | Candidata à assinatura | Planejar acesso e atualização recorrente |
| [Odontopediatria](https://odontolibrary.com/odontopediatria/) | Produto e oferta desenvolvidos | Validar a identificação dos planos pelo preço-base da Wiapy |
| Endodontia e Prótese | Primeiras ofertas brasileiras com o novo modelo compartilhado | Concluir a validação dos três planos da seção 2 |
| Dentística, Periodontia, Radiologia e Ortodontia | Expansão editorial prevista | Usar inscrições por tema, procura internacional e viabilidade editorial para priorizar a produção |

### Domínio, campanhas e idiomas

- Usar uma URL estável da OdontoLibrary como destino de cada nova oferta. Para Dentística, a rota proposta é `https://odontolibrary.com/dentistica/`. Criar e validar a página antes de iniciar a campanha.
- Direcionar o anúncio de um produto à sua LP. Manter `/especialidades/` para a navegação pelo catálogo e `/guias/` para a descoberta de conteúdo editorial.
- Em português, Endodontia e Prótese passam a ser geradas no próprio repositório. Odontopediatria e Bucomaxilo continuam em projetos independentes, servidos sob o domínio principal. Os subcaminhos antigos de Endodontia mantêm o encaminhamento previsto na configuração.
- Preservar as edições de Endodontia em espanhol, inglês e italiano nas rotas `/es/endodontia/`, `/en/endodontics/` e `/it/endodonzia/`. A versão espanhola de Prótese tem [página externa](https://buenaoferta.online/odonto/). A versão em inglês de Prótese ainda não tem destino próprio no catálogo.
- O código das novas LPs carrega Meta Pixel e UTMify no domínio de produção. Conferir `PageView`, `ViewContent` e um único `InitiateCheckout` ao clicar no checkout, com produto, preço e moeda corretos. O aviso de lançamento não deve contar como início de compra.
- A exceção é [Bucomaxilo em espanhol](scripts/README.md#bucomaxilo-em-espanhol). A página envia `PageView` e `InitiateCheckout` ao abrir, mesmo no pré-lançamento. Os cliques não repetem o evento.
- Conferir a continuidade de UTMs, `fbclid` e demais identificadores até o checkout. Validar a compra na plataforma de pagamento antes de atribuir receita à campanha.

## 4. Portal, dados e painel administrativo

### Portal e SEO

O portal oferece catálogo por especialidade, carrossel de lançamentos, recomendações por perfil, guias gratuitos e navegação em português, espanhol e inglês. A área do leitor permanece em construção.

- Título da home — **OdontoLibrary | Atlas e Livros Ilustrados de Odontologia**. A marca e o link para a página inicial aparecem no HTML antes do JavaScript. O favicon oficial inclui ICO, SVG e ícone para atalhos da Apple.
- A versão local inclui as duas LPs brasileiras no sitemap, com URLs canônicas próprias, dados de produto, preço e disponibilidade por plano. O sitemap público consultado ainda não continha as duas rotas.
- Verificar no Search Console a URL canônica da home e a leitura do sitemap após a publicação. Manter os guias indexáveis. Corrigir as URLs canônicas relativas das três edições internacionais de Endodontia nos projetos de origem antes de incorporá-las ao mapa.
- A regra permanente `308` para remover `www` está no repositório. A resposta pública observada foi `307`. Revisar o redirecionamento em **Settings → Domains** na Vercel e testar também uma página interna com parâmetros de campanha.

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

**Como interpretar os números.** Um e-mail inscrito em três temas representa três inscrições e um contato único. Uma sugestão anônima entra somente no total de sugestões. A origem representa quem enviou o formulário. O painel ainda não mede visitas, compras, faturamento ou retorno sobre anúncios. A aceitação do envio pelo Resend não comprova a entrega na caixa de entrada.

## 5. Roteiro de desenvolvimento

A numeração mantém a sequência do planejamento original. A expansão comercial da fase 4 já avançou em paralelo ao painel. A próxima entrega técnica recomendada é integrar uma oferta da Wiapy e confirmar os números antes de ampliar o CRM.

| Fase | Situação | Próxima entrega e critério de conclusão |
|---|---|---|
| 1 · Fundação tecnológica | Concluída | Manter portal, Supabase, sugestões, lista de espera e confirmações em funcionamento |
| 2 · Inteligência comercial | Primeira versão online | Conferir os totais do painel com o banco, acompanhar falhas de envio e validar a exportação por tema |
| 3 · CRM e lançamentos | Planejada | Cadastrar preferências e cancelamentos. Enviar o primeiro aviso segmentado apenas ao público autorizado e registrar o resultado |
| 4 · Expansão comercial | Em andamento | Publicar Endodontia e Prótese, validar pedidos e entregas, preparar os volumes 2 e 3, combos, upsells, downsells e expansão internacional |
| 5 · Integração de vendas | Wiapy BR e Hotmart internacional implementadas localmente | Conciliar pagamentos, adicionais, duplicatas e estornos nas duas plataformas. Conferir os códigos de eventuais adicionais internacionais |
| 6 · Assinatura | Em avaliação | Testar valor recorrente com galerias, casos interativos, simulados, flashcards, revisão e novos conteúdos mensais |
| 7 · Área do leitor | Adiada por decisão estratégica | Implementar Supabase Auth, recuperação de senha, biblioteca pessoal, compras, permissões, assinatura, favoritos e progresso |

### Modelo proposto para CRM e vendas

- **Contatos e interesses.** `contacts` identifica o contato. `interests` registra os temas escolhidos. `unsubscribes` guarda cancelamentos. Preservar a data, a origem e a versão de cada consentimento ao migrar os registros existentes.
- **Produtos e planos.** `products` reúne os metadados editoriais. Associar a cada plano um identificador comercial estável, plataforma, idioma, moeda e código de checkout. O plano básico, a coleção completa e uma eventual oferta de upgrade precisam de identificação própria.
- **Campanhas.** `email_campaigns` e `email_events` registram público, finalidade, tentativas, entregas e falhas. Preparar modelos por idioma para lançamentos, novidades editoriais e ofertas relacionadas. Filtrar pelo consentimento correspondente, excluir quem cancelou e, em ofertas, quem já possui o produto.
- **Vendas.** Receber os webhooks da Wiapy e da Hotmart, verificar a autenticidade e evitar processamento duplicado. Relacionar pedido, comprador, plano, valor, moeda, país, origem, situação e reembolsos. Conciliar os totais por moeda com cada plataforma antes de exibir receita no painel.
- **Recompra.** Com o histórico de compras consolidado, acompanhar o ticket médio, a receita acumulada por cliente e a proporção de leitores que compram um segundo volume. Usar esses dados para escolher quais combinações de livros oferecer.

## 6. Operação e continuidade

| Item | Referência |
|---|---|
| Hospedagem e código | GitHub e Vercel. O diretório de publicação é `public/` |
| Banco de dados | Supabase · projeto `byacldrpqyjkhbehkdhg` |
| Checkout | Wiapy no Brasil e Hotmart nas ofertas internacionais |
| Catálogo | `public/content.js` |
| Planos, preços e destinos das LPs | `scripts/ofertas.mjs` |
| Modelo e geração | `scripts/pagina-oferta.mjs` e `scripts/gerar.mjs` |
| Recursos das LPs | `public/assets/ofertas/`, incluindo leitor, imagens, estilos e `campanhas.js` |
| Páginas geradas | `public/endodontia/index.html` e `public/protese/index.html` |
| Painel | `public/admin/`, `api/admin.js` e `admin/`. Consultar [instruções do painel](admin/README.md) |
| Publicação | [Instruções de geração e validação](scripts/README.md) |

**Fluxo de atualização.** Alterar os arquivos de origem e rodar `node scripts/gerar.mjs`. Conferir com `node scripts/gerar.mjs --check` e `node --test admin/painel.test.mjs tests/*.test.mjs`. Versionar fontes, recursos e saídas geradas juntos. Manter as capturas de trabalho de `tmp/` fora do conteúdo público. Depois do deploy, verificar as URLs reais e os destinos dos botões.

**Histórico em 15/12/2026.** Os commits `eb7bfef`, `6f6bc50` e `bf2a27a` trouxeram, respectivamente, o favicon, os ajustes de SEO e o painel online. A atualização seguinte reúne as LPs de Endodontia e Prótese, os recursos visuais, a integração com o catálogo e os testes de publicação. O gerador confere 49 arquivos Markdown, 13 páginas HTML e 16 URLs no sitemap.

**Decisões a preservar.** Manter os livros pagos fora do banco e do conteúdo público, as credenciais somente no servidor e os dados de clientes fora do Git. Preservar os canais de checkout e a atribuição de campanhas. Manter os 50 casos avançados como adicional pago e reservar a galeria HTML para recorrência. A OdontoLibrary permanece independente do Faz Tudo Salão. O responsável pelo projeto mantém o controle do push e da publicação.
