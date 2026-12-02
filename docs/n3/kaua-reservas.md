# N3 — Testes de concorrência e expiração de reservas

## Responsabilidade

Esta contribuição acrescenta testes de regressão para validar a concorrência entre operações de reserva e a liberação de reservas expiradas, preservando a integridade dos estados das doações.

## Arquivo de testes

Arquivo criado: `tests/n3-reservas.test.js`.

### 1. Concorrência entre coleta e cancelamento

O teste cria uma doação, realiza o aceite por uma ONG e dispara simultaneamente as operações de coleta e cancelamento da mesma reserva.

Resultado esperado:
- Apenas uma operação deve ser concluída com sucesso.
- A outra operação deve ser rejeitada.
- Se a coleta vencer, a doação permanece como `coletada`, com a ONG registrada e a data de coleta preenchida.
- Se o cancelamento vencer, a doação retorna para `disponivel`, com `ong` e `aceita_em` limpos.

Resultado obtido: aprovado. Uma operação retornou HTTP 200 e a outra HTTP 400, com estado final compatível com a operação vencedora.

### 2. Coexistência de reserva ativa, reserva expirada e alimento vencido

O teste cria três doações e realiza o aceite por uma ONG. Em seguida, ajusta os horários diretamente no PostgreSQL de teste, usando SQL parametrizado:

- Reserva ativa: aceite há uma hora.
- Reserva expirada: aceite há três horas, com alimento ainda válido.
- Alimento vencido: aceite há três horas, com validade anterior à data atual.

Resultado esperado:
- A reserva ativa continua reservada.
- A reserva expirada, cujo alimento ainda é válido, retorna para a lista de disponíveis.
- O alimento vencido não retorna à lista de disponíveis.
- A listagem de reservas ativas contém somente a reserva ativa.

Resultado obtido: aprovado. As listas e os estados persistidos corresponderam aos resultados esperados.

## Estratégia de teste

- Os testes utilizam a API da aplicação e consultam o banco para verificar os estados persistidos.
- Os horários são simulados por comandos SQL no banco de teste, sem aguardar duas horas.
- As consultas com parâmetros utilizam placeholders SQL.
- O ambiente de teste utiliza PostgreSQL 17 em banco separado do banco de desenvolvimento.

## Resultados da execução

Comando dos testes novos:

`npm test -- tests/n3-reservas.test.js`

Resultado: 1 arquivo aprovado e 2 testes aprovados.

Comando da suíte completa:

`npm test`

Resultado registrado em 01/12/2026:
- Arquivos de teste: 5 aprovados.
- Testes: 60 aprovados.
- Falhas: nenhuma.

## Alterações na implementação

Não foi necessária alteração no código de produção. Os testes executados não reproduziram falhas nas condições atuais de coleta, cancelamento ou expiração.

## Limitações

- O teste de concorrência verifica a disputa entre requisições simultâneas no ambiente de teste; não substitui testes de carga ou de concorrência em múltiplas instâncias da aplicação.
- A expiração é acionada sob demanda pelas operações de listagem e aceite, conforme a decisão documentada no ADR 0002.
- Os horários simulados representam cenários controlados e não dependem de espera real.
