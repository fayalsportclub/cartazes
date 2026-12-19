# Conceitos de cartaz: regras e atualização semanal

## O que é um conceito
Um ficheiro em `site/conceitos/<id>.js`, carregado em `site/index.html` **antes** de `aniversarios.js`, registado com:

`FSC.conceito({ id, nome, resumo, casa: [3 frases], fora: [3 frases], desenhar(c, p) })`

| Campo opcional | Efeito |
|---|---|
| `proposta: 'AAAA-MM-DD'` | Fica em «Por aprovar»; só entra nas propostas depois de um administrador aprovar |
| `substitui: '<id>'` | Quando aprovado, tira do banco esse conceito, se já tiver sido usado |
| `soPico: true` | Só é proposto em jogos no Pico |
| `soSeniores: true` | Só é proposto para seniores |
| `permanente: true` | Nunca é substituído, mesmo depois de usado |
| `linha: 'foto'` | Linha fotográfica: há sempre um destes nas três propostas, e nunca é substituído |

Os ficheiros antigos **não se apagam**: há cartazes enviados que dependem deles.

## Linha fotográfica
Pedida pelo Sandro a 19/12/2026, com cartazes de grandes clubes como referência: a foto manda, pouco texto, muito ar. Estão em `site/conceitos/fotograficos.js`: Título vertical, Foto inteira, Dia de Fayal (id `letra-gigante`) e Selo dos correios. São permanentes: **não se criam substitutos para eles, mesmo que já usados**. Dos conceitos novos de cada semana, pelo menos um deve seguir esta linha, com `linha: 'foto'` e `proposta`. Servem de referência de estilo, nunca para copiar o cartaz de outro clube.

Correções do Sandro: a foto ocupa o cartaz todo e as letras vão por cima dela, atrás da pessoa; nunca numa coluna que lhe roube espaço. «PRÓXIMO JOGO» não pode abafar o resto. Os dados do jogo vão em três ou quatro linhas pequenas.

O Frente a frente (`site/conceitos/frente-a-frente.js`) só leva os dois emblemas e também é permanente (`permanente: true`). O emblema do adversário junta-se na app (`site/emblemas.js`), fica só no aparelho e chega ao conceito em `p.emblema`; sem ele, `FSC.desenharEmblema` faz um escudo com as iniciais.

Quando a app tira o fundo, `p.foto` traz também `original` (a fotografia inteira) e `corte` (`[x, y, largura, altura]` da pessoa na original): dá para pôr a pessoa à frente das letras com o cenário atrás. Na ferramenta de revisão é a foto `o`.

## Cartazes fixos: não são conceitos
A equipa inicial (onze, ou nove no futebol 9) e o resultado estão em `site/conceitos/fixos.js`, com um layout único e genérico. **A atualização semanal não lhes mexe, e os usos com `conceito` igual a `onze`, `resultado`, `agenda`, `resultados`, `novos` ou `novosres` ignoram-se** (os quatro últimos são os do fim de semana, em `site/conceitos/semana.js`): não se marcam como usados nem têm substituto.
- O resultado é sempre sóbrio e igual na vitória, no empate e na derrota, na imagem e na legenda. Sem frases, piadas ou cores que mudem com o marcador.
- A equipa inicial existe para todos os escalões de futebol; nos que têm menores, a app lembra que é preciso autorização. O resultado mostra quem marcou os golos do Fayal, em todos os escalões, nunca os do adversário. O plantel está na base de dados (`cartazes.config`), nunca neste repositório, que é público. Não há cartaz de convocatória.

## Regras gráficas e de texto
- Verde e branco dominam. Sem verde-lima. Rosa nunca como cor principal. Dourado e vermelho só em apontamentos.
- Símbolo oficial sempre visível. Escalão, prova, data, hora, campo e as duas equipas também.
- Duas versões de cor (`p.v % 2`). Funciona com fotografia, com recorte sem fundo e sem foto, em 4:5 e 9:16. No 9:16 nada de importante fora de `p.topo` a `p.base`.
- Português de Portugal, a tratar por tu. Sem piadas sobre o adversário, sem marcas nem personagens conhecidas, sem brincar com regras de segurança, e próprio para escalões de crianças.
- `{dia}` dá «sábado» ou «quarta-feira»: a frase tem de servir nos dois géneros.
- Cada conceito parte de um objeto ou formato reconhecível à primeira vista. Evitar repetir a piada do sofá e ideias de telemóvel, que já abundam.

## Faixa dos patrocinadores
Cada cartaz pode ter até 5 logótipos numa faixa branca, desenhada pelo motor; quem faz o cartaz escolhe quais vão. Com faixa, o conceito tem menos altura: no 4:5, `p.H` e `p.base` encolhem; no 9:16, `p.base` sobe e `p.aperto` fica `true`. Usar sempre `p.topo`, `p.base` e `p.H`, nunca alturas fixas (com 1 ou 2 patrocinadores a faixa do 4:5 é mais alta, 168 em vez de 126, e `p.H` desce para 1182), e rever **também com 1**, **com e sem** `"patrocinadores": 5` nos dados da ferramenta, nos dois formatos.

## Quando um conceito conta como usado
Descarregar ou enviar um cartaz de jogo marca o conceito como usado, a partir de 25 de dezembro de 2026. Os usos anteriores foram testes e não contam (`CONTA_DESDE` em `site/app.js` e na função `cartazes`).

## Todas as semanas
1. Ler `cartazes.usos` (só `tipo = 'jogo'` e desde 2026-12-25), `apagados` (com motivo), `gostos`, `aprovados` e `config.orientacoes`.
2. Criar um substituto para cada conceito usado que ainda não o tenha (exceto os de `linha: 'foto'`). Um conceito do Pico substitui-se por outro do Pico. No mínimo 3 conceitos novos por semana e no máximo 6: cerca de dois terços na linha do que agrada e um terço arriscado.
3. Não criar mais se já houver 6 por aprovar.
4. Manter pelo menos 12 conceitos ativos que sirvam a qualquer escalão, sem contar com os do Pico.
5. Rever com `ferramentas/ver-conceitos.py` (post e story, `0f,1r,0n,1f`, nomes longos, com e sem patrocinadores) e só depois publicar.
