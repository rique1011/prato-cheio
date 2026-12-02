import { validarBancoTeste } from './src/config-teste.js';

// Os testes usam exclusivamente um banco PostgreSQL descartável.
try {
  process.loadEnvFile('.env');
} catch (erro) {
  if (erro.code !== 'ENOENT') throw erro;
}

const urlTeste = validarBancoTeste(process.env.DATABASE_URL, process.env.DATABASE_URL_TESTE);

export default {
  test: {
    env: { DATABASE_URL: urlTeste },
    // Compartilham um banco: arquivos paralelos poderiam apagar dados uns dos outros.
    fileParallelism: false
  }
};
