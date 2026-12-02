export const dashboardKpis = [
    { title: 'Atendimentos hoje', value: '6', status: '+20% vs. ontem', statusColor: 'var(--color-success)', statusBg: 'var(--color-success-bg)' },
    { title: 'Faturamento hoje', value: 'R$ 680,00', status: '+15% vs. ontem', statusColor: 'var(--color-success)', statusBg: 'var(--color-success-bg)' },
    { title: 'Clientes', value: '124', status: '+3% vs. mês anterior', statusColor: 'var(--color-success)', statusBg: 'var(--color-success-bg)' },
    { title: 'Pagamentos pendentes', value: 'R$ 220,00', status: '2 agendamentos', statusColor: 'var(--text-secondary)', statusBg: 'var(--border-color)' },
  ];

export const faturamentoSemana = [
    { day: 'Seg', height: '40%' },
    { day: 'Ter', height: '60%' },
    { day: 'Qua', height: '30%' },
    { day: 'Qui', height: '70%' },
    { day: 'Sex', height: '90%' },
    { day: 'Sáb', height: '100%' },
    { day: 'Dom', height: '10%' },
  ];

export const kpis = [
    { titulo: 'Faturamento bruto', valor: 'R$ 680,00', subtitulo: '↑ 15% vs. período anterior' },
    { titulo: 'Recebido', valor: 'R$ 560,00', subtitulo: '↑ 12% vs. período anterior' },
    { titulo: 'Pendente', valor: 'R$ 220,00', subtitulo: '2 agendamentos' },
    { titulo: 'Repasse', valor: 'R$ 448,00', subtitulo: '80% do recebido' },
  ];

export const movimentacoes = [
    { id: 1, data: '2026-05-26', cliente: 'Maria Silva', servico: 'Manicure', valor: 'R$ 80,00', pagamento: 'PIX', status: 'Recebido' },
    { id: 2, data: '2026-05-26', cliente: 'Juliana Santos', servico: 'Podologia', valor: 'R$ 120,00', pagamento: 'Cartão', status: 'Recebido' },
    { id: 3, data: '2026-05-25', cliente: 'Ana Costa', servico: 'Manicure', valor: 'R$ 70,00', pagamento: 'Dinheiro', status: 'Recebido' },
    { id: 4, data: '2026-05-25', cliente: 'Camila Oliveira', servico: 'Podologia', valor: 'R$ 150,00', pagamento: 'PIX', status: 'Pendente' },
  ];

export const formasPagamento = [
    { label: 'PIX', percentage: '60%', color: 'var(--color-primary)' },
    { label: 'Dinheiro', percentage: '20%', color: 'var(--color-secondary)' },
    { label: 'Cartão', percentage: '20%', color: 'var(--text-muted)' },
  ];
