import { clientes, clienteDetalhe, ultimosAtendimentos } from '../mock/clientes.js';
import { createMockRepository } from '../persistence/mockStorage.js';

const detalheComId = { ...clienteDetalhe, id: 'cliente-detalhe-1' };

const clientesRepository = createMockRepository('clientes', clientes);
const detalhesRepository = createMockRepository('clientes-detalhe', [detalheComId], { idPrefix: 'cliente-detalhe' });
const atendimentosRepository = createMockRepository('clientes-atendimentos', ultimosAtendimentos);

export const clientesService = {
  listar: () => clientesRepository.listar(),
  buscarPorId: id => clientesRepository.buscarPorId(id),
  criar: data => clientesRepository.criar(data),
  atualizar: (id, changes) => clientesRepository.atualizar(id, changes),
  excluir: id => clientesRepository.excluir(id),
  listarDetalhes: () => detalhesRepository.listar(),
  buscarDetalhePorId: id => detalhesRepository.buscarPorId(id),
  criarDetalhe: data => detalhesRepository.criar(data),
  atualizarDetalhe: (id, changes) => detalhesRepository.atualizar(id, changes),
  excluirDetalhe: id => detalhesRepository.excluir(id),
  listarAtendimentos: () => atendimentosRepository.listar(),
  buscarAtendimentoPorId: id => atendimentosRepository.buscarPorId(id),
  criarAtendimento: data => atendimentosRepository.criar(data),
  atualizarAtendimento: (id, changes) => atendimentosRepository.atualizar(id, changes),
  excluirAtendimento: id => atendimentosRepository.excluir(id),
};
