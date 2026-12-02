import { movimentacoes, kpis, formasPagamento, dashboardKpis, faturamentoSemana } from '../mock/movimentacoes.js';
import { createMockRepository } from '../persistence/mockStorage.js';
import { migrarMovimentacoesDemonstracao } from '../migrations/demoDataMigration.js';

const movimentos = createMockRepository('movimentacoes', movimentacoes, { migrateExisting: migrarMovimentacoesDemonstracao });
const resumo = createMockRepository('financeiro-resumos', () => [{
  id: 'resumo-financeiro-1', kpis, formasPagamento, dashboardKpis, faturamentoSemana,
}], { idPrefix: 'resumo-financeiro' });

export const financeiroService = {
  listar: () => movimentos.listar(),
  buscarPorId: id => movimentos.buscarPorId(id),
  criar: data => movimentos.criar(data),
  atualizar: (id, changes) => movimentos.atualizar(id, changes),
  excluir: id => movimentos.excluir(id),
  async obterResumo() {
    const [record] = await resumo.listar();
    return record ?? null;
  },
};
