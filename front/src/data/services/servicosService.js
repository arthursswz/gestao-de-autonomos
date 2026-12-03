import { servicos, servicosLandingPage, servicosPopulares } from '../mock/servicos.js';
import { createMockRepository } from '../persistence/mockStorage.js';
import { apiRequest } from './api.js';

const catalogo = createMockRepository('servicos', servicos);
const landingPage = createMockRepository('servicos-landing-page', servicosLandingPage, { idPrefix: 'servico-vitrine' });
const populares = createMockRepository('servicos-populares', servicosPopulares, { idPrefix: 'servico-popular' });

function crud(repository) {
  return {
    listar: () => repository.listar(),
    buscarPorId: id => repository.buscarPorId(id),
    criar: data => repository.criar(data),
    atualizar: (id, changes) => repository.atualizar(id, changes),
    excluir: id => repository.excluir(id),
  };
}

export const servicosService = {
  listar: () => apiRequest('/services'),
  buscarPorId: async (id) => (await apiRequest('/services')).find((item) => String(item.id) === String(id)) ?? null,
  criar: (data) => catalogo.criar(data),
  atualizar: (id, changes) => catalogo.atualizar(id, changes),
  excluir: (id) => catalogo.excluir(id),
  agendamento: { ...crud(catalogo), listar: () => apiRequest('/services'), buscarPorId: async (id) => (await apiRequest('/services')).find((item) => String(item.id) === String(id)) ?? null },
  landingPage: crud(landingPage),
  populares: crud(populares),
};
