// A suíte contém TRUNCATE. Falhar fechado: uma URL diferente não garante outro banco.
function nomeBanco(valor, variavel) {
  if (!valor) throw new Error(variavel + ' não definida. Copie .env.example para .env.');
  let url;
  let banco;
  try {
    url = new URL(valor);
    banco = decodeURIComponent(url.pathname.slice(1));
  } catch {
    throw new Error(variavel + ' inválida.');
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) ||
      !url.hostname || !/^[A-Za-z0-9_]+$/.test(banco) || url.hash ||
      [...url.searchParams.keys()].some(chave => chave !== 'sslmode')) {
    throw new Error(variavel + ' deve indicar explicitamente um banco PostgreSQL (apenas sslmode opcional).');
  }
  return banco;
}

export function bancoDescartavel(nome) {
  return typeof nome === 'string' && /^[A-Za-z0-9_]+_teste$/.test(nome);
}

export function validarBancoTeste(urlDesenvolvimento, urlTeste) {
  const desenvolvimento = nomeBanco(urlDesenvolvimento, 'DATABASE_URL');
  const teste = nomeBanco(urlTeste, 'DATABASE_URL_TESTE');
  // Conservador: inclusive nomes iguais em hosts/credenciais diferentes são recusados.
  if (teste === desenvolvimento) {
    throw new Error('DATABASE_URL_TESTE precisa apontar para um banco diferente do de desenvolvimento.');
  }
  if (!bancoDescartavel(teste)) {
    throw new Error('DATABASE_URL_TESTE deve apontar para um banco descartável com nome terminado em _teste.');
  }
  return urlTeste;
}
