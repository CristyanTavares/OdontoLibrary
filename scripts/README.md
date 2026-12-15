# Publicação dos guias e das fichas

O portal é estático. Rode `node scripts/gerar.mjs` na raiz do repositório depois de editar os textos, os volumes ou as páginas de origem. O comando atualiza os arquivos de publicação em `public/`. Confira o resultado com `node --test tests/*.test.mjs` e versione juntos a fonte e o conteúdo gerado.

- Edite o catálogo em `public/content.js`, as descrições das funcionalidades em `scripts/acervo.mjs`, os guias e as fontes em `scripts/guias.mjs` e os resumos das páginas de apresentação em `scripts/edicoes.mjs`. Mantenha a data da edição associada ao texto. Um novo guia precisa de referências e do identificador de sua especialidade.
- O gerador usa `public/especialidade.html` como modelo de desenvolvimento. A página genérica fica fora do índice. Os arquivos estáticos em `public/especialidades/` atendem às rotas públicas sem o antigo rewrite genérico. O script do portal acrescenta os recursos interativos.
- O HTML inicial da página principal e do catálogo recebe metadados e conteúdo para leitura sem JavaScript. Preserve os contêineres de especialidades e de perguntas frequentes. O cabeçalho gerado vai do título até antes do ícone.
- O índice `llms.txt` aponta para cada ficha. O consolidado `llms-full.txt` usa os mesmos textos. Cada edição externa possui também um cabeçalho Link configurado em `vercel.json`.
- O sitemap inclui as páginas HTML do portal e as ofertas sem conflito de URL canônica. As quatro apresentações de Endodontia têm um canonical relativo para a raiz em seus projetos de origem. Depois de corrigir e validar essas origens, atualize a seleção em `scripts/gerar.mjs`. A página de especialidade e o guia de Endodontia já constam no mapa.
- Mantenha arquivos pagos, telas pós-compra, dados pessoais e parâmetros de campanhas fora do acervo público. O arquivo robots.txt orienta rastreadores. O acesso a dados restritos depende de autorização no servidor.
