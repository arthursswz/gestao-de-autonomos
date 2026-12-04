import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeServiceInput, newAppointmentSnapshot, updatedAppointmentSnapshot } from '../src/services/businessRules.js';

const validService = {
  name: 'Podologia completa',
  description: 'Avaliação e cuidados completos com os pés.',
  category: 'Podologia',
  durationMinutes: 60,
  price: '80.00',
};

test('normalizes valid service data and keeps decimal price exact', () => {
  assert.deepEqual(normalizeServiceInput({ ...validService, name: '  Podologia completa  ' }), {
    ...validService,
    name: 'Podologia completa',
  });
});

test('rejects missing name, invalid duration, and negative price while allowing empty optional text', () => {
  for (const input of [
    { ...validService, name: ' ' },
    { ...validService, durationMinutes: 0 },
    { ...validService, durationMinutes: 721 },
    { ...validService, price: '-0.01' },
  ]) assert.throws(() => normalizeServiceInput(input), { status: 400 });
  assert.equal(normalizeServiceInput({ ...validService, description: '', category: '' }).description, '');
});

test('allows partial updates while validating supplied values', () => {
  assert.deepEqual(normalizeServiceInput({ price: '100.00' }, { partial: true }), { price: '100.00' });
  assert.throws(() => normalizeServiceInput({ price: '-1' }, { partial: true }), { status: 400 });
});

test('new appointments snapshot the database service price, independent of request fields', () => {
  const databaseService = { durationMinutes: 60, price: '80.00' };
  assert.deepEqual(newAppointmentSnapshot(databaseService), { durationMinutes: 60, contractedPrice: '80.00' });
  assert.equal(Object.hasOwn(newAppointmentSnapshot(databaseService), 'valorContratado'), false);
});

test('date, time, or client edits preserve the existing historical price and duration', () => {
  const existing = { durationMinutes: 60, contractedPrice: '80.00' };
  const currentService = { durationMinutes: 60, price: '100.00' };
  assert.deepEqual(updatedAppointmentSnapshot(existing, currentService, false), existing);
});

test('switching service adopts the new active service snapshot', () => {
  const existing = { durationMinutes: 60, contractedPrice: '80.00' };
  const newService = { durationMinutes: 45, price: '95.00' };
  assert.deepEqual(updatedAppointmentSnapshot(existing, newService, true), {
    durationMinutes: 45,
    contractedPrice: '95.00',
  });
});

test('legacy appointments with null contracted price stay null when service is unchanged', () => {
  const existing = { durationMinutes: 30, contractedPrice: null };
  const serviceWithCurrentPrice = { durationMinutes: 30, price: '50.00' };
  assert.deepEqual(updatedAppointmentSnapshot(existing, serviceWithCurrentPrice, false), existing);
});
