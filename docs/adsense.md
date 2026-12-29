# Google AdSense

O cadastro no AdSense, os dados de pagamento e a aprovação do site são feitos no Google. O site local ainda não pode ser analisado pelo serviço.

## Cadastro e publicação

1. Entre em [Google AdSense](https://adsense.google.com/start/) com sua conta Google. Se ainda não tiver uma, crie-a durante o cadastro. Enquanto não houver URL pública, escolha **Ainda não tenho um site**. Informe corretamente seu país e preencha os dados solicitados diretamente no Google.
2. Publique o Eros Receitaria. Configure `SITE_URL` com a URL real, `SITE_INDEXABLE=true` e o ambiente de produção. Confira HTTPS, conteúdo, navegação, robots e sitemap públicos. O Google precisa acessar as páginas para avaliá-las.
3. Adicione o site no painel do AdSense. Copie o identificador de editor do código fornecido pelo Google: `ca-pub-` seguido de 16 dígitos. Esse identificador é público; não compartilhe senha, documentos ou dados bancários no código.
4. Configure `ADSENSE_CLIENT_ID` na hospedagem e mantenha `ADSENSE_ENABLED=false`. Faça um novo build e publique. A tag de verificação será incluída no HTML pelo servidor, sem carregar o script de publicidade. A URL `/ads.txt` passará a responder com a identificação do editor. Confira se o conteúdo corresponde ao fornecido pelo Google.
5. No painel do Google, escolha a verificação por **metatag** e solicite a análise. A aprovação depende da avaliação do Google, não da presença da integração.

As variáveis estão em `.env.example`. Não há um identificador fictício no projeto. Um ID vazio ou fora do formato mantém a integração desativada.

## Antes de ativar anúncios

Publique uma política de privacidade acessível que descreva o uso real de cookies e dados, incluindo publicidade do Google e opções dos visitantes. Ela deve identificar o responsável e os canais de contato reais do site. Essa página ainda não está implementada; não foram inventados dados do responsável.

Configure também as mensagens de consentimento aplicáveis ao público atendido. Para anúncios personalizados no EEE, Reino Unido e Suíça, o Google exige uma CMP certificada integrada à TCF; a opção de regulamentações europeias em **Privacidade e mensagens** do AdSense atende a esse requisito. O projeto não implementa uma CMP própria. Ativar uma variável não configura consentimento nem substitui a política de privacidade.

Depois da aprovação e dessas configurações, habilite **Anúncios automáticos** no painel e defina `ADSENSE_ENABLED=true` na hospedagem. Refaça o build e publique. O componente `AdSense` carregará o script oficial após a hidratação. Os formatos e a posição dos anúncios automáticos são administrados no painel do Google; não foram inseridos blocos manuais nem espaços vazios no layout.

Para interromper o carregamento do script, volte `ADSENSE_ENABLED=false` e publique um novo build. A verificação e o `ads.txt` permanecem disponíveis enquanto o ID e a produção pública estiverem configurados.

## Ambientes e validação

Além de um ID válido, a integração exige `NODE_ENV=production` e as condições de indexação de `src/lib/config.ts`. Desenvolvimento, builds sem URL pública/indexação habilitada e previews da Vercel não publicam a metatag nem carregam anúncios; `/ads.txt` responde 404 nesses ambientes. Em outras hospedagens, mantenha `SITE_INDEXABLE=false` nos previews. `npm start` local não ativa anúncios com as configurações padrão.

`/ads.txt` é um documento técnico e não entra no sitemap de páginas. Não houve alteração de canônicos, receitas ou dados estruturados. Não é possível verificar aprovação, preenchimento de anúncios ou comportamento da CMP sem uma conta e um site público configurados.

## Referências oficiais

- [Criar uma conta](https://support.google.com/adsense/answer/7402253?hl=pt-BR)
- [Conectar o site e verificar por metatag](https://support.google.com/adsense/answer/7584263?hl=pt-BR)
- [Guia do ads.txt](https://support.google.com/adsense/answer/12171612?hl=pt-BR)
- [Informações obrigatórias na política de privacidade](https://support.google.com/adsense/answer/1348695?hl=pt-BR)
- [Requisitos de gestão de consentimento](https://support.google.com/adsense/answer/13554116?hl=pt-BR)
