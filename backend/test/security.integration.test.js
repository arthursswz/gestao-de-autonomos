import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/server.js';
import { prisma, professionalId } from '../src/models/database.js';

const app = createApp();

test('MVP login, public booking, database prices and protected admin routes', async (t) => {
  process.env.AUTH_JWT_SECRET = 'mvp-test-secret-with-at-least-thirty-two-bytes';
  const saved = [];
  const replace = (target, key, fn) => { saved.push([target, key, target[key]]); target[key] = fn; };
  t.after(() => { for (const [target, key, original] of saved.reverse()) target[key] = original; });

  const credential = { id: 'admin-1', professionalId, email: 'admin@example.test', passwordHash: await bcrypt.hash('correct-password', 4) };
  const service = { id: 'service-1', professionalId, name: 'Consulta', description: 'Avaliação', category: 'Geral', durationMinutes: 60, price: '80.00', active: true };
  const serviceCatalog = [service];
  const clients = [];
  const appointments = [];
  replace(prisma.adminCredential, 'findUnique', async ({ where }) => where.email === credential.email || where.id === credential.id ? credential : null);
  replace(prisma.client, 'findMany', async () => clients);
  replace(prisma.service, 'findMany', async ({ where }) => where.active ? serviceCatalog.filter((item) => item.active) : serviceCatalog);
  replace(prisma.service, 'findFirst', async ({ where }) => serviceCatalog.find((item) => item.id === where.id && (!where.active || item.active)) ?? null);
  replace(prisma.service, 'create', async ({ data }) => { const created = { id: 'service-new', ...data, active: true }; serviceCatalog.push(created); return created; });
  replace(prisma.service, 'update', async ({ where, data }) => { const item = serviceCatalog.find((entry) => entry.id === where.id); Object.assign(item, data); return item; });
  replace(prisma.appointment, 'findMany', async () => appointments);
  replace(prisma.availability, 'findUnique', async () => ({ startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' }));
  replace(prisma, '$transaction', async (work) => work({
    $queryRaw: async () => [],
    service: { findFirst: async ({ where }) => serviceCatalog.find((item) => item.id === where.id && item.active) ?? null },
    client: {
      findMany: async () => clients,
      create: async ({ data }) => { const client = { id: `client-${clients.length + 1}`, ...data, active: true }; clients.push(client); return client; },
      update: async ({ where, data }) => { const index = clients.findIndex((item) => item.id === where.id); clients[index] = { ...clients[index], ...data }; return clients[index]; },
    },
    availability: { findUnique: async () => ({ startTime: '09:00', endTime: '17:00', breakStart: '12:00', breakEnd: '13:00' }) },
    appointment: {
      findFirst: async ({ where }) => where.startTime ? null : appointments.find((item) => item.id === where.id) ?? null,
      create: async ({ data }) => {
        const row = { id: `appointment-${appointments.length + 1}`, ...data, client: { name: clients.find((item) => item.id === data.clientId).name }, service: { name: service.name } };
        appointments.push(row); return row;
      },
      update: async ({ where, data }) => {
        const row = appointments.find((item) => item.id === where.id);
        Object.assign(row, data, { client: { name: clients.find((item) => item.id === row.clientId).name }, service: { name: service.name } });
        return row;
      },
      updateMany: async ({ where, data }) => {
        const row = appointments.find((item) => item.id === where.id && item.status === where.status);
        if (!row) return { count: 0 };
        row.status = data.status; return { count: 1 };
      },
    },
  }));

  assert.equal((await request(app).get('/api/clients')).status, 401);
  assert.equal((await request(app).get('/api/admin/services')).status, 401);
  assert.equal((await request(app).post('/api/auth/login').send({ email: credential.email, password: 'wrong' })).status, 401);
  const login = await request(app).post('/api/auth/login').send({ email: credential.email, password: 'correct-password' });
  assert.equal(login.status, 200);
  const auth = { Authorization: `Bearer ${login.body.data.token}` };
  assert.equal((await request(app).get('/api/clients').set(auth)).status, 200);
  const createdService = await request(app).post('/api/admin/services').set(auth).send({ name: 'Novo serviço', description: 'Descrição', category: 'Geral', durationMinutes: 30, price: '45.00' });
  assert.equal(createdService.status, 201);
  assert.equal((await request(app).patch('/api/admin/services/service-new/status').set(auth).send({ active: false })).status, 200);

  const publicServices = await request(app).get('/api/services');
  assert.equal(publicServices.status, 200);
  assert.equal(publicServices.body.data[0].descricao, service.description);
  assert.equal(publicServices.body.data.some((item) => item.id === 'service-new'), false, 'public catalog hides inactive services');
  const availability = await request(app).get('/api/availability').query({ date: '2026-12-10', serviceId: service.id });
  assert.equal(availability.status, 200);
  assert.ok(availability.body.data.includes('09:00'));

  const booking = { name: 'Maria Silva', phone: '(98) 99999-9999', serviceId: service.id, date: '2026-12-10', startTime: '14:00', contractedPrice: 1, durationMinutes: 1, status: 'Cancelado' };
  const first = await request(app).post('/api/appointments').send(booking);
  const second = await request(app).post('/api/appointments').send({ ...booking, date: '2026-12-11' });
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  assert.equal(clients.length, 1, 'normalized phone reuses the same client');
  assert.equal(appointments[0].status, 'Confirmado', 'server owns initial status');
  assert.equal(appointments[0].contractedPrice, service.price, 'database price overrides client input');
  assert.equal(appointments[0].durationMinutes, service.durationMinutes);
  assert.equal(appointments[0].clientId, appointments[1].clientId);

  const adminAppointments = await request(app).get('/api/appointments').set(auth);
  assert.equal(adminAppointments.status, 200);
  assert.equal(adminAppointments.body.data.length, 2);

  service.price = '100.00';
  const moved = await request(app).patch(`/api/appointments/${appointments[0].id}`).set(auth).send({ date: '2026-12-12', startTime: '15:00' });
  assert.equal(moved.status, 200);
  assert.equal(appointments[0].contractedPrice, '80.00', 'rescheduling preserves the contracted price snapshot');
  const cancelled = await request(app).post(`/api/appointments/${appointments[0].id}/cancel`).set(auth);
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.data.status, 'Cancelado');
});
