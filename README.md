# Prato Cheio — Engenharia de Software

Aplicação acadêmica que conecta doadores de alimentos a ONGs. Permite publicar doações, consultar alimentos disponíveis, reservar com aceite exclusivo, confirmar coleta, cancelar reservas e liberar reservas expiradas sob demanda.

## Equipe

- Henrique Cordeiro de Oliveira
- Kauã Henrique Lucindo
- GUILHERME PIETRO RUIZ COSTA
- Nicholas Scoz dos Santos

## Entrega N3 — 02/12/2026

- [Validação dos critérios de aceite da Unidade 1 e resultados de integração](docs/validacao.md)
- [Roteiro de apresentação de 3 minutos](docs/demo.md)
- [Pesquisa de integração, contribuições e evidências](docs/integracao-n3.md)
- [Retrospectiva N3](docs/retrospectivas/3.md)
- [Projeto e histórico N2/N3](docs/projeto.md)
- [Diagrama de estados atualizado](docs/diagramas/02-estados-final.md)
- [GitHub Actions: 82 testes aprovados na versão combinada documentada](https://github.com/rique1011/prato-cheio/actions/runs/46912703205)

A integração segue branches individuais → entrega-n3 → main por Pull Requests com merge normal. O resultado do CI da main deve ser conferido após a integração definitiva em [Actions](https://github.com/rique1011/prato-cheio/actions).

## Como executar

Requisitos: **Node.js 22.13+ e PostgreSQL** (17 no CI).

Crie dois bancos separados e exclusivos para este projeto. Exemplo no psql, como administrador (substitua a senha de exemplo):

```sql
CREATE ROLE pratocheio WITH LOGIN PASSWORD 'sua_senha';
CREATE DATABASE pratocheio OWNER pratocheio;
CREATE DATABASE pratocheio_teste OWNER pratocheio;
```

Copie o arquivo `.env.example` para `.env` e configure as URLs (PowerShell: `Copy-Item .env.example .env`). Não publique credenciais. O nome do banco de testes deve terminar em `_teste` e ser diferente do banco de desenvolvimento. **Os testes apagam registros do banco de testes. Não use um banco que contenha dados importantes.**

```bash
npm ci
npm run db:migrar
npm test
npm start
```

Abra http://localhost:3000 e http://localhost:3000/api/saude. Use validade futura e nomes fictícios para demonstrar cadastro, aceite, coleta e cancelamento.

## Integração contínua

O [workflow](.github/workflows/ci.yml) executa em pushes para main, atividade-3, entrega-n3 e n3/**, e em PRs para as três primeiras branches. Utiliza PostgreSQL 17 descartável, npm ci, migração, testes e smoke check HTTP. A execução automatizada não substitui o ensaio visual no navegador. Veja a [documentação de infraestrutura](docs/n3/nicholas-ci.md).

## Limitações

Não há autenticação real de ONGs: o nome identifica a reserva, sem comprovar identidade, e o aceite sem nome mantém o fallback 'ONG'. A validade é uma data sem hora; a expiração após duas horas é verificada sob demanda. Não foram demonstradas métricas do piloto, carga ou expansão com Redis. A confirmação visual deve ser conferida no ensaio.

## Definition of Done (DoD)

Uma história só está **pronta** quando todos os itens abaixo forem atendidos:

- [ ] História priorizada, objetivo e critérios de aceite descritos no PR.
- [ ] Código implementado sem quebrar cadastro, listagem, aceite, coleta e expiração de reservas.
- [ ] Testes automatizados cobrindo sucesso, falhas e regras de negócio; `npm test` aprovado.
- [ ] Workflow de CI do PR aprovado (**verde**) com PostgreSQL.
- [ ] Pull Request revisado por **outro integrante da equipe**; comentários de revisão resolvidos antes do merge.
- [ ] Migração/configuração do banco reproduzível, mantendo banco de testes separado e sem credenciais no Git.
- [ ] README e documentação técnica atualizados, incluindo limitações conhecidas.
- [ ] Caso IA tenha auxiliado na geração do código, o PR registra **o que foi aproveitado, o que foi alterado e por quê**.
- [ ] Funcionalidade demonstrável, com evidência dos critérios de aceite.
- [ ] PR integrado à branch da atividade após aprovação e CI verde.

Histórico: [Atividade 3](docs/atividade-3.md), [ADR PostgreSQL](docs/adr/0001-migracao-para-postgresql.md), [ADRs](docs/adr), [Retrospectiva N2](docs/retrospectivas/2.md).
