# Ingredientes e quantidades proporcionais

Para receitas com sabores, leia também [Receitas com sabores](sabores.md). Os IDs são globais: primeiro a base, depois cada sabor na ordem de `flavors`, sem repetir ou reiniciar a sequência. Os tokens de cada sabor podem apontar para a base ou para seus próprios ingredientes.

Novas receitas devem cadastrar `ingredients` como objetos com `id` obrigatório. Os IDs são locais a cada receita: use 1, 2, 3... na ordem da lista, sem repetir nem pular números. Duas receitas diferentes podem começar no ID 1. O schema de publicação recusa ingredientes sem ID, IDs repetidos, fora de ordem ou com lacunas.

```json
{
  "ingredients": [
    {
      "id": 1,
      "name": "massa fresca",
      "quantity": 500,
      "unit": "g",
      "recipeSlug": "massa-fresca"
    },
    { "id": 2, "name": "cebola", "quantity": 0.5, "unit": null },
    {
      "id": 3,
      "name": "suco de limão",
      "quantity": null,
      "unit": null,
      "note": "a gosto"
    },
    {
      "id": 4,
      "name": "água",
      "quantity": null,
      "unit": null,
      "note": "até cobrir"
    }
  ],
  "steps": [
    {
      "title": "Prepare os ingredientes",
      "text": "Fatie {{quantity:2}} cebola. Cozinhe {{quantity:1}} de massa fresca. Adicione suco de limão a gosto e água até cobrir. Deixe descansar por 10 minutos."
    }
  ]
}
```

- `id`: inteiro positivo e sequencial. É a referência do ingrediente nas etapas e no seletor; nunca use a posição do array como referência. Se reorganizar a lista, renumere e atualize todos os tokens na mesma alteração.
- `name`: nome do ingrediente, sem a quantidade.
- `quantity`: número positivo, incluindo frações em decimal (`0.5` para meia unidade), ou `null` quando não existe quantidade determinada. Nunca inventar uma quantidade para ingredientes a gosto.
- `unit`: unidade original, como `g`, `kg`, `ml`, `l`, `colher de sopa` ou `pitada`; `null` para unidades contadas pelo nome, como ovos e cebolas. O cálculo não converte unidades.

- `note`: observação opcional, como `a gosto`, `até cobrir`, `opcional` ou `para o molho`.
- `recipeSlug`: referência opcional a outro preparo já cadastrado no índice. Use apenas o slug, sem URL. O site mostra o link somente quando a receita existe e não aponta para a própria receita atual. Não vincule ingredientes a preparos diferentes apenas por semelhança no nome.

Na exibição, unidades culinárias reconhecidas mudam para o plural quando a quantidade calculada é maior que 1: `1 folha`, `2 folhas`, `1 colher de sopa`, `2 colheres de sopa`. Uma unidade cadastrada no plural também volta ao singular ao reduzir a quantidade. Abreviações como `g`, `kg` e `ml` e unidades desconhecidas são preservadas. Essa formatação vale para ingredientes, instruções, cópia e JSON-LD; o JSON original não é alterado.

O usuário escolhe um ingrediente com quantidade definida e informa a nova quantidade na mesma unidade. A proporção é `nova quantidade / quantidade original`, aplicada a todos os ingredientes numéricos. Valores `null` permanecem inalterados e não aparecem no seletor de referência. Trocar o ingrediente de referência mantém a proporção atual; restaurar volta aos valores originais. A exibição usa até seis algarismos significativos; o cálculo mantém os valores originais, sem arredondamento acumulado. Ovos podem resultar em frações: o site não arredonda automaticamente para unidades inteiras.

## Quantidades nas instruções

Qualquer quantidade de ingrediente em `steps[].text` ou `steps[].title` deve usar `{{quantity:ID}}`. O token é substituído pelo número calculado e pela unidade declarada; para `unit: null`, ele produz apenas o número. Exemplo: `Adicione {{quantity:1}} de farinha` resulta em `Adicione 400 g de farinha` na proporção original. Não repita `g`, `ml` ou outra unidade depois do token.

Não escreva `400 g de farinha`, `1/2 cebola` ou `dois ovos` nas etapas: use o token do ingrediente correspondente. Nomes iguais com usos diferentes precisam de IDs diferentes, como o shoyu da proteína e o shoyu do molho. Confira o nome, a quantidade e a observação para escolher o ID correto. Se apenas parte de uma quantidade for usada em etapas distintas, cadastre as partes como ingredientes separados com IDs e observações próprias; não vincule cada etapa à quantidade total.

Não use tokens para ingredientes `quantity: null`. Escreva `a gosto`, `quanto baste` ou `até cobrir` normalmente. Tempos, temperaturas, dimensões, quantidades de utensílios e divisões operacionais (como cortar em quatro partes) continuam como texto literal e não são multiplicados. O rendimento declarado também não é alterado automaticamente.

O Zod verifica a sequência dos IDs, a sintaxe dos tokens, a existência da referência e se a quantidade é numérica. Também rejeita unidades duplicadas após os tokens, medidas fixas comuns e contagens reconhecíveis pelos nomes dos ingredientes. A correspondência culinária entre cada ingrediente e sua etapa ainda exige revisão: nenhum validador interpreta com certeza toda frase possível.

O site compartilha a mesma proporção entre lista e instruções. Restaurar ou limpar a seleção restaura ambas. Sem progresso salvo, o HTML inicial e o JSON-LD resolvem os tokens usando as quantidades originais. Com um cookie de progresso válido, ambos usam a proporção salva pelo visitante. Nunca publique `{{quantity:ID}}` literalmente no conteúdo renderizado ou nos dados estruturados do Google. A busca considera o nome e as observações.

## Progresso salvo por receita

O cookie `recipe_progress_<slug>` guarda os IDs marcados, o ID do ingrediente de referência, a quantidade numérica válida e `tipsExpanded`, que indica se as dicas estão abertas. É limitado ao caminho `/receitas/<slug>`, usa `SameSite=Lax`, `Secure` em HTTPS e expira 90 dias após a última interação. O navegador grava o cookie imediatamente; o servidor lê com `cookies()` para restaurar o estado no HTML, antes da hidratação. Não há dependência de localStorage ou de requisição adicional para salvar. Cookies anteriores sem `tipsExpanded` continuam válidos e abrem as dicas por padrão.

Cookies inválidos ou de outra receita são ignorados. Uma revisão da lista de ingredientes invalida as marcações e a proporção anteriores, evitando aplicar marcações a IDs renumerados, mas mantém a preferência de abrir ou fechar as dicas. Valores inválidos temporários do input não substituem a última quantidade válida salva. Restaurar quantidades limpa apenas a referência, mantendo os checks e as dicas; o cookie é removido quando não há checks, não há referência e as dicas estão abertas (estado padrão). Dicas fechadas mantêm o cookie mesmo sem outros dados. Com cookies bloqueados, a receita continua utilizável sem persistência entre visitas.

Antes de publicar novos JSONs, publique também o schema atualizado. As regras entre campos, como verificar que um ID existe em outra lista, não são inteiramente expressáveis em JSON Schema padrão; execute a validação Zod do site antes da publicação. A leitura temporária de receitas antigas sem IDs existe apenas para compatibilidade durante a propagação do cache; não use esse formato em cadastros novos nem use tokens sem IDs explícitos. Os arquivos continuam sendo consumidos exclusivamente do GitHub; arquivos preparados em `output/` são apenas material de revisão, sem uso pela aplicação.
