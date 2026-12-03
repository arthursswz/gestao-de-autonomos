import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const professional = await prisma.professional.upsert({
  where: { id: 'profissional-principal' },
  update: {},
  create: { id: 'profissional-principal', fullName: 'Profissional' },
});

const services = [
  ['Manicure Clássica', 'Manicure', 45, 50], ['Spa dos Pés', 'Podologia', 60, 120],
  ['Limpeza de Unhas', 'Manicure', 30, 50], ['Tratamento de Calos', 'Podologia', 45, 100],
  ['Pedicure Completa', 'Manicure', 60, 90], ['Hidratação dos Pés', 'Podologia', 45, 110],
];
for (const [name, category, durationMinutes, price] of services) {
  const exists = await prisma.service.findFirst({ where: { professionalId: professional.id, name } });
  if (!exists) await prisma.service.create({ data: { professionalId: professional.id, name, category, durationMinutes, price } });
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
