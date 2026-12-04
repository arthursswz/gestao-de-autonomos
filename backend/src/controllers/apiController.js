import { Prisma } from '@prisma/client';
import { prisma, professionalId } from '../models/database.js';
import { normalizeServiceInput, newAppointmentSnapshot, updatedAppointmentSnapshot } from '../services/businessRules.js';

const fail = (status, message) => Object.assign(new Error(message), { status });
const canceled = 'Cancelado';
const toDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
};
const validTime = (value) => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const dateText = (date) => date.toISOString().slice(0, 10);
const clientView = (client) => ({ ...client, status: client.active ? 'Ativa' : 'Inativa', telefone: client.phone });
const serviceView = (service) => ({ ...service, nome: service.name, descricao: service.description, categoria: service.category, duracao: `${service.durationMinutes} min`, duracaoMinutos: service.durationMinutes, preco: `R$ ${Number(service.price).toFixed(2).replace('.', ',')}`, status: service.active ? 'Ativo' : 'Inativo' });
const appointmentView = (a) => ({
  id: a.id, date: dateText(a.date), startTime: a.startTime, endTime: a.endTime,
  durationMinutes: a.durationMinutes, status: a.status, notes: a.notes,
  clientId: a.clientId, client: a.client.name, serviceId: a.serviceId, service: a.service.name,
  valorContratado: a.contractedPrice === null ? undefined : Number(a.contractedPrice),
});

export async function getClients(req, res) {
  const rows = await prisma.client.findMany({ where: { professionalId: req.auth.professionalId, active: true }, orderBy: { name: 'asc' } });
  res.json({ data: rows.map(clientView) });
}
const normalizePhone = (value) => typeof value === 'string' ? value.replace(/\D/g, '') : '';
export async function getClient(req, res) {
  const row = await prisma.client.findFirst({ where: { id: req.params.id, professionalId: req.auth.professionalId, active: true } });
  if (!row) throw fail(404, 'Cliente não encontrado.');
  res.json({ data: clientView(row) });
}
export async function createClient(req, res) {
  const { name, phone, notes } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 || typeof phone !== 'string' || !phone.trim() || phone.trim().length > 30 || (notes != null && typeof notes !== 'string')) throw fail(400, 'Nome, telefone e observações válidos são necessários.');
  const row = await prisma.client.create({ data: { professionalId: req.auth.professionalId, name: name.trim(), phone: phone.trim(), notes: notes?.trim() || null } });
  res.status(201).json({ data: clientView(row) });
}
export async function updateClient(req, res) {
  const existing = await prisma.client.findFirst({ where: { id: req.params.id, professionalId: req.auth.professionalId, active: true } });
  if (!existing) throw fail(404, 'Cliente não encontrado.');
  const { name = existing.name, phone = existing.phone, notes = existing.notes, status } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 || typeof phone !== 'string' || !phone.trim() || phone.trim().length > 30 || (notes != null && typeof notes !== 'string')) throw fail(400, 'Dados do cliente inválidos.');
  const row = await prisma.client.update({ where: { id: existing.id }, data: { name: name.trim(), phone: phone.trim(), notes: typeof notes === 'string' ? notes.trim() || null : null, ...(status === 'Inativa' ? { active: false } : {}) } });
  res.json({ data: clientView(row) });
}
export async function deleteClient(req, res) {
  const result = await prisma.client.updateMany({ where: { id: req.params.id, professionalId: req.auth.professionalId, active: true }, data: { active: false } });
  if (!result.count) throw fail(404, 'Cliente não encontrado.');
  res.status(204).end();
}

