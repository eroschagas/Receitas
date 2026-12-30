# Eros Receitaria

Site de receitas em português com Next.js App Router, TypeScript, SCSS Modules e renderização no servidor em todas as páginas de conteúdo. O navegador recebe receitas e links no HTML inicial. A lista de ingredientes e o autocomplete usam estado no cliente.

A identidade usa uma logo vetorial em `public/brand/eros-receitaria.svg`, reutilizada por `BrandLogo`, e favicon correspondente. O header fica fixo, com espaço reservado e compensação para âncoras. O autocomplete usa uma API interna de leitura do GitHub, com debounce de 250 ms, cancelamento de requisições antigas e navegação por teclado. O formulário GET continua disponível sem JavaScript.

## Design system

O design system é uma biblioteca de componentes reutilizáveis em `src/components/ui`. Os tokens de cor, tipografia, espaçamento, bordas, foco e movimento ficam em `src/assets/main.scss`. Cada componente possui SCSS local com BEM. Header, catálogo e estados de erro reutilizam esses controles; não existe página de demonstração.

- `Button.tsx`: botão e `ButtonLink`, com variantes primária, secundária e discreta, tamanhos e estado desativado.
- `TextField.tsx`: input com rótulo, ícones, ações e estados de foco e desativado.
- `Badge.tsx`: etiquetas informativas com variações de cor.
- `FilterChip.tsx`: botões de filtro com estado ativo acessível.
- `Icon.tsx`: ícones Phosphor (`@phosphor-icons/react`), com tamanho e peso tipados. O peso padrão é `regular`; os imports individuais SSR mantêm os ícones disponíveis no HTML inicial e limitam o carregamento aos ícones utilizados.
- `SectionHeading.tsx`: título de seção com texto de apoio e conteúdo lateral opcional.

O endpoint `/api/receitas/sugestoes?q=...` retorna até cinco sugestões por nome ou ingrediente a partir de dois caracteres. Ele não grava dados, não expõe credenciais e não deve ser indexado. Não há leitura local de receitas. A consulta completa continua em `/receitas?q=...`, renderizada no servidor.

O hero destaca a segunda receita mais recente cadastrada em `Almoço e jantar`, contando do final para o início dos caminhos de `index.json`, sem considerar a data de publicação. Se houver somente uma receita nessa categoria, ela é usada; sem nenhuma, o hero não é exibido. Ao cadastrar, acrescente o novo caminho ao final do índice. O mesmo destaque fornece a imagem social da home. Hero e cards reutilizam `RecipeImageLink`, com zoom por transformação em uma camada estável, imagem fora do fluxo, sem alteração de posição ou dimensões e com respeito a `prefers-reduced-motion`.

Os espaçamentos usam a escala de 4 px para padding e gap, priorizando composição com flex. O grid é mantido no catálogo por ser uma disposição bidimensional. Margens são limitadas ao reset e à centralização do contêiner; a separação entre elementos usa gap.

## Rodar

Requer Node.js 22 ou superior.

```sh
npm install
npm run dev
```

Abra http://localhost:3000. Para produção: `npm run build` e `npm start`. Validação: `npm test` e `npm run typecheck`.

Para testar no celular pela mesma rede, use o IP privado da máquina na porta do servidor. O `next.config.ts` detecta os IPv4 privados das interfaces locais e os adiciona a `allowedDevOrigins` para permitir o JavaScript de desenvolvimento e o WebSocket do Next. Não há liberação global de origens. Se trocar de rede enquanto o servidor estiver rodando, reinicie `npm run dev` para atualizar essa lista.

## Google AdSense

A integração está preparada e desativada por padrão. Consulte [configuração do AdSense](docs/adsense.md) para cadastrar a conta, verificar o site publicado e ativar os anúncios posteriormente.

## Receitas no GitHub

