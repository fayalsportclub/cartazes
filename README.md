# Cartazes do Fayal Sport Club

App que cria os cartazes de jogo e de aniversário do clube: https://fayalsportclub.github.io/cartazes/

- `site/`: a app. Cada conceito de cartaz é um ficheiro em `site/conceitos/`; o que partilham está em `site/motor.js`.
- `supabase/`: área `cartazes` da base de dados e funções `cartazes` (contas e permissões) e `cartazes-api` (ligação à FSC Digital), no projeto `fayal-sport-club`.
- `docs/conceitos.md`: regras dos conceitos e atualização semanal; `ferramentas/ver-conceitos.py` desenha-os para revisão.
- `docs/api-fsc-digital.md`: especificação da ligação à FSC Digital.
- `.github/workflows/publicar.yml`: publica a app a cada alteração.

Este repositório não tem palavras-passe, fotos nem dados pessoais. As fotos nunca saem do aparelho de quem cria o cartaz.