export async function getProfessional(req, res) {
  const row = await prisma.professional.findUnique({ where: { id: req.auth.professionalId } });
  if (!row) throw fail(404, 'Profissional não encontrado.');
  res.json({ data: { id: row.id, fullName: row.fullName, phone: row.phone, email: row.email, businessName: row.businessName, address: row.address } });
}
export async function updateProfessional(req, res) {
  const { fullName, phone, email, businessName, address } = req.body ?? {};
  if (typeof fullName !== 'string' || !fullName.trim() || fullName.length > 120 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw fail(400, 'Nome completo válido é obrigatório; confira o e-mail.');
  const row = await prisma.professional.upsert({
    where: { id: req.auth.professionalId },
    create: { id: req.auth.professionalId, fullName: fullName.trim(), phone: phone || null, email: email || null, businessName: businessName || null, address: address || null },
    update: { fullName: fullName.trim(), phone: phone || null, email: email || null, businessName: businessName || null, address: address || null },
  });
  res.json({ data: row });
}

export async function getServices(req, res) {
  const rows = await prisma.service.findMany({ where: { professionalId, active: true }, orderBy: { name: 'asc' } });
  res.json({ data: rows.map(serviceView) });
}
export async function getService(req, res) {
  const row = await prisma.service.findFirst({ where: { id: req.params.id, professionalId, active: true } });
  if (!row) throw fail(404, 'Serviço não encontrado.');
  res.json({ data: serviceView(row) });
}
export async function getAdminServices(req, res) {
  const rows = await prisma.service.findMany({ where: { professionalId: req.auth.professionalId }, orderBy: { name: 'asc' } });
  res.json({ data: rows.map(serviceView) });
}
export async function getAdminService(req, res) {
  const row = await prisma.service.findFirst({ where: { id: req.params.id, professionalId: req.auth.professionalId } });
  if (!row) throw fail(404, 'Serviço não encontrado.');
  res.json({ data: serviceView(row) });
}
export async function createService(req, res) {
  const data = normalizeServiceInput(req.body);
  const row = await prisma.service.create({ data: { ...data, professionalId: req.auth.professionalId } });
  res.status(201).json({ data: serviceView(row) });
}
export async function updateService(req, res) {
  const existing = await prisma.service.findFirst({ where: { id: req.params.id, professionalId: req.auth.professionalId } });
  if (!existing) throw fail(404, 'Serviço não encontrado.');
  const data = normalizeServiceInput(req.body, { partial: true });
  if (!Object.keys(data).length) throw fail(400, 'Informe ao menos um campo válido para atualizar.');
  const row = await prisma.service.update({ where: { id: existing.id }, data });
  res.json({ data: serviceView(row) });
}
export async function setServiceStatus(req, res) {
  if (typeof req.body?.active !== 'boolean') throw fail(400, 'Informe active como verdadeiro ou falso.');
  const existing = await prisma.service.findFirst({ where: { id: req.params.id, professionalId: req.auth.professionalId } });
  if (!existing) throw fail(404, 'Serviço não encontrado.');
  const row = await prisma.service.update({ where: { id: existing.id }, data: { active: req.body.active } });
  res.json({ data: serviceView(row) });
}
export async function getAppointments(req, res) {
  const from = req.query.from ? toDate(req.query.from) : null; const to = req.query.to ? toDate(req.query.to) : null;
  if ((req.query.from && !from) || (req.query.to && !to) || (from && to && from > to) || Boolean(from) !== Boolean(to)) throw fail(400, 'Informe from e to juntos, em AAAA-MM-DD, com início anterior ao fim.');
  const rows = await prisma.appointment.findMany({
    where: { professionalId: req.auth.professionalId, ...(from ? { date: { gte: from, lte: to } } : {}) },
    include: { client: { select: { name: true } }, service: { select: { name: true } } },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
  });
  res.json({ data: rows.map(appointmentView) });
}
export async function createAppointment(req, res) {
  const { name, phone: phoneInput, serviceId, date: dateInput, startTime, notes } = req.body ?? {};
  const phone = normalizePhone(phoneInput);
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 || phone.length < 10 || phone.length > 15) throw fail(400, 'Informe nome e telefone válidos.');
  const date = toDate(dateInput);
  if (!date || !validTime(startTime) || typeof serviceId !== 'string') throw fail(400, 'Serviço, data e horário inicial válidos são obrigatórios.');
  const row = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM professionals WHERE id = ${professionalId} FOR UPDATE`;
    const service = await tx.service.findFirst({ where: { id: serviceId, professionalId, active: true } });
    if (!service) throw fail(400, 'Serviço indisponível.');
    const candidates = await tx.client.findMany({ where: { professionalId }, select: { id: true, phone: true, active: true } });
    let client = candidates.find((candidate) => normalizePhone(candidate.phone) === phone);
    if (client && !client.active) client = await tx.client.update({ where: { id: client.id }, data: { name: name.trim(), phone, active: true } });
    if (!client) client = await tx.client.create({ data: { professionalId, name: name.trim(), phone } });
    const end = minutes(startTime) + service.durationMinutes;
    if (end > 1440) throw fail(400, 'O atendimento não pode ultrapassar a meia-noite.');
    const endTime = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
    const dayOfWeek = date.getUTCDay();
    const opening = await tx.availability.findUnique({ where: { professionalId_dayOfWeek: { professionalId, dayOfWeek } } });
    if (!opening || startTime < opening.startTime || endTime > opening.endTime || (opening.breakStart && startTime < opening.breakEnd && endTime > opening.breakStart)) throw fail(400, 'Horário fora do expediente ou durante o intervalo.');
    const conflict = await tx.appointment.findFirst({ where: { professionalId, date, status: { not: canceled }, startTime: { lt: endTime }, endTime: { gt: startTime } }, select: { id: true } });
    if (conflict) throw fail(409, 'Já existe um agendamento nesse intervalo.');
    const snapshot = newAppointmentSnapshot(service);
    return tx.appointment.create({
      data: { professionalId, clientId: client.id, serviceId, date, startTime, endTime, ...snapshot, status: 'Confirmado', notes: typeof notes === 'string' ? notes.trim() || null : null },
      include: { client: { select: { name: true } }, service: { select: { name: true } } },
    });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.status(201).json({ data: appointmentView(row) });
}
export async function updateAppointment(req, res) {
  const { status, notes, date: dateInput, startTime, clientId, serviceId } = req.body ?? {};
  if (clientId !== undefined && (typeof clientId !== 'string' || !clientId.trim())) throw fail(400, 'Cliente inválido.');
  if (serviceId !== undefined && (typeof serviceId !== 'string' || !serviceId.trim())) throw fail(400, 'Serviço inválido.');
  if (status !== undefined && (!['Confirmado', 'Em andamento', 'Concluído'].includes(status))) throw fail(400, 'Situação inválida. O cancelamento deve usar a operação própria.');
  const row = await prisma.$transaction(async (tx) => {
    const ownerId = req.auth.professionalId;
    await tx.$queryRaw`SELECT id FROM professionals WHERE id = ${ownerId} FOR UPDATE`;
    const current = await tx.appointment.findFirst({ where: { id: req.params.id, professionalId: ownerId } });
    if (!current) throw fail(404, 'Agendamento não encontrado.');
    if (status !== undefined && status !== current.status && !nextStatuses[current.status]?.includes(status)) throw fail(409, 'Transição de situação não permitida.');
    let scheduleData = {};
    const clientChanged = clientId !== undefined && clientId !== current.clientId;
    const serviceChanged = serviceId !== undefined && serviceId !== current.serviceId;
    const scheduleChanged = Boolean(dateInput || startTime || clientChanged || serviceChanged);
    if (scheduleChanged) {
      const date = toDate(dateInput ?? dateText(current.date)); const start = startTime ?? current.startTime;
      if (!date || !validTime(start)) throw fail(400, 'Data e horário inválidos.');
      const chosenClient = clientChanged
        ? await tx.client.findFirst({ where: { id: clientId, professionalId: ownerId, active: true } })
        : { id: current.clientId };
      const selectedService = serviceChanged
        ? await tx.service.findFirst({ where: { id: serviceId, professionalId: ownerId, active: true } })
        : null;
      if (!chosenClient || (serviceChanged && !selectedService)) throw fail(400, 'Cliente ou serviço indisponível.');
      const snapshot = updatedAppointmentSnapshot(current, selectedService, serviceChanged);
      const end = minutes(start) + snapshot.durationMinutes;
      if (end > 1440) throw fail(400, 'O atendimento não pode ultrapassar a meia-noite.');
      const endTime = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
      const opening = await tx.availability.findUnique({ where: { professionalId_dayOfWeek: { professionalId: ownerId, dayOfWeek: date.getUTCDay() } } });
      if (!opening || start < opening.startTime || endTime > opening.endTime || (opening.breakStart && start < opening.breakEnd && endTime > opening.breakStart)) throw fail(400, 'Horário fora do expediente ou durante o intervalo.');
      const conflict = await tx.appointment.findFirst({ where: { id: { not: current.id }, professionalId: ownerId, date, status: { not: canceled }, startTime: { lt: endTime }, endTime: { gt: start } }, select: { id: true } });
      if (conflict) throw fail(409, 'Já existe um agendamento nesse intervalo.');
      scheduleData = { date, startTime: start, endTime, durationMinutes: snapshot.durationMinutes, clientId: chosenClient.id, ...(serviceChanged ? { serviceId: selectedService.id } : {}), contractedPrice: snapshot.contractedPrice };
    }
    return tx.appointment.update({ where: { id: current.id }, data: { ...scheduleData, ...(status ? { status } : {}), ...(typeof notes === 'string' ? { notes } : {}) }, include: { client: { select: { name: true } }, service: { select: { name: true } } } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.json({ data: appointmentView(row) });
}

const nextStatuses = { 'Confirmado': ['Em andamento', 'Cancelado'], 'Em andamento': ['Concluído', 'Cancelado'], 'Concluído': [], 'Cancelado': [] };
export async function cancelAppointment(req, res) {
  const ownerId = req.auth.professionalId;
  const row = await prisma.$transaction(async (tx) => {
    const current = await tx.appointment.findFirst({ where: { id: req.params.id, professionalId: ownerId } });
    if (!current) throw fail(404, 'Agendamento não encontrado.');
    if (!nextStatuses[current.status]?.includes(canceled)) throw fail(409, 'Este agendamento não pode ser cancelado neste estado.');
    const updated = await tx.appointment.updateMany({ where: { id: current.id, professionalId: ownerId, status: current.status }, data: { status: canceled } });
    if (!updated.count) throw fail(409, 'O agendamento foi alterado por outra operação. Tente novamente.');
    return tx.appointment.findFirst({ where: { id: current.id, professionalId: ownerId }, include: { client: { select: { name: true } }, service: { select: { name: true } } } });
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  res.json({ data: appointmentView(row) });
}

export async function getAvailability(req, res) {
  if (!toDate(req.query.date)) throw fail(400, 'Informe a data no formato AAAA-MM-DD.');
  const date = toDate(req.query.date);
  if (typeof req.query.serviceId !== 'string') throw fail(400, 'Informe um serviço válido.');
  const service = await prisma.service.findFirst({ where: { id: req.query.serviceId, professionalId, active: true }, select: { durationMinutes: true } });
  if (!service) throw fail(400, 'Serviço indisponível.');
  const duration = service.durationMinutes;
  const opening = await prisma.availability.findUnique({ where: { professionalId_dayOfWeek: { professionalId, dayOfWeek: date.getUTCDay() } } });
  if (!opening) return res.json({ data: [] });
  const appointments = await prisma.appointment.findMany({ where: { professionalId, date, status: { not: canceled } }, select: { startTime: true, endTime: true } });
  const available = [];
  for (let start = minutes(opening.startTime); start + duration <= minutes(opening.endTime); start += 30) {
    const end = start + duration;
    if (opening.breakStart && start < minutes(opening.breakEnd) && end > minutes(opening.breakStart)) continue;
    if (appointments.some((a) => start < minutes(a.endTime) && end > minutes(a.startTime))) continue;
    available.push(`${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`);
  }
  res.json({ data: available });
}
export async function getAvailabilityConfig(_req, res) {
  const data = await prisma.availability.findMany({ where: { professionalId: _req.auth.professionalId }, orderBy: { dayOfWeek: 'asc' } });
  res.json({ data });
}
export async function setAvailability(req, res) {
  const ownerId = req.auth.professionalId;
  if (!Array.isArray(req.body?.days)) throw fail(400, 'Envie days como uma lista de disponibilidades semanais.');
  const seen = new Set();
  for (const day of req.body.days) {
    if (!Number.isInteger(day.dayOfWeek) || day.dayOfWeek < 0 || day.dayOfWeek > 6 || seen.has(day.dayOfWeek) || !validTime(day.startTime) || !validTime(day.endTime) || day.startTime >= day.endTime) throw fail(400, 'Dia ou faixa de horário inválidos.');
    seen.add(day.dayOfWeek);
    if ((day.breakStart || day.breakEnd) && (!validTime(day.breakStart) || !validTime(day.breakEnd) || day.breakStart >= day.breakEnd || day.breakStart < day.startTime || day.breakEnd > day.endTime)) throw fail(400, 'Intervalo inválido.');
  }
  await prisma.$transaction([
    prisma.availability.deleteMany({ where: { professionalId: ownerId } }),
    ...req.body.days.map((day) => prisma.availability.create({ data: { professionalId: ownerId, ...day, breakStart: day.breakStart || null, breakEnd: day.breakEnd || null } })),
  ]);
  const data = await prisma.availability.findMany({ where: { professionalId: ownerId }, orderBy: { dayOfWeek: 'asc' } });
  res.json({ data });
}
