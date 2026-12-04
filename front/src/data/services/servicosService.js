import { apiRequest } from './api.js';

export const servicosService = {
  listar: () => apiRequest('/services'),
  buscarPorId: async (id) => (await apiRequest('/services')).find((item) => String(item.id) === String(id)) ?? null,
  listarAdmin: () => apiRequest('/admin/services'),
  criar: (data) => apiRequest('/admin/services', { method: 'POST', body: data }),
  atualizar: (id, changes) => apiRequest(`/admin/services/${encodeURIComponent(id)}`, { method: 'PATCH', body: changes }),
  definirAtivo: (id, active) => apiRequest(`/admin/services/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { active } }),
  agendamento: { listar: () => apiRequest('/services'), buscarPorId: async (id) => (await apiRequest('/services')).find((item) => String(item.id) === String(id)) ?? null },
};
