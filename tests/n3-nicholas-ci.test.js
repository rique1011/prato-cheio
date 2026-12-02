import { describe, expect, it } from 'vitest';
import { bancoDescartavel, validarBancoTeste } from '../src/config-teste.js';

const dev = 'postgres://dev:exemplo@localhost:5432/pratocheio';
const teste = 'postgres://teste:exemplo@127.0.0.1:5432/pratocheio_teste';

describe('N3 — Nicholas: proteção do banco de testes', () => {
  it('aceita bancos explicitamente separados e descartáveis', () => {
    expect(validarBancoTeste(dev, teste)).toBe(teste);
    expect(validarBancoTeste(dev, teste + '?sslmode=require')).toBe(teste + '?sslmode=require');
  });

  it.each([
    [undefined, teste],
    [dev, undefined],
    [dev, dev],
    [dev, 'postgresql://outro:exemplo@127.0.0.1/pratocheio'],
    [dev, 'postgres://dev:exemplo@localhost:5432/%70ratocheio'],
    [dev, 'postgres://dev:exemplo@localhost:5432/postgres'],
    [dev, 'postgres://dev:exemplo@localhost:5432/'],
    [dev, 'mysql://dev:exemplo@localhost/pratocheio_teste'],
    [dev, 'postgres://dev:exemplo@localhost/pratocheio_teste?database=pratocheio'],
    [dev, 'postgres://dev:exemplo@localhost/pratocheio_teste?host=outro'],
    ['postgres://dev:exemplo@localhost/pratocheio_teste', teste]
  ])('recusa configuração insegura antes de abrir conexão', (desenvolvimento, testeInseguro) => {
    expect(() => validarBancoTeste(desenvolvimento, testeInseguro)).toThrow();
  });

  it('verifica o nome real do banco para autorizar a limpeza', () => {
    expect(bancoDescartavel('pratocheio_teste')).toBe(true);
    expect(bancoDescartavel('pratocheio')).toBe(false);
    expect(bancoDescartavel('postgres')).toBe(false);
    expect(bancoDescartavel(undefined)).toBe(false);
  });
});
