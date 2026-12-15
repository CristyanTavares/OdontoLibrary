# Publicação dos guias e das fichas

O portal é estático. Rode `node scripts/gerar.mjs` na raiz do repositório depois de editar os textos, os volumes ou as páginas de origem. O comando atualiza os arquivos de publicação em `public/`. Confira o resultado com `node --test tests/*.test.mjs` e versione juntos a fonte e o conteúdo gerado.

- Edite o catálogo em `public/content.js`, as descrições das funcionalidades em `scripts/acervo.mjs`, os guias e as fontes em `scripts/guias.mjs` e os resumos das páginas de apresentação em `scripts/edicoes.mjs`. Mantenha a data da edição associada ao texto. Um novo guia precisa de referências e do identificador de sua especialidade.
- O gerador usa `public/especialidade.html` como modelo de desenvolvimento. A página genérica fica fora do índice. Os arquivos estáticos em `public/especialidades/` atendem às rotas públicas sem o antigo rewrite genérico. O script do portal acrescenta os recursos interativos.
- O HTML inicial da página principal e do catálogo recebe metadados e conteúdo para leitura sem JavaScript. Preserve os contêineres de especialidades e de perguntas frequentes. O cabeçalho gerado vai do título até antes do ícone.
- O índice `llms.txt` aponta para cada ficha. O consolidado `llms-full.txt` usa os mesmos textos. Cada edição externa possui também um cabeçalho Link configurado em `vercel.json`.
- O sitemap inclui as páginas HTML do portal e as ofertas sem conflito de URL canônica. As quatro apresentações de Endodontia têm um canonical relativo para a raiz em seus projetos de origem. Depois de corrigir e validar essas origens, atualize a seleção em `scripts/gerar.mjs`. A página de especialidade e o guia de Endodontia já constam no mapa.
- Mantenha arquivos pagos, telas pós-compra, dados pessoais e parâmetros de campanhas fora do acervo público. O arquivo robots.txt orienta rastreadores. O acesso a dados restritos depende de autorização no servidor.

## Conferência da página inicial após a publicação

1. Confirme que `https://odontolibrary.com/` abre com o título “OdontoLibrary | Atlas e Livros Ilustrados de Odontologia”. O título e a descrição vêm de `scripts/gerar.mjs`. Ao editar os textos visíveis, mantenha a versão em português de `public/content.js` alinhada com `public/index.html`.
2. Confira o primeiro retorno dos dois comandos abaixo. Espere `308` e um cabeçalho `Location` para o mesmo caminho em `https://odontolibrary.com`, incluindo os parâmetros da segunda URL. Se ainda receber `307`, abra [Settings → Domains na Vercel](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting) e edite o domínio `www.odontolibrary.com`. Selecione o destino `odontolibrary.com` com redirecionamento permanente `308`, salve e teste novamente.

   ```powershell
   curl.exe -I "https://www.odontolibrary.com/"
   curl.exe -I "https://www.odontolibrary.com/guias?utm_source=teste"
   ```

3. No [Google Search Console](https://search.google.com/search-console), selecione a propriedade da OdontoLibrary e inspecione `https://odontolibrary.com/`. Confira a última leitura e a URL canônica escolhida pelo Google, se disponível. Use **Testar o URL publicado** e, se estiver acessível para indexação, **Solicitar indexação**. Em **Sitemaps**, confira se `https://odontolibrary.com/sitemap.xml` já foi enviado e processado.
