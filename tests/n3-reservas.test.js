
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { criarApp } from '../src/app.js';
import { migrar, limparBanco, encerrar, query } from '../src/db.js';

let servidor;
let origem;

beforeAll(async () => {
  await migrar();
  servidor = criarApp().listen(0, '127.0.0.1');

  await new Promise((resolve, reject) => {
    servidor.once('listening', resolve);
    servidor.once('error', reject);
  });

  origem = `http://127.0.0.1:${servidor.address().port}`;
});

beforeEach(async () => {
  await limparBanco();
});

afterAll(async () => {
  if (servidor) {
    await new Promise(resolve => servidor.close(resolve));
  }
  await encerrar();
});

async function api(path, dados) {
  const resposta = await fetch(origem + '/api' + path, dados === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });

  return {
    status: resposta.status,
    body: await resposta.json()
  };
}

async function publicar(tipo) {
  const resposta = await api('/doacoes', {
    tipo,
    quantidade: '10 kg',
    validade: '2099-12-31'
  });

  expect(resposta.status).toBe(201);
  return resposta.body.id;
}

async function estado(id) {
  const { rows } = await query(
    'SELECT * FROM doacoes WHERE id = $1',
    [id]
  );

  return rows[0];
}

describe('N3 — regressões de reservas: concorrência e expiração', () => {
  it('coleta e cancelamento simultâneos permitem somente uma operação', async () => {
    const id = await publicar('Arroz');

    const aceite = await api(`/doacoes/${id}/aceitar`, {
      ong: 'ONG Esperança'
    });

    expect(aceite.status).toBe(200);

    const resultados = await Promise.all([
      api(`/doacoes/${id}/coletar`, { ong: 'ONG Esperança' }),
      api(`/doacoes/${id}/cancelar`, { ong: 'ONG Esperança' })
    ]);

    expect(resultados.map(r => r.status).sort((a, b) => a - b))
      .toEqual([200, 400]);

    const vencedora = resultados.find(r => r.status === 200);
    const registro = await estado(id);

    if (vencedora.body.status === 'coletada') {
      expect(registro.status).toBe('coletada');
      expect(registro.ong).toBe('ONG Esperança');
      expect(registro.coletada_em).toBeTruthy();
    } else {
      expect(vencedora.body.status).toBe('disponivel');
      expect(registro.status).toBe('disponivel');
      expect(registro.ong).toBeNull();
      expect(registro.aceita_em).toBeNull();
    }
  });

  it('libera somente a reserva expirada cujo alimento continua válido', async () => {
    const ativa = await publicar('Arroz');
    const expirada = await publicar('Feijão');
    const alimentoVencido = await publicar('Leite');

    for (const id of [ativa, expirada, alimentoVencido]) {
      const resposta = await api(`/doacoes/${id}/aceitar`, {
        ong: 'ONG Esperança'
      });

      expect(resposta.status).toBe(200);
    }

    // Simula horários no PostgreSQL de teste, sem aguardar duas horas.
    await query(
      `UPDATE doacoes
       SET aceita_em = NOW() - INTERVAL '1 hour'
       WHERE id = $1`,
      [ativa]
    );

    await query(
      `UPDATE doacoes
       SET aceita_em = NOW() - INTERVAL '3 hours'
       WHERE id = $1`,
      [expirada]
    );

    await query(
      `UPDATE doacoes
       SET aceita_em = NOW() - INTERVAL '3 hours',
           validade = CURRENT_DATE - 1
       WHERE id = $1`,
      [alimentoVencido]
    );

    const disponiveis = await api('/doacoes');
    const reservadas = await api('/doacoes/reservadas');

    expect(disponiveis.status).toBe(200);
    expect(reservadas.status).toBe(200);

    expect(disponiveis.body.map(d => d.id)).toContain(expirada);
    expect(disponiveis.body.map(d => d.id)).not.toContain(ativa);
    expect(disponiveis.body.map(d => d.id)).not.toContain(alimentoVencido);

    expect(reservadas.body.map(d => d.id)).toContain(ativa);
    expect(reservadas.body.map(d => d.id)).not.toContain(expirada);
    expect(reservadas.body.map(d => d.id)).not.toContain(alimentoVencido);

    expect(await estado(ativa)).toMatchObject({
      status: 'aceita',
      ong: 'ONG Esperança'
    });

    expect(await estado(expirada)).toMatchObject({
      status: 'disponivel',
      ong: null,
      aceita_em: null
    });

    expect(await estado(alimentoVencido)).toMatchObject({
      status: 'aceita',
      ong: 'ONG Esperança'
    });
  });
});
