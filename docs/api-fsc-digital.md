# Ligação FSC Digital ↔ Cartazes

Especificação para quem desenvolve a FSC Digital. São três peças independentes: cada uma é útil sozinha e podem ser feitas por esta ordem.

| Peça | O que faz | Trabalho na FSC Digital |
|---|---|---|
| 1. Botão «Criar cartaz» | Abre a app Cartazes com o jogo preenchido | Um link na página do jogo |
| 2. Receber cartazes | Cartaz aprovado, com legenda, pronto a publicar | Consultar um endereço e confirmar a publicação |
| 3. Aniversários | A app Cartazes mostra quem faz anos nos próximos 14 dias, já com a foto | Enviar uma lista por dia e as fotos que a resposta pedir |

---

## 1. Botão «Criar cartaz»

Não precisa de chave nem de servidor. É um link normal, a abrir num separador novo:

```
https://fayalsportclub.github.io/cartazes/#jogo?equipaId=futebol-juvenis-masculinos-2026-2027&prova=Campeonato%20AFH&jornada=5&adversario=FC%20Flamengos&data=2027-01-10&hora=11:30&campo=Campo%20do%20Vale&casa=0&jogoId=abc123
```

| Parâmetro | Obrig. | Notas |
|---|---|---|
| `equipaId` ou `escalao` | sim | `equipaId` da FSC Digital (o escalão é deduzido) ou o texto do escalão, por exemplo `Seniores femininos` |
| `adversario` | sim | |
| `data` | sim | `AAAA-MM-DD` |
| `hora` | sim | `HH:MM` |
| `casa` | sim | `1` em casa, `0` fora |
| `prova` | recomendado | |
| `jornada` | não | número ou texto |
| `campo` | recomendado | |
| `jogoId` | recomendado | volta no cartaz (peça 2), para o ligarem ao jogo certo |

- Todos os valores têm de ir codificados (`encodeURIComponent`).
- Os dados vão depois do `#`, por isso ficam no browser e não são enviados a nenhum servidor. Enviar só dados do jogo, nunca nomes de atletas.
- Quem carrega no botão precisa de uma conta na app Cartazes.

```js
const p = new URLSearchParams({ equipaId, prova, jornada, adversario, data, hora, campo, casa: emCasa ? '1' : '0', jogoId });
const link = `https://fayalsportclub.github.io/cartazes/#jogo?${p}`;
```

---

## Regras das peças 2 e 3

- **Base:** `https://rtpnvhjddmcjmomztens.supabase.co/functions/v1/cartazes-api`
- **Autenticação:** cabeçalho `x-api-key: <chave>`. A chave é criada por um administrador na app Cartazes e entregue em privado.
- **A chave fica só no servidor da FSC Digital.** Nunca pode ir para o browser nem para o código público.
- **Formato:** JSON UTF-8. Os erros vêm como `{ "erro": "mensagem" }`.
- **Testar a ligação:** `GET /estado` devolve `{ "ok": true, "prontos": 2, "aniversarios": 310 }`. Com a chave errada, `401`.

---

## 2. Receber cartazes

### `GET /cartazes`

Devolve os cartazes aprovados e ainda por publicar, do mais antigo para o mais recente (100 no máximo). Só aparecem aqui depois de um administrador do clube os aprovar.

Parâmetros opcionais: `jogoId` (só os de um jogo) e `estado=publicado` (os já publicados).

```json
{
  "cartazes": [
    {
      "id": "74d293a6-8fe6-4121-85b8-baf66ce0c711",
      "tipo": "jogo",
      "estado": "pronto",
      "formato": "post",
      "jogoId": "abc123",
      "titulo": "FC Flamengos × Fayal SC",
      "legenda": "Texto pronto a publicar",
      "data": "2027-01-10",
      "jogo": { "escalao": "Juvenis", "prova": "Campeonato AFH, 5.ª jornada", "adversario": "FC Flamengos", "data": "2027-01-10", "hora": "11:30", "campo": "Campo do Vale", "emCasa": false },
      "imagem": { "url": "https://…", "expiraEm": "2026-12-19T18:17:43Z", "tipo": "image/jpeg", "largura": 1440, "altura": 1800 },
      "criadoEm": "2026-12-18T18:17:38Z",
      "publicacaoUrl": null
    }
  ]
}
```

| Campo | Valores |
|---|---|
| `tipo` | `jogo`, `aniversario` (`jogoId` é `null` e não há `jogo`) ou `agenda` (vários jogos do fim de semana num só cartaz: `jogoId` é `null` e, em vez de `jogo`, vem `jogos`, uma lista com `escalao`, `prova`, `equipa` (`A`, `B` ou vazio, quando o clube tem duas equipas), `adversario`, `data`, `hora`, `campo` e `emCasa`) |
| `formato` | `post` (4:5, para o feed) ou `story` (9:16) |
| `imagem.url` | JPEG, acessível sem chave durante 24 horas. Serve diretamente à API de publicação da Meta. Não guardar este endereço: pedir um novo quando for preciso |

