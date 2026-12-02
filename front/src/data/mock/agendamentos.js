// A data fixa mantém a demonstração reproduzível e coincide com a data que a
// agenda antiga já apresentava no cabeçalho.
export const dataDemonstracao = '2026-05-26';

export const dias = ['27/05 (Qua)', '28/05 (Qui)', '29/05 (Sex)', '30/05 (Sáb)'];

export const horarios = ['09:00', '10:30', '14:00', '15:30', '17:00'];

export const timeSlots = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00',
];

export const appointments = [
  { date: dataDemonstracao, startTime: '08:00', endTime: '09:00', client: 'Maria Silva', service: 'Pedicure Completa', serviceId: 5, status: 'Confirmado' },
  { date: dataDemonstracao, startTime: '09:30', endTime: '10:30', client: 'Juliana Santos', service: 'Spa dos Pés', serviceId: 2, status: 'Confirmado' },
  { date: dataDemonstracao, startTime: '11:00', endTime: '12:00', client: 'Ana Costa', service: 'Pedicure Completa', serviceId: 5, status: 'Confirmado' },
  { date: dataDemonstracao, startTime: '14:00', endTime: '15:00', client: 'Camila Oliveira', service: 'Spa dos Pés', serviceId: 2, status: 'Confirmado' },
  { date: dataDemonstracao, startTime: '15:30', endTime: '16:30', client: 'Fernanda Lima', service: 'Manicure', status: 'Confirmado' },
];

export const legends = [
  { label: 'Confirmado', color: 'var(--color-primary)' },
  { label: 'Em andamento', color: 'var(--color-warning)' },
  { label: 'Concluído', color: 'var(--color-success)' },
  { label: 'Cancelado', color: 'var(--color-danger)' },
  { label: 'Bloqueio', color: 'var(--text-secondary)' },
];

// Mantido para a página Dashboard, que ainda consome esses dados de demonstração.
// A agenda não persiste nem replica esses registros em outra coleção.
export const proximosAtendimentos = [
  { time: '09:00', name: 'Maria Silva', service: 'Manicure', price: 'R$ 80,00', status: 'Confirmado' },
  { time: '10:30', name: 'Juliana Santos', service: 'Podologia', price: 'R$ 120,00', status: 'Confirmado' },
  { time: '14:00', name: 'Camila Oliveira', service: 'Manicure', price: 'R$ 70,00', status: 'Confirmado' },
  { time: '15:30', name: 'Fernanda Lima', service: 'Podologia', price: 'R$ 150,00', status: 'Confirmado' },
];
