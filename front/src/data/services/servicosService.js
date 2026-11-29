import { servicos, servicosLandingPage, servicosPopulares } from '../mock/servicos.js';
import { createMockRepository } from '../persistence/mockStorage.js';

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
  ...crud(catalogo),
  agendamento: crud(catalogo),
  landingPage: crud(landingPage),
  populares: crud(populares),
};
