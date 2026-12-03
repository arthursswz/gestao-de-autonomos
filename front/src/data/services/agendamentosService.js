import { apiRequest } from './api.js';

function timeToMinutes(value) {
  const match = typeof value === 'string' && value.match(/^(\d{2}):(\d{2})$/);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function calcularHorarioFinal(startTime, durationMinutes) {
  const start = timeToMinutes(startTime);
  const duration = Number(durationMinutes);
  if (start === null || !Number.isInteger(duration) || duration <= 0) throw new Error('Horário inicial ou duração do serviço inválidos.');
  const end = start + duration;
  if (end > 1440) throw new Error('O atendimento não pode ultrapassar a meia-noite.');
  return `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
}

export function converterPrecoServico(preco) {
  if (typeof preco === 'number' && Number.isFinite(preco) && preco > 0) return Math.round(preco * 100) / 100;
  if (typeof preco !== 'string' || !preco.trim()) throw new Error('O serviço selecionado não possui preço cadastrado.');
  let value = preco.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  if (value.includes(',')) value = value.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(?:\.\d{3})+$/.test(value)) value = value.replace(/\./g, '');
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0 || Math.round(number * 100) / 100 !== number) throw new Error('O preço do serviço selecionado é inválido.');
  return number;
}

export const agendamentosService = {
  listar: () => apiRequest('/appointments'),
  buscarPorId: async (id) => (await apiRequest('/appointments')).find((row) => String(row.id) === String(id)) ?? null,
  criar: (data) => apiRequest('/appointments', { method: 'POST', body: data }),
  atualizar: (id, changes) => apiRequest(`/appointments/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes }),
  cancelar: (id) => apiRequest(`/appointments/${encodeURIComponent(id)}/cancel`, { method: 'POST' }),
  disponibilidade: {
    obter: () => apiRequest('/availability/config'),
    configurar: (days) => apiRequest('/availability', { method: 'PUT', body: { days } }),
    horariosLivres: (date, durationMinutes) => apiRequest(`/availability?date=${encodeURIComponent(date)}&durationMinutes=${encodeURIComponent(durationMinutes)}`),
  },
};
