import { apiRequest } from './api.js';
import { clienteDetalhe, ultimosAtendimentos } from '../mock/clientes.js';
import { createMockRepository } from '../persistence/mockStorage.js';

const detalhes = createMockRepository('clientes-detalhe', [{ ...clienteDetalhe, id: 'cliente-detalhe-1' }], { idPrefix: 'cliente-detalhe' });
const atendimentos = createMockRepository('clientes-atendimentos', ultimosAtendimentos);

export const clientesService = {
  listar: () => apiRequest('/clients'),
  buscarPorId: (id) => apiRequest(`/clients/${encodeURIComponent(id)}`),
  criar: (data) => apiRequest('/clients', { method: 'POST', body: data }),
  atualizar: (id, changes) => apiRequest(`/clients/${encodeURIComponent(id)}`, { method: 'PUT', body: changes }),
  excluir: (id) => apiRequest(`/clients/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listarDetalhes: () => detalhes.listar(),
  buscarDetalhePorId: (id) => detalhes.buscarPorId(id),
  criarDetalhe: (data) => detalhes.criar(data),
  atualizarDetalhe: (id, changes) => detalhes.atualizar(id, changes),
  excluirDetalhe: (id) => detalhes.excluir(id),
  listarAtendimentos: () => atendimentos.listar(),
  buscarAtendimentoPorId: (id) => atendimentos.buscarPorId(id),
  criarAtendimento: (data) => atendimentos.criar(data),
  atualizarAtendimento: (id, changes) => atendimentos.atualizar(id, changes),
  excluirAtendimento: (id) => atendimentos.excluir(id),
};
