# Publicação dos guias e das fichas

O portal é estático. Rode `node scripts/gerar.mjs` na raiz do repositório depois de editar os textos, os volumes ou as páginas de origem. O comando atualiza os arquivos de publicação em `public/`. Confira o resultado com `node --test tests/*.test.mjs` e versione juntos a fonte e o conteúdo gerado.

- Edite o catálogo em `public/content.js`, as descrições das funcionalidades em `scripts/acervo.mjs`, os guias e as fontes em `scripts/guias.mjs` e os resumos das páginas de apresentação em `scripts/edicoes.mjs`. Mantenha a data da edição associada ao texto. Um novo guia precisa de referências e do identificador de sua especialidade.
- O gerador usa `public/especialidade.html` como modelo de desenvolvimento. A página genérica fica fora do índice. Os arquivos estáticos em `public/especialidades/` atendem às rotas públicas sem o antigo rewrite genérico. O script do portal acrescenta os recursos interativos.
- O HTML inicial da página principal e do catálogo recebe metadados e conteúdo para leitura sem JavaScript. Preserve os contêineres de especialidades e de perguntas frequentes. O cabeçalho gerado vai do título até antes do ícone.
- O índice `llms.txt` aponta para cada ficha. O consolidado `llms-full.txt` usa os mesmos textos. Cada edição externa possui também um cabeçalho Link configurado em `vercel.json`.
- O sitemap inclui as páginas HTML do portal e as ofertas sem conflito de URL canônica. As três apresentações internacionais de Endodontia ainda têm um canonical relativo para a raiz em seus projetos de origem. A apresentação em português e a de Prótese são locais.
- Edite preços, planos, links e amostras em `scripts/ofertas.mjs`. Cada campo `checkout` vazio ativa o aviso de lançamento daquele plano. Para abrir as vendas de Prótese, informe os links Wiapy corretos do básico e do completo e rode o gerador. Confira idioma, preço e conteúdo dos dois pedidos. O modelo em `scripts/pagina-oferta.mjs` gera `public/endodontia/index.html` e `public/protese/index.html`. As imagens de amostra seguem a numeração de páginas dos PDFs, contando a capa.
- Mantenha arquivos pagos, telas pós-compra, dados pessoais e parâmetros de campanhas fora do acervo público. O arquivo robots.txt orienta rastreadores. O acesso a dados restritos depende de autorização no servidor.

## Bucomaxilo em espanhol

A página do Volume I fica em `public/es/bucomaxilo/`. Edite `ofertas.js` nesse diretório. Os valores são totais em centavos de dólar.

| Campo | Conteúdo |
|---|---|
| `pixelId` | ID do Pixel da Meta específico para espanhol |
| `basic.checkout` | Link Hotmart ES do Atlas a US$ 14,90 |
| `complete.checkout` | Link Hotmart ES do Atlas com três guias a US$ 24,90 |
| `upgrade.checkout` | Link Hotmart ES do pacote com desconto a US$ 19,90, total após escolher o básico |

Enquanto faltar um link válido, os botões oferecem o formulário de aviso em espanhol. Com três links distintos a página habilita os checkouts e a UTMify.

Em `odontolibrary.com/es/bucomaxilo/`, o atributo `data-meta-pageview-only` limita o Pixel da página a um `PageView` por carregamento. A página não envia `InitiateCheckout`. A configuração de eventos da própria Hotmart é independente. O Pixel só carrega no domínio de produção e com um ID válido.

Os redirecionamentos usam `window.location.href` e repassam os parâmetros de `window.location.search`, inclusive valores vazios e repetidos. Os parâmetros próprios do destino têm prioridade para preservar a oferta e o modo de checkout. Evite incluir dados pessoais ou tokens nas URLs de campanha, pois também serão encaminhados à Hotmart.

Antes de liberar anúncios, confira na Hotmart o idioma, o preço e os arquivos de cada oferta. Inclua o produto ES no webhook internacional e as três ofertas no painel de vendas. Teste a página no celular, inclusive a recusa e o aceite do upgrade. Use `node --test tests/commerce/bucomaxilo-es.test.mjs` para verificar os links configurados e os eventos sem abrir os checkouts.

## Conferência da página inicial após a publicação

1. Confirme que `https://odontolibrary.com/` abre com o título “OdontoLibrary | Atlas e Livros Ilustrados de Odontologia”. O título e a descrição vêm de `scripts/gerar.mjs`. Ao editar os textos visíveis, mantenha a versão em português de `public/content.js` alinhada com `public/index.html`.
2. Confira o primeiro retorno dos dois comandos abaixo. Espere `308` e um cabeçalho `Location` para o mesmo caminho em `https://odontolibrary.com`, incluindo os parâmetros da segunda URL. Se ainda receber `307`, abra [Settings → Domains na Vercel](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting) e edite o domínio `www.odontolibrary.com`. Selecione o destino `odontolibrary.com` com redirecionamento permanente `308`, salve e teste novamente.

   ```powershell
   curl.exe -I "https://www.odontolibrary.com/"
   curl.exe -I "https://www.odontolibrary.com/guias?utm_source=teste"
   ```

3. No [Google Search Console](https://search.google.com/search-console), selecione a propriedade da OdontoLibrary e inspecione `https://odontolibrary.com/`. Confira a última leitura e a URL canônica escolhida pelo Google, se disponível. Use **Testar o URL publicado** e, se estiver acessível para indexação, **Solicitar indexação**. Em **Sitemaps**, confira se `https://odontolibrary.com/sitemap.xml` já foi enviado e processado.
