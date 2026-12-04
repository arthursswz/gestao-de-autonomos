import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const fullName = process.env.ADMIN_NAME?.trim();
if (!email || !password || !fullName) throw new Error('Configure ADMIN_EMAIL, ADMIN_PASSWORD e ADMIN_NAME antes de executar o seed.');
if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) throw new Error('ADMIN_PASSWORD deve ter entre 12 e 72 bytes.');
const professional = await prisma.professional.upsert({
  where: { id: 'profissional-principal' },
  update: { fullName, email },
  create: { id: 'profissional-principal', fullName, email },
});
await prisma.adminCredential.upsert({
  where: { professionalId: professional.id },
  update: { email, passwordHash: await bcrypt.hash(password, 12) },
  create: { professionalId: professional.id, email, passwordHash: await bcrypt.hash(password, 12) },
});

const services = [
  ['Manicure Clássica', 'Manicure', 45, 50], ['Spa dos Pés', 'Podologia', 60, 120],
  ['Limpeza de Unhas', 'Manicure', 30, 50], ['Tratamento de Calos', 'Podologia', 45, 100],
  ['Pedicure Completa', 'Manicure', 60, 90], ['Hidratação dos Pés', 'Podologia', 45, 110],
];
for (const [name, category, durationMinutes, price] of services) {
  const exists = await prisma.service.findFirst({ where: { professionalId: professional.id, name } });
  if (!exists) await prisma.service.create({ data: { professionalId: professional.id, name, description: `Atendimento de ${name}.`, category, durationMinutes, price } });
  else if (!exists.description) await prisma.service.update({ where: { id: exists.id }, data: { description: `Atendimento de ${name}.` } });
}

const hours = [
  [1, '09:00', '18:00', '12:00', '13:00'], [2, '09:00', '18:00', '12:00', '13:00'],
  [3, '09:00', '18:00', '12:00', '13:00'], [4, '09:00', '18:00', '12:00', '13:00'],
  [5, '09:00', '18:00', '12:00', '13:00'], [6, '09:00', '13:00', null, null],
];
for (const [dayOfWeek, startTime, endTime, breakStart, breakEnd] of hours) {
  await prisma.availability.upsert({
    where: { professionalId_dayOfWeek: { professionalId: professional.id, dayOfWeek } },
    update: {}, create: { professionalId: professional.id, dayOfWeek, startTime, endTime, breakStart, breakEnd },
  });
}
await prisma.$disconnect();