O site lê receitas exclusivamente do repositório público [eroschagas/receitas-data](https://github.com/eroschagas/receitas-data), com um JSON por receita em subpastas de categoria. O campo `slug` define a URL. O servidor valida os campos com Zod e rejeita slugs duplicados. Não há leitura de receitas locais nem fallback para exemplos.

Ao publicar o site na Vercel, conecte o repositório do código do site. As receitas ficam no repositório separado e são consultadas durante o SSR. A conexão do ChatGPT com o GitHub depende das permissões de escrita disponíveis na sessão; o site não concede essas permissões.

O `index.json` remoto contém `version: 1` e um array `recipes` com caminhos relativos para os JSONs individuais. Ao cadastrar uma receita, adicione o arquivo e sua referência no índice na mesma alteração. O formato anterior de um array contendo todas as receitas também é aceito.

A leitura ocorre apenas no servidor, sem cache do Next.js, com timeout de 10 segundos por requisição. Esse modo requer repositório público e utiliza uma requisição para o índice mais uma por receita a cada renderização. O próprio cache do GitHub Raw pode atrasar a propagação das alterações. Para volumes maiores considere cache e invalidação. Falhas da fonte apresentam erro, sem substituir silenciosamente o conteúdo por exemplos. Não é necessário refazer o deploy do site para atualizar os dados do repositório separado.

Execute `npm run schema:export` ao alterar o contrato Zod para atualizar `schemas/recipe.schema.json` e publique a nova versão como `recipe.schema.json` no repositório de dados. O índice e os caminhos remotos são validados antes das leituras; o conteúdo passa pelo contrato Zod. As seis receitas iniciais foram publicadas no GitHub, e as cópias locais de receitas e índice foram removidas após comparar os conteúdos remotos com os originais.

O repositório de dados deste projeto é [eroschagas/receitas-data](https://github.com/eroschagas/receitas-data). Para consumir as receitas publicadas nele, use a configuração abaixo no `.env.local` ou nas variáveis do ambiente de hospedagem:

```dotenv
RECIPES_JSON_URL=https://raw.githubusercontent.com/eroschagas/receitas-data/main/index.json
```

Esse endereço é o padrão remoto do site e também está configurado no `.env.local` desta cópia de trabalho. O arquivo é ignorado pelo Git. Mesmo sem a variável, o site continua lendo esse endereço no GitHub. Uma URL configurada incorretamente ou uma falha remota apresenta erro e nunca ativa uma fonte local. A indexação permanece desativada até configurar o domínio de produção.

## Pedir uma receita ao ChatGPT

O fluxo atualizado para enviar receita com foto, converter os três recortes e publicar os arquivos está em [Cadastro de receitas e fotos](docs/receitas-e-fotos.md). Use esse guia para as próximas receitas. O contrato aceita `images` com três proporções e mantém `image` para compatibilidade com as receitas já publicadas.

Use um JSON existente como contrato e adapte este pedido:

> Escreva uma receita de [prato] em português do Brasil conforme recipe.schema.json do repositório eroschagas/receitas-data. Retorne JSON válido, sem markdown. Use slug único em kebab-case, description com ao menos 30 caracteres, category como Almoço e jantar, Doces, Lanches, Bebidas ou Preparo; difficulty como Fácil, Média ou Avançada; prepMinutes, cookMinutes e servings inteiros; ingredients como objetos com name, quantity (number positivo ou null), unit (string ou null), note opcional e recipeSlug opcional de um preparo existente; steps como array de objetos com title e text; tips e tags como arrays de strings. Use somente uma imagem HTTPS real do prato que eu fornecer e descreva-a em imageAlt. Não invente autor, datas, avaliações, testes culinários nem valores nutricionais. Inclua tempos de descanso e explique no texto quaisquer períodos adicionais. Solicite a imagem caso eu não a tenha fornecido. Prepare o arquivo em recipes/<categoria>/<slug>.json e a referência em index.json. Só crie commit se eu autorizar explicitamente.

O schema efetivo está em `src/domain/recipe.ts`. As receitas de demonstração não foram testadas em cozinha. As imagens remotas do Unsplash são ilustrativas e devem ser revisadas/substituídas por fotos correspondentes ao prato antes da indexação pública; o schema não consegue verificar visualmente essa correspondência. A fonte das imagens é externa, então sua disponibilidade não é controlada pelo projeto. Os testes unitários usam somente dados sintéticos em `tests/fixtures`, que não são importados pela aplicação.

## SEO e publicação

Copie `.env.example` para `.env.local`. Informe `SITE_URL` com a origem real de produção, sem subcaminho, e configure `SITE_INDEXABLE=true` apenas no ambiente público final. Sem isso, o site mantém `noindex`, cabeçalho X-Robots-Tag, robots bloqueado e sitemap vazio para evitar URLs fictícias e indexação de previews. Previews Vercel permanecem bloqueados mesmo se herdarem as variáveis.

Configure essas variáveis antes de executar `npm run build` na hospedagem: as regras de cabeçalhos de `next.config.ts` são materializadas durante o build. Se alterar a configuração de indexação depois, execute um novo build para manter cabeçalhos, metadados, robots e sitemap coerentes.

Há títulos e descrições por receita, canônicos absolutos após configurar o domínio, Open Graph e Twitter com imagens reais, JSON-LD Recipe/HowToStep e BreadcrumbList, ItemList nos catálogos, sitemap dinâmico com categorias, robots.txt e 404 real para receitas inexistentes. Campos opcionais de autoria e datas só entram quando informados. Não há avaliações, calorias ou datas fabricadas. Buscas com `q` são noindex; categorias válidas têm canônico próprio. O site é monolíngue pt-BR.

Quando disponíveis, os três recortes reais da foto entram no JSON-LD como `ImageObject` com dimensões e no sitemap de imagens. A prévia social usa a versão 16:9; os cards e a página usam 4:3; o destaque usa 1:1. Os metadados permitem `max-image-preview:large`. O tempo total considera preparo, cozimento e descanso. Autoria estruturada, datas, culinária e fonte aparecem também no conteúdo visível. Use `npm run recipes:audit` para listar melhorias nos dados remotos, sem alterar as receitas.

Antes de liberar indexação: revise receitas e fotos, configure o domínio, verifique redirects HTTPS e domínio principal na hospedagem, teste as URLs públicas no Google Rich Results Test e Search Console, envie `/sitemap.xml` e confirme a inspeção de URLs. JSON-LD torna o conteúdo elegível para recursos de receita; não garante indexação, posicionamento ou rich results. Não foi implementado llms.txt porque é opcional e não substitui SEO técnico.

## Arquitetura

Receitas podem compartilhar uma base e ter [sabores](docs/sabores.md) em `flavors`. As abas alteram o recheio, ingredientes e instruções; a seleção é salva em cookie por receita e restaurada no SSR. Sem seleção válida, o primeiro sabor é o padrão. `RecipeFlavorSelection` compõe o conteúdo sem duplicação e o progresso fica separado por sabor. Os dados estruturados acompanham o sabor ativo e a proporção; busca e autocomplete consideram todos os sabores.

Páginas e layout compõem componentes. Cada seção possui estilos locais SCSS com BEM e responsividade; `src/assets/main.scss` contém tokens, reset e controles compartilhados. `Recipe` encapsula validação, tempo total, URL e busca. `RecipeRepository` recebe `RemoteRecipeSource` por interface; não há implementação local. A lógica de domínio e o acesso a dados ficam fora dos componentes de apresentação.

Consulte [ingredientes proporcionais e receitas vinculadas](docs/ingredientes-proporcionais.md) para o contrato e exemplos. Ingredientes novos exigem IDs sequenciais a partir de 1; quantidades nas etapas usam `{{quantity:ID}}` e são atualizadas junto com a lista. O validador rejeita IDs repetidos, referências inexistentes e tokens ligados a ingredientes com `quantity: null`.
