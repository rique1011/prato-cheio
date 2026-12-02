# N3 — Coleta, cancelamento e consolidação

Responsável: Henrique Cordeiro de Oliveira (@rique1011). [PR #19](https://github.com/rique1011/prato-cheio/pull/19).

Nove regressões adicionadas em tests/n3-henrique.test.js: sete casos de IDs inválidos em coleta/cancelamento e dois de normalização do nome no aceite seguido de coleta/cancelamento. Os testes verificam mensagens de domínio e registros persistidos. O fallback 'ONG' no aceite sem nome continua protegido pelos testes anteriores.

[Primeiro CI](https://github.com/rique1011/prato-cheio/actions/runs/46895430268): 64 aprovados e cinco falhas causadas por mensagens do driver PostgreSQL para IDs inválidos. A correção em src/doacoes.js verifica INTEGER positivo antes da consulta e mantém HTTP 400, sem alterar as regras de negócio. [CI da correção](https://github.com/rique1011/prato-cheio/actions/runs/46897969317): 69/69. [CI combinado](https://github.com/rique1011/prato-cheio/actions/runs/46908749157): 82/82, sete arquivos, PostgreSQL 17, instalação, migração e smoke check aprovados.

Documentação consolidada em validacao.md, demo.md, projeto.md, README, diagramas, retrospectiva e integração N3. Execução pelo CI, não local (restrição de DNS). A revisão independente e o merge definitivo precisam ser confirmados.
