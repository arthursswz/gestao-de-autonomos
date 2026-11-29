import { appointments, dataDemonstracao, dias, horarios, timeSlots, legends } from '../mock/agendamentos.js';
import { createMockRepository } from '../persistence/mockStorage.js';
import { clientesService } from './clientesService.js';
import { servicosService } from './servicosService.js';

const initialAgenda = appointments.map((item, index) => ({ id: `agenda-inicial-${index + 1}`, ...item }));
const agenda = createMockRepository('agendamentos', initialAgenda);
const disponibilidade = createMockRepository('agendamentos-disponibilidade', () => [
  { id: 'disponibilidade-1', dias, horarios, timeSlots, legends },
], { idPrefix: 'disponibilidade' });

function timeFromLegacy(value) {
  return typeof value === 'string' ? value.match(/([01]\d|2[0-3]):([0-5]\d)/g) ?? [] : [];
}

function adaptLegacyAppointment(appointment) {
  const times = timeFromLegacy(appointment.time);
  const startTime = appointment.startTime ?? times[0] ?? appointment.startHour ?? '08:00';
  const endTime = appointment.endTime ?? times[1] ?? `${String((Number(startTime.slice(0, 2)) + 1) % 24).padStart(2, '0')}:${startTime.slice(3, 5)}`;
  return {
    ...appointment,
    date: appointment.date ?? dataDemonstracao,
    startTime,
    endTime,
    client: appointment.client ?? appointment.name,
    service: appointment.service,
    status: appointment.status ?? 'Confirmado',
  };
}

async function listarAgenda() {
  const records = await agenda.listar();
  const adaptedRecords = [];
  for (const record of records) {
    const adapted = adaptLegacyAppointment(record);
    adaptedRecords.push(JSON.stringify(adapted) !== JSON.stringify(record)
      ? await agenda.atualizar(record.id, adapted)
      : record);
  }
  return adaptedRecords;
}

function timeToMinutes(value) {
  const match = typeof value === 'string' && value.match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
}

export function calcularHorarioFinal(startTime, durationMinutes) {
  const start = timeToMinutes(startTime);
  const duration = Number(durationMinutes);
  if (start === null || !Number.isInteger(duration) || duration <= 0) {
    throw new Error('Horário inicial ou duração do serviço inválidos.');
  }
  const end = start + duration;
  if (end > 24 * 60) throw new Error('O atendimento não pode ultrapassar a meia-noite.');
  return `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
}

async function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new TypeError('Os dados do agendamento devem ser um objeto.');
  const fields = ['date', 'startTime', 'endTime', 'clientId', 'client', 'serviceId', 'service', 'status'];
  const missing = fields.filter((field) => data[field] === undefined || data[field] === null || String(data[field]).trim() === '');
  if (missing.length) throw new Error(`Preencha os campos obrigatórios: ${missing.join(', ')}.`);
  const match = data.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = match && new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (!date || date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 || date.getDate() !== Number(match[3])) {
    throw new Error('Informe uma data válida no formato AAAA-MM-DD.');
  }
  const start = timeToMinutes(data.startTime);
  const end = timeToMinutes(data.endTime);
  if (start === null || end === null || start >= end) throw new Error('Informe horários válidos e um horário final posterior ao inicial.');
  if (!Number.isInteger(Number(data.durationMinutes)) || Number(data.durationMinutes) <= 0) throw new Error('Informe uma duração válida para o serviço.');
  if (calcularHorarioFinal(data.startTime, Number(data.durationMinutes)) !== data.endTime) throw new Error('O horário final não corresponde à duração do serviço.');
  const [client, service] = await Promise.all([clientesService.buscarPorId(data.clientId), servicosService.buscarPorId(data.serviceId)]);
  if (!client) throw new Error('O cliente selecionado não existe mais.');
  if (!service) throw new Error('O serviço selecionado não existe mais.');
  const catalogDuration = Number(service.duracaoMinutos ?? service.duracao?.match(/\d+/)?.[0]);
  if (!Number.isInteger(catalogDuration) || catalogDuration !== Number(data.durationMinutes)) throw new Error('A duração do agendamento precisa corresponder à duração cadastrada do serviço.');
}

function validateLegacyAppointment(data) {
  const required = ['date', 'startTime', 'endTime', 'client', 'service', 'status'];
  if (required.some((field) => typeof data[field] !== 'string' || !data[field].trim())) throw new Error('Complete date, time, client, service and status before saving.');
  const dateMatch = data.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const parsedDate = dateMatch && new Date(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]));
  if (!parsedDate || parsedDate.getFullYear() !== Number(dateMatch[1]) || parsedDate.getMonth() !== Number(dateMatch[2]) - 1 || parsedDate.getDate() !== Number(dateMatch[3])) throw new Error('Choose a valid date.');
  const start = timeToMinutes(data.startTime);
  const end = timeToMinutes(data.endTime);
  if (start === null || end === null || start >= end) throw new Error('Choose valid start and end times.');
}

function isCanceled(appointment) {
  return (appointment.status || '').toLocaleLowerCase('pt-BR') === 'cancelado';
}

function ensureNoConflict(candidate, records, excludeId) {
  if (isCanceled(candidate)) return;
  const start = timeToMinutes(candidate.startTime);
  const end = timeToMinutes(candidate.endTime);
  const conflict = records.find((record) => String(record.id) !== String(excludeId)
    && record.date === candidate.date && !isCanceled(record)
    && start < timeToMinutes(record.endTime) && end > timeToMinutes(record.startTime));
  if (conflict) throw new Error(`Conflito de horário com ${conflict.client} (${conflict.startTime}–${conflict.endTime}).`);
}

export const agendamentosService = {
  async listar() { return listarAgenda(); },
  buscarPorId: async (id) => (await listarAgenda()).find((item) => String(item.id) === String(id)) ?? null,
  async criar(data) {
    await validate(data);
    const records = await listarAgenda();
    ensureNoConflict(data, records);
    return agenda.criar(data);
  },
  async atualizar(id, changes) {
    const records = await listarAgenda();
    const existing = records.find((item) => String(item.id) === String(id));
    if (!existing) throw new Error(`Agendamento com ID "${id}" não encontrado.`);
    const updated = { ...existing, ...changes, id: existing.id };
    if (updated.clientId && updated.serviceId && updated.durationMinutes) await validate(updated);
    else validateLegacyAppointment(updated);
    ensureNoConflict(updated, records, id);
    return agenda.atualizar(id, updated);
  },
  async cancelar(id) {
    const existing = (await listarAgenda()).find((item) => String(item.id) === String(id));
    if (!existing) throw new Error(`Agendamento com ID "${id}" não encontrado.`);
    if (isCanceled(existing)) return existing;
    return agenda.atualizar(id, { ...existing, status: 'Cancelado' });
  },
  disponibilidade: {
    async obter() { const [record] = await disponibilidade.listar(); return record ?? null; },
    async horariosLivres(date, durationMinutes, excludeId) {
      const config = await disponibilidade.listar();
      const starts = config[0]?.horarios ?? horarios;
      const records = await listarAgenda();
      return starts.filter((startTime) => {
        let endTime;
        try { endTime = calcularHorarioFinal(startTime, durationMinutes); } catch { return false; }
        try { ensureNoConflict({ date, startTime, endTime }, records, excludeId); return true; } catch { return false; }
      });
    },
  },
};
