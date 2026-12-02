import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { criarApp } from '../src/app.js';
import { migrar, limparBanco, encerrar, query } from '../src/db.js';

const app = criarApp();
const nome = 'ONG Esperança';

beforeEach(async () => {
  await migrar();
  await limparBanco();
});
afterAll(async () => { await encerrar(); });

async function reservar(ong = nome) {
  const criada = await request(app).post('/api/doacoes')
    .send({ tipo: 'Arroz', quantidade: '5 kg', validade: '2099-12-31' });
  expect(criada.status).toBe(201);
  const aceita = await request(app)
    .post('/api/doacoes/' + criada.body.id + '/aceitar').send({ ong });
  expect(aceita.status).toBe(200);
  return aceita.body;
}

async function registro(id) {
  const { rows } = await query('SELECT * FROM doacoes WHERE id = $1', [id]);
  return rows[0];
}
const acao = (id, rota, ong = nome) =>
  request(app).post('/api/doacoes/' + id + '/' + rota).send({ ong });

describe('N3 — Henrique: identificadores e consistência do nome da ONG', () => {
  // A suíte anterior já cobre ID inexistente, cancelamento não numérico,
  // nome vazio e espaços somente na coleta/cancelamento.
  // Aqui verificamos o contrato da mensagem e o registro INTEIRO após a recusa.
  it.each([
    ['coletar', 'abc', 'Doação não encontrada.'],
    ['coletar', '1.5', 'Doação não encontrada.'],
    ['coletar', '2147483648', 'Doação não encontrada.'],
    ['coletar', '0', 'Doação não encontrada.'],
    ['cancelar', '1.5', 'Reserva não encontrada, expirada ou não pertence à ONG informada.'],
    ['cancelar', '2147483648', 'Reserva não encontrada, expirada ou não pertence à ONG informada.'],
    ['cancelar', '-1', 'Reserva não encontrada, expirada ou não pertence à ONG informada.']
  ])('recusa %s com ID %s sem expor mensagem do driver nem alterar a reserva', async (rota, id, mensagem) => {
    const reserva = await reservar();
    const antes = await registro(reserva.id);
    const resposta = await acao(id, rota);
    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({ erro: mensagem });
    expect(await registro(reserva.id)).toEqual(antes);
  });

  it.each([
    ['coletar', 'coletada'],
    ['cancelar', 'disponivel']
  ])('normaliza o nome no aceite e permite %s pelo nome sem espaços', async (rota, status) => {
    const reserva = await reservar('  ' + nome + '  ');
    expect(reserva.ong).toBe(nome);
    expect((await registro(reserva.id)).ong).toBe(nome);
    const resposta = await acao(reserva.id, rota);
    expect(resposta.status).toBe(200);
    const depois = await registro(reserva.id);
    expect(depois.status).toBe(status);
    if (rota === 'coletar') {
      expect(depois.ong).toBe(nome);
      expect(depois.coletada_em).toBeTruthy();
    } else {
      expect(depois.ong).toBeNull();
      expect(depois.aceita_em).toBeNull();
      expect(depois.coletada_em).toBeNull();
    }
  });
});
