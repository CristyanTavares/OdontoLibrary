# Painel online da OdontoLibrary

Acesse [odontolibrary.com/admin/](https://odontolibrary.com/admin/) após a publicação. As sugestões vêm da tabela `public.odonto_suggestions` do projeto `byacldrpqyjkhbehkdhg`. **Vendas** reúne pedidos e o cadastro de ofertas da OdontoLibrary. Ambas as consultas exigem autenticação. Consulte o [guia de ativação da Wiapy e da Hotmart](WIAPY.md) para a migração, os dois tokens, a publicação e a conciliação dos pedidos.

## Ativação na Vercel

No projeto que atende `odontolibrary.com`, entre em **Settings → Environment Variables**. Marque **Production** e salve as duas variáveis como sensíveis antes do deploy.

| Variável | Valor |
| --- | --- |
| `ODONTO_ADMIN_PASSWORD` | Uma senha exclusiva para o painel. Gere 32 caracteres aleatórios em um gerenciador de senhas e guarde a senha nele. O painel aceita de 20 a 256 caracteres. |
| `ODONTO_SUPABASE_SECRET_KEY` | Chave de servidor `sb_secret_…` do [projeto da OdontoLibrary](https://supabase.com/dashboard/project/byacldrpqyjkhbehkdhg/settings/api-keys), em **Settings → API Keys → Secret keys**. Prefira uma chave dedicada ao painel. |

O login usa somente a senha de administrador. A chave secreta tem privilégios elevados e pertence exclusivamente ao servidor. Não a envie por mensagem, não a inclua no Git e não a digite na tela de login. A função de sugestões continua com as credenciais próprias do ambiente Supabase.

Publique o commit. Se o deploy ocorreu antes de salvar as variáveis, use **Redeploy** na Vercel. A API administrativa aceita apenas a origem HTTPS de produção. A migração de vendas é independente da lista de espera.

## Verificação de produção

1. Abra o painel em uma janela privada. A lista deve permanecer oculta até a entrada com a senha.
2. Compare o cartão **Sugestões** com **Todo o período** selecionado e sem filtros com o resultado de `select count(*) from public.odonto_suggestions;` no SQL Editor. Uma tabela sem registros mostra zero.
3. Clique em **Atualizar** para consultar o banco novamente. Use **Sair** e recarregue a página para conferir o encerramento da sessão.

## Privacidade e operação

- A função `/api/admin` lê as sugestões e consulta as vendas e permite cadastrar, pausar e reativar ofertas. A chave permanece no servidor. O cookie fica limitado à API administrativa. O painel usa um acesso administrativo único, sem criar contas para clientes.
- A sessão assinada dura uma hora. Sair limpa o cookie do navegador. Para invalidar todas as sessões, substitua a senha na Vercel e publique novamente. Há limite de tentativas por instância. Para um bloqueio centralizado, configure também a limitação de acessos no firewall da Vercel para `/api/admin`, considerando as requisições de paginação.
- O painel usa números de contato para a visualização. A exportação consulta novamente o banco e confere tema e consentimento. Proteja os arquivos exportados e guarde-os fora do repositório.

## Como interpretar

- **Sugestões** conta registros, inclusive os anônimos. Uma pessoa pode sugerir vários temas.
- **Inscrições** conta pedidos de aviso com e-mail e consentimento. **Contatos únicos** conta cada endereço uma vez no recorte. Um e-mail inscrito em três temas vale três inscrições e um contato.
- **Lista de espera** acumula endereços distintos desde o primeiro registro disponível que atende aos filtros, incluindo os anteriores ao período exibido. O painel ainda não recebe eventos de descadastramento. As variações nos cartões comparam períodos consecutivos de mesma duração, quando há histórico e uma base de comparação positiva.
- As datas seguem o fuso de São Paulo. As séries longas agrupam os dias em intervalos. Passe o mouse sobre o gráfico ou use as setas para consultar os valores.
- **Interesses** reúne idiomas pelo código enviado pelo portal. Produtos conhecidos são associados à especialidade. Os textos livres ficam em Temas. Ao lançar um novo produto, inclua o código e o nome em `names` no arquivo `admin/dados.js` e confira o mapeamento de especialidade.
- **Origens** usa `utm_source` e, na ausência dela, `src`. Campanhas usa `utm_campaign`. A contagem corresponde a sugestões registradas com essa origem. Para medir visitas, compras ou retorno sobre anúncios serão necessárias outras fontes.
- **Confirmações** distingue a aceitação do envio pelo Resend, a fila pendente, a falha e a ausência de envio. A entrega e a abertura dependem de eventos adicionais.
- **Exportar contatos** gera um CSV por tema com os filtros globais e o período selecionados. O campo de busca filtra apenas a tabela visível. A exportação exige a versão de consentimento `topic-alert-v1`, data e endereço válido. O pedido cobre a confirmação e o aviso de lançamento daquele tema. Confira eventuais cancelamentos recebidos por outros canais antes de qualquer disparo.

## Testes

Execute `node --test admin/painel.test.mjs tests/*.test.mjs` na raiz. Os testes usam registros fictícios e não acessam o banco de produção.
