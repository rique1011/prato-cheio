# N3 — Integração de software e evidências

02/12/2026. Engenharia de Software. Equipe: Henrique Cordeiro de Oliveira, Kauã Henrique Lucindo, GUILHERME PIETRO RUIZ COSTA e Nicholas Scoz dos Santos.

## Pesquisa e aplicação

| Conceito | Aplicação no Prato Cheio |
|---|---|
| CI | Integração frequente com instalação, migração PostgreSQL, testes e smoke check automáticos; não substitui revisão humana. |
| Pull Request | Proposta de integração com diff, discussão, revisão e checks. As branches individuais miram entrega-n3. |
| Merge | Combina históricos; merge normal preserva commits individuais. |
| Conflito | Mudanças incompatíveis exigem análise do diff, resolução em conjunto, testes e registro; nunca apagar trabalho alheio ou fazer force push. |
| Teste de integração | HTTP real, Express e PostgreSQL sem mocks do banco; verifica estados, persistência, concorrência e erros. |

Referências técnicas: [GitHub Actions — integração contínua](https://docs.github.com/en/actions/get-started/continuous-integration), [GitHub — Pull Requests](https://docs.github.com/en/pull-requests), [Pro Git — Basic Branching and Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging.html), [PostgreSQL 17 — Transaction Isolation](https://www.postgresql.org/docs/17/transaction-iso.html). O UPDATE condicional permite reavaliar o WHERE após uma atualização concorrente, preservando exclusividade do aceite.

## Contribuições

| Integrante | PR | Commit individual | Situação |
|---|---|---|---|
| GUILHERME PIETRO RUIZ COSTA | [#17](https://github.com/rique1011/prato-cheio/pull/17) | a81f1b1 | Integrado e revisado por Henrique |
| Kauã Henrique Lucindo | [#18](https://github.com/rique1011/prato-cheio/pull/18) | 4b97a79 | Integrado e revisado por Henrique |
| Nicholas Scoz dos Santos | [#20](https://github.com/rique1011/prato-cheio/pull/20) | 3ccd2b5 | Integrado e revisado por Henrique |
| Henrique Cordeiro de Oliveira | [#19](https://github.com/rique1011/prato-cheio/pull/19) | 85b7def e 4515635 | Código validado; revisão independente e merge a confirmar |

Contas: GUIPRC, lucind0, nicholasscoz e rique1011. Nomes de perfil podem diferir dos acadêmicos. Merge de sincronização c5bb198 preservou os dois pais. A comparação de arquivos foi realizada no GitHub, não em terminal local (DNS indisponível).

## Evidências

| Versão | Resultado |
|---|---|
| [Base N3](https://github.com/rique1011/prato-cheio/actions/runs/45462669229) | 58 aprovados |
| [Merge #18](https://github.com/rique1011/prato-cheio/actions/runs/46890512699) | 60 aprovados |
| [Merge #17](https://github.com/rique1011/prato-cheio/actions/runs/46896852259) | 60 aprovados |
| [Merge #20](https://github.com/rique1011/prato-cheio/actions/runs/46907484685) | 73 aprovados |
| [Regressão inicial Henrique](https://github.com/rique1011/prato-cheio/actions/runs/46895430268) | 64 aprovados, 5 falhas |
| [Correção Henrique](https://github.com/rique1011/prato-cheio/actions/runs/46897969317) | 69 aprovados |
| [CI combinado c5bb198](https://github.com/rique1011/prato-cheio/actions/runs/46908749157) | 82/82, 7 arquivos; instalação, migração, servidor e HTML aprovados |

O smoke check não substitui a execução no navegador. Consulte [validação BDD](validacao.md), [roteiro de 3 minutos](demo.md), [retrospectiva](retrospectivas/3.md), [ADRs](adr) e [projeto](projeto.md). ADR 0001: PostgreSQL; ADR 0002: expiração sob demanda; ADR 0003: expansão futura, não implementada. Revisão AKMS escrita; envio não confirmado.

## Integração definitiva
1. Revisão independente e CI verde do PR #19; merge normal em entrega-n3.
2. Conferir CI de entrega-n3; abrir PR para main (não usar o PR #4 histórico de entrega-2).
3. Henrique revisa diff e conflitos, integra por merge normal e verifica CI da main e ancestralidade dos commits.
4. Ensaiar demo e entregar link no Teams. Não declarar integração ou envio antes de realizados.

IA auxiliou na análise, testes, correções e documentação. Não foram atribuídas aprovações inexistentes.
