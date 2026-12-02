import { metasFinanceiras } from '../mock/metasFinanceiras.js';
import { createMockRepository } from '../persistence/mockStorage.js';

const metas = createMockRepository('metas-financeiras', metasFinanceiras, { idPrefix: 'meta-financeira' });

function validarCompetencia(competencia) {
  if (typeof competencia !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(competencia) || Number(competencia.slice(0, 4)) < 1) {
    throw new Error('Informe uma competência válida no formato AAAA-MM.');
  }
}

function validarValorMeta(valorMeta) {
  if (typeof valorMeta !== 'number' || !Number.isFinite(valorMeta) || valorMeta <= 0) {
    throw new Error('O valor da meta deve ser um número válido maior que zero.');
  }
}

function validarUnicidade(registros) {
  const competencias = new Set();
  for (const meta of registros) {
    if (competencias.has(meta.competencia)) {
      throw new Error(`Há mais de uma meta cadastrada para a competência ${meta.competencia}.`);
    }
    competencias.add(meta.competencia);
  }
}

async function listarMetas() {
  const registros = await metas.listar();
  validarUnicidade(registros);
  return registros;
}

async function buscarMetaPorCompetencia(competencia) {
  validarCompetencia(competencia);
  const registros = await listarMetas();
  return registros.find((meta) => meta.competencia === competencia) ?? null;
}

export const metasFinanceirasService = {
  listar: listarMetas,
  buscarPorCompetencia: buscarMetaPorCompetencia,

  async criar(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
      throw new TypeError('Os dados da meta devem ser um objeto.');
    }
    validarCompetencia(dados.competencia);
    validarValorMeta(dados.valorMeta);

    const existente = await buscarMetaPorCompetencia(dados.competencia);
    if (existente) throw new Error(`Já existe uma meta para a competência ${dados.competencia}.`);

    // A competência no ID também impede duplicidade em chamadas concorrentes.
    const id = `meta-financeira-${dados.competencia}`;
    try {
      return await metas.criar({ id, competencia: dados.competencia, valorMeta: dados.valorMeta });
    } catch (error) {
      if (error.message?.includes(`ID "${id}"`)) {
        throw new Error(`Já existe uma meta para a competência ${dados.competencia}.`);
      }
      throw error;
    }
  },

  async atualizar(id, alteracoes) {
    if (!alteracoes || typeof alteracoes !== 'object' || Array.isArray(alteracoes)) {
      throw new TypeError('As alterações da meta devem ser um objeto.');
    }
    const existente = await metas.buscarPorId(id);
    if (!existente) throw new Error(`Meta com ID "${id}" não encontrada.`);
    if (Object.hasOwn(alteracoes, 'competencia') && alteracoes.competencia !== existente.competencia) {
      throw new Error('A competência identifica a meta e não pode ser alterada.');
    }
    if (!Object.hasOwn(alteracoes, 'valorMeta')) {
      throw new Error('Informe o novo valor da meta.');
    }
    validarCompetencia(existente.competencia);
    validarValorMeta(alteracoes.valorMeta);

    return metas.atualizar(id, { valorMeta: alteracoes.valorMeta });
  },
};
