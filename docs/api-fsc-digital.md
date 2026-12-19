# Ligação FSC Digital ↔ Cartazes

Especificação para quem desenvolve a FSC Digital. São três peças independentes: cada uma é útil sozinha e podem ser feitas por esta ordem.

| Peça | O que faz | Trabalho na FSC Digital |
|---|---|---|
| 1. Botão «Criar cartaz» | Abre a app Cartazes com o jogo preenchido | Um link na página do jogo |
| 2. Receber cartazes | Cartaz aprovado, com legenda, pronto a publicar | Consultar um endereço e confirmar a publicação |
| 3. Aniversários | A app Cartazes mostra quem faz anos nos próximos 14 dias | Enviar uma lista por dia |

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

Enviar a lista uma vez por dia, ou quando um plantel muda. Até 1000 pessoas por pedido.

```json
[
  { "jogadorId": "abc123", "nome": "Maria Silveira", "escalao": "Juvenis", "dia": 14, "mes": 5 },
  { "jogadorId": "def456", "ativo": false }
]
```

| Campo | Obrig. | Notas |
|---|---|---|
| `jogadorId` | sim | identificador da pessoa; também serve para treinadores e dirigentes |
| `nome` | sim | primeiro e último nome, como deve aparecer no cartaz |
| `escalao` | recomendado | escalão ou função (`Treinador`, `Diretora`…) |
| `dia`, `mes` | sim | números |
| `ativo` | não | `false` retira a pessoa |

**Não enviar** data ou ano de nascimento, contactos, documentos nem fotografias. A maioria são menores e a app não precisa desses dados.

Resposta: `{ "guardados": 1, "retirados": 1, "erros": [ { "jogadorId": "…", "erro": "dia ou mes inválido" } ] }`. Um erro numa pessoa não impede as outras.

**Importante:** enviar só pessoas com autorização para publicar nome e fotografia nas redes sociais do clube.