Cada jogo pode ter vários cartazes: anúncio, equipa inicial (`titulo` começa por `Equipa inicial:`) e resultado (`Resultado:`), cada um em `post` e em `story`. O fim de semana tem outros quatro: de iniciados para cima, `Agenda:` e `Resultados:`; até infantis, `Agenda da formação:` e `Resultados da formação:` (é assim que o `titulo` começa). Com mais de 10 golos de diferença, o marcador não aparece no cartaz, no título nem na legenda: só V em quem venceu e D em quem perdeu. A FSC Digital não o deve acrescentar. A equipa inicial sai minutos antes do jogo: convém consultar mais vezes na hora anterior ao início.

As imagens são apagadas 90 dias depois de criadas.

**Consultar** de 15 em 15 minutos, ou quando alguém abre a página de publicação.

### `POST /cartazes/{id}/publicado`

Chamar **logo a seguir** a publicar, para o cartaz não ser publicado duas vezes.

```json
{ "url": "https://www.instagram.com/p/…" }
```

O `url` é opcional; se vier, aparece na app Cartazes. Pode ser repetido sem problema (por exemplo, Instagram e depois Facebook).
Resposta `{ "ok": true }`. Com `409`, o cartaz foi retirado entretanto e **não deve ser publicado**.

---

## 3. Aniversários

### `POST /aniversarios`

Enviar a lista completa **uma vez por dia**. Até 1000 pessoas por pedido.

```json
[
  { "jogadorId": "abc123", "nome": "Maria Silveira", "escalao": "Juvenis", "dia": 14, "mes": 5, "idade": 16, "autorizaFoto": true },
  { "jogadorId": "def456", "ativo": false }
]
```

| Campo | Obrig. | Notas |
|---|---|---|
| `jogadorId` | sim | identificador da pessoa; também serve para treinadores e dirigentes |
| `nome` | sim | primeiro e último nome, como deve aparecer no cartaz |
| `escalao` | recomendado | escalão ou função (`Treinador`, `Diretora`…) |
| `dia`, `mes` | sim | números |
| `idade` | recomendado | a idade que **completa** no próximo aniversário (número). Sai no cartaz. Sem ela, o cartaz mostra só o dia |
| `autorizaFoto` | não | `true` só se houver autorização para publicar a fotografia nas redes sociais do clube (nos menores, dada pelo encarregado de educação). Sem este campo, vale `false` |
| `ativo` | não | `false` retira a pessoa e apaga a foto |

Resposta:

```json
{ "guardados": 1, "retirados": 1, "erros": [], "enviarFoto": ["abc123"] }
```

Um erro numa pessoa não impede as outras: vem em `erros` como `{ "jogadorId": "…", "erro": "dia ou mes inválido" }`.

`enviarFoto` traz quem faz anos nos próximos 14 dias (ou fez nos últimos 3), tem autorização e ainda não tem foto do nosso lado. Para cada um, fazer o pedido seguinte.

### `PUT /aniversarios/{jogadorId}/foto`

A imagem vai **diretamente no corpo** do pedido, sem JSON, base64 nem formulário. O `jogadorId` vai codificado para URL.

```bash
curl -X PUT "$BASE/aniversarios/abc123/foto" -H "x-api-key: $CHAVE" -H "Content-Type: image/jpeg" --data-binary @foto.jpg
```

- JPEG, PNG ou WebP, até 8 MB. Enviar o **original**, não a miniatura: o ideal são 1000 píxeis ou mais no lado menor.
- Resposta `{ "ok": true }`. Repetir o pedido troca a foto.

| Erro | Motivo |
|---|---|
| `403` | A pessoa não tem `autorizaFoto: true` |
| `404` | A pessoa ainda não foi enviada em `POST /aniversarios` |
| `409` | Não faz anos nos próximos 14 dias: a foto não é guardada |
| `413`, `415` | Mais de 8 MB, ou não é JPEG, PNG nem WebP |

`DELETE /aniversarios/{jogadorId}/foto` apaga a foto a qualquer momento.

### O ciclo diário

1. `POST /aniversarios` com a lista completa.
2. Para cada código em `enviarFoto`, `PUT /aniversarios/{jogadorId}/foto`.
3. No próprio dia, ir buscar os cartazes com `GET /cartazes` (peça 2), publicar e confirmar com `POST /cartazes/{id}/publicado`.

O resto é nosso: na véspera, a app Cartazes faz sozinha o cartaz nos dois formatos e um administrador valida-o.

- Um cartaz de aniversário **só aparece em `GET /cartazes` no próprio dia** (hora dos Açores) e só se tiver sido validado. Tudo o que lá estiver pode ser publicado logo.
- Pode ser validado durante o dia: consultar várias vezes, por exemplo de 30 em 30 minutos. Convém enviar a lista e as fotos até às 17h00 da véspera.
- Passado o dia sem validação, o cartaz sai da lista.
- **Antes de ligar esta peça, desligar a publicação automática de aniversários da FSC Digital** no Facebook e no Instagram. Com as duas ligadas, saem publicações repetidas.

### Dados pessoais

- A maioria são menores. **Não enviar** data ou ano de nascimento, contactos nem documentos.
- Enviar só pessoas com autorização para publicar o nome. A fotografia precisa também de `autorizaFoto`.
- As fotos ficam numa pasta privada, só os utilizadores da app as abrem, e são apagadas quando passam 3 dias do aniversário, na primeira utilização ou envio seguinte.
- Se a autorização for retirada, basta enviar a pessoa sem `autorizaFoto` (ou com `false`): a foto é apagada logo e os cartazes por publicar são retirados.
