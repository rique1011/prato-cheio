# N3 — Infraestrutura PostgreSQL e CI

**Responsável:** Nicholas Scoz dos Santos (GitHub: `nicholasscoz`)  
**Branch:** `n3/nicholas-ci-postgresql` → `entrega-n3`  
**Base examinada:** [`b2ba171`](https://github.com/rique1011/prato-cheio/commit/b2ba1713bef518f277014edff067dfaac0a0ab10).

## Diagnóstico e mudanças

- A base já tinha CI em `main`, `atividade-3` e `entrega-n3`, inclusive PRs destinados a essas branches (contribuição anterior no PR #18). Acrescentados pushes em `n3/**`; mantidos instalação, PostgreSQL 17, migração, suíte e smoke check do servidor.
- Restaurado `.env.example` (removido na integração do PR #17), com valores de exemplo, sem credenciais reais.
- A comparação textual das duas URLs não garantia bancos distintos: credenciais, formato e aliases podem variar. Agora a configuração exige as duas URLs PostgreSQL, nomes explícitos e diferentes, e banco de teste terminado em `_teste`. Apenas o parâmetro opcional `sslmode` é aceito, evitando substituições de destino por query string. A limpeza também confere `current_database()` na mesma conexão que executa TRUNCATE.
- Adicionados testes de regressão de configuração, sem conexão com banco real nesses casos. O conjunto existente continua usando PostgreSQL descartável. Não alteradas a interface e as regras de doação.
- `package.json` e scripts existentes foram revisados e preservados.

## Reprodução local (Node 22.13+ e PostgreSQL)

1. Crie dois bancos vazios dedicados, `pratocheio` e `pratocheio_teste`, e configure um usuário com acesso. Nunca use banco com dados relevantes para os testes.
2. Copie `.env.example` para `.env` (PowerShell: `Copy-Item .env.example .env`); configure credenciais locais.
3. Confirme que os nomes dos bancos são diferentes e que o banco de testes é descartável; não execute a suíte se houver dúvida.
4. Execute `npm ci`, `npm run db:migrar`, `npm test`, `npm start`.
5. Em outro terminal, abra `http://localhost:3000` e consulte `http://localhost:3000/api/saude` (esperado HTTP 200, `{"ok":true}`). Verifique a presença dos comandos de coleta/cancelamento no HTML e `GET /api/doacoes/reservadas`.
6. Confira `git status --short`, `git diff`, `git log -1`. Não adicione `.env` nem senhas ao Git.

## Evidências

- Base integrada: [CI #46896852259](https://github.com/rique1011/prato-cheio/actions/runs/46896852259), 60/60 testes aprovados com PostgreSQL 17, migração e smoke check.
- O ambiente de terminal do assistente não conseguiu resolver o domínio github.com; não houve clone, execução local ou `git diff` local. A comparação de commits é conferida pelo GitHub. A validação da alteração ocorre em GitHub Actions com banco temporário; resultado da execução nova a registrar após conclusão.

## Limitações e decisões

A checagem de nomes é intencionalmente conservadora e não prova que um banco nomeado `_teste` esteja vazio ou seja seguro: a equipe deve garantir que seja descartável. Não substitui isolamento por credenciais/instância, permissões de produção, backups ou testes de carga. Não foram publicados segredos; a senha da instância temporária de CI já era um valor exclusivo do serviço descartável. O smoke check verifica HTTP e conteúdo HTML, não a interação visual completa no navegador.

A integração final em `main` fica sob responsabilidade de Henrique Cordeiro de Oliveira após revisão e CI verde. A IA auxiliou na revisão, implementação e criação de testes; os resultados devem ser conferidos pelos logs reais.
