# Vendas da OdontoLibrary

A aba **Vendas** no [painel administrativo](https://odontolibrary.com/admin/) reúne os eventos recebidos depois da ativação. Os checkouts, a entrega, a UTMify e o Meta Pixel continuam nas plataformas atuais. A integração não importa automaticamente o histórico nem dispara campanhas. Não cria contas de leitores, assinaturas ou cópias dos livros.

## Catálogo inicial

| Plataforma | Mercado | Produto | Ofertas | Adicionais identificados |
|---|---|---|---|---|
| Wiapy | BR | Endodontia | Completo | 5 |
| Wiapy | BR | Bucomaxilo Vol. 1 | Básico, completo e upgrade | 3 |
| Wiapy | BR | Bucomaxilo Vol. 2 | Upsell e downsell | 1, o Vol. 3 |
| Wiapy | BR | Odontopediatria | Básico, completo e upgrade | 4 |
| Hotmart | Internacional | Endodontia | 3 em espanhol, 3 em inglês e 1 em italiano | A confirmar |
| Hotmart | Internacional | Prótese | 3 em espanhol | A confirmar |
| Hotmart | Internacional | Bucomaxilo | 3 em inglês | A confirmar |

Os 35 cadastros da migração correspondem a 22 ofertas de compra e 13 adicionais da Wiapy. Os identificadores vieram das páginas de venda e dos checkouts públicos. Confira cada combinação nos eventos da conta antes de usar os totais. O cadastro do Vol. 2 inclui os valores de R$ 47,90 e R$ 37,90. A venda avulsa prevista por R$ 68,90 poderá ser incluída quando houver um checkout confirmado. A lista de espera de Prótese BR continua separada.

## Atualização da instalação existente

As plataformas de venda servem para consulta e conexão de dados. Não cadastrar, remover ou editar produtos, ofertas, preços, arquivos ou checkouts. Preservar o webhook existente e a integração da UTMify. Consultar a Hotmart no Chrome. Usar eventos fictícios apenas nos testes locais, sem disparos ou reprocessamentos nas plataformas.

1. No projeto da OdontoLibrary com as duas migrações de 15/12 já instaladas, aplicar apenas a [migração incremental](../supabase/migrations/20261216000100_odonto_bucomaxilo_es.sql). Ela atualiza três funções e preserva os registros. Não executar as migrações iniciais novamente.
2. Publicar o servidor e o painel juntos depois da migração. Os três vínculos espanhóis só aparecem quando chega um evento autorizado com ID `9284685`, `data.product.ucode` válido e código `voyd1nmu` (básico), `crhwhuol` (upgrade) ou `dgz9cdaz` (completo). O idioma é `es` e a moeda-base é USD. Conferir a moeda efetivamente cobrada no relatório. Nenhum preço é alterado.
3. Conferir o primeiro evento natural no histórico da Hotmart e comparar o pedido com **Vendas**. Se o código for desconhecido, revisar o alerta interno. Se o ucode ou o ID conflitar, conferir a resposta 409. Não inventar o ucode nem usar o ID do produto como substituto. A atualização não recupera automaticamente pedidos anteriores.
4. Usar **Aprovações sem e-mail** para identificar lacunas. Uma nova notificação de pagamento da mesma transação com valor, moeda, país e oferta compatíveis pode completar o vínculo ausente. Ela não substitui um comprador já identificado. `COMPLETED` só é aceito para `PURCHASE_COMPLETE`. Um segundo evento pago mantém a aprovação inicial.

## Ativação de uma instalação nova

1. No Supabase da OdontoLibrary, projeto `byacldrpqyjkhbehkdhg`, confira se o esquema `odonto_sales` ainda não existe. Aplique uma única vez a [migração comercial](../supabase/migrations/20261215000200_odonto_sales.sql) depois da migração de sugestões. Esta versão substitui o rascunho local do piloto de Endodontia. Se esse rascunho já tiver sido aplicado por fora, preserve o banco e prepare uma migração incremental antes de continuar. Aplique em seguida a migração incremental de 16/12. Mantenha `odonto_sales` fora dos esquemas expostos pela Data API.
2. Na Vercel, preserve `ODONTO_SUPABASE_SECRET_KEY` e `ODONTO_ADMIN_PASSWORD`. Salve em **Production**, como variáveis sensíveis, os dois segredos da tabela abaixo. Guarde-os fora de URLs, logs, arquivos versionados e código público.
3. Publique servidor, APIs e painel juntos. Confira **Vendas → Produtos e ofertas**. O indicador de token mostra apenas que o servidor tem uma credencial configurada. A entrega precisa ser validada nas plataformas.
4. Configure um destino adicional por plataforma, com todos os produtos da OdontoLibrary disponíveis no seletor. Caso o painel exija vinculação por produto ou checkout, reutilize o mesmo destino da plataforma em todos eles. Mantenha a integração da UTMify. Evite encaminhar produtos de outras marcas.
5. Compare as aprovações e devoluções reais com o painel da plataforma. Teste a duplicidade somente em ambiente local com dados fictícios.

| Plataforma | URL de destino para POST em JSON | Variável na Vercel | Autenticação |
|---|---|---|---|
| [Wiapy](https://help.wiapy.com/pt-br/article/webhook-jtggmu/) | `https://odontolibrary.com/api/wiapy` | `ODONTO_WIAPY_WEBHOOK_TOKEN` | Gere um token exclusivo, por exemplo 64 caracteres hexadecimais aleatórios. Use o valor direto em `Authorization` |
| [Hotmart v2.0.0](https://developers.hotmart.com/docs/pt-BR/2.0.0/webhook/purchase-webhook/) | `https://odontolibrary.com/api/hotmart` | `ODONTO_HOTMART_HOTTOK` | Use o Hottok fornecido pela Hotmart para `X-Hotmart-Hottok` |

Na Wiapy selecione aprovação, pendência, recusa de cartão, reembolso e chargeback de pagamentos avulsos. Na Hotmart selecione `PURCHASE_APPROVED`, `PURCHASE_COMPLETE`, `PURCHASE_BILLET_PRINTED`, `PURCHASE_DELAYED`, `PURCHASE_CANCELED`, `PURCHASE_EXPIRED`, `PURCHASE_REFUNDED` e `PURCHASE_CHARGEBACK`. A aprovação e a conclusão representam uma única venda.

## Cadastro e identificação

Em **Vendas → Produtos e ofertas**, pesquise pelo nome ou código e cadastre novas ofertas sem alterar o site. A pausa bloqueia pedidos novos no painel e mantém a conciliação dos anteriores. O botão não desliga o checkout. Alterações de identificador exigem um novo cadastro para preservar o histórico.

- **Wiapy** fica restrita a BRL, com idioma pt e país BR assumido quando ausente. Use o ID interno `checkout.id` e o preço-base de `checkout.amount`. Digite em reais, por exemplo 47,90. A API compara centavos. Planos com o mesmo ID e preço-base são indistinguíveis por essa regra. Se o preço-base variar ou o webhook não o informar, confira o evento antes de completar o vínculo interno. Para adicionais, use o ID do checkout principal e `checkout.orderbump[].id`. Se surgir um novo adicional com ID válido em uma venda reconhecida, o painel registra o pedido e sinaliza o código. Após o cadastro do adicional, o detalhamento da venda aparecerá automaticamente. O valor efetivamente pago vem de `payment.amount` e já inclui os adicionais. Filtrar um adicional exibe o valor integral dos pedidos que o contêm.
- **Hotmart** usa `data.product.ucode` e `data.purchase.offer.code`. O país vem de `purchase.checkout_country.iso`. O servidor ignora BR e BRL. Cadastre a moeda-base da oferta. O relatório usa a moeda e o valor efetivamente cobrados em `purchase.full_price`. Adicionais com transação separada precisam de cadastro próprio. O painel preserva o vínculo com a compra principal quando há `order_bump.parent_purchase_transaction`.
- **Escopo** fica limitado ao catálogo autorizado. Produtos ausentes são ignorados, salvo o vínculo autorizado de Bucomaxilo ES descrito acima. Uma variante desconhecida de um checkout ou produto ativo gera um aviso sem dados pessoais. Confira o histórico e vincule a combinação correta apenas no painel interno. Avisos de identificador ausente ficam visíveis por até sete dias. Um novo produto também precisa estar incluído na configuração de envio da plataforma.

## Conferência

Os filtros de período, plataforma, país e oferta valem para os totais. O filtro de situação vale apenas para a tabela de pedidos. Cada moeda tem um saldo próprio. Na seleção automática, BRL tem prioridade quando há movimentos no período. Os horários seguem São Paulo. Aprovações e devoluções entram no dia de cada movimento. O saldo exclui taxas da plataforma e gastos com anúncios do cálculo. Estornos parciais, sem aprovação ou com valor ou data incompatíveis ficam para conferência e não geram dedução automática.

O comprador é identificado pelo e-mail normalizado da aprovação quando disponível, em tabela privada. O relatório não exibe esse endereço. O registro comercial mantém identificadores, valor, método, eventos, origem e campanha quando disponíveis. O servidor descarta o corpo original, documentos, telefone, endereço, IP, dados de cartão, códigos Pix e material pago. A compra não concede consentimento para marketing.

| Resposta | Conferência |
|---|---|
| 200 `accepted` ou `duplicate` | Evento registrado ou já conhecido |
| 200 `ignored` | Produto fora do catálogo, nova compra pausada, mercado incompatível ou evento fora do escopo |
| 400, 413, 415 | Verifique os campos, o tamanho, o formato e a versão do evento |
| 401 | Confira o segredo do webhook correspondente |
| 409 | Confira oferta, valor, moeda e país da transação original |
| 422 `unmapped` | Verifique o aviso no catálogo, confira o histórico e a identificação interna |
| 503 | Confira migração, servidor e segredos. Confira o histórico e o próximo evento natural |

Para suspender a coleta em uma plataforma, pause somente a integração da OdontoLibrary nela. Ao trocar segredos, atualize a Vercel, publique a configuração e confira as entregas novamente.

## Testes locais

Execute na raiz do repositório com Node.js moderno. As dependências abaixo ficam restritas aos testes. O PostgreSQL em memória usa dados sintéticos, com a role de serviço e as três migrações do projeto. As chamadas HTTP externas são simuladas.

```sh
npm ci --prefix tests/commerce --ignore-scripts
npm test --prefix tests/commerce
node --test admin/painel.test.mjs tests/*.test.mjs
node scripts/gerar.mjs --check
```
