const dayOffset = (offset) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

export const initialClients = [
  { id: 'client-1', name: 'Maria Silva', phone: '(98) 99123-4567', notes: '' },
  { id: 'client-2', name: 'Joana Costa', phone: '(98) 99234-5678', notes: 'Prefere atendimento pela manhã.' },
];

export const initialServices = [
  { id: 'service-1', name: 'Avaliação podológica', duration: 60, price: 120 },
  { id: 'service-2', name: 'Tratamento podológico', duration: 60, price: 150 },
];

export const initialAppointments = [
  { id: 'appointment-1', clientId: 'client-1', clientName: 'Maria Silva', serviceId: 'service-1', serviceName: 'Avaliação podológica', duration: 60, date: dayOffset(-2), time: '10:00', status: 'completed', price: 120, paid: true, notes: '' },
  { id: 'appointment-2', clientId: 'client-2', clientName: 'Joana Costa', serviceId: 'service-2', serviceName: 'Tratamento podológico', duration: 60, date: dayOffset(1), time: '09:00', status: 'scheduled', price: 150, paid: false, notes: '' },
];

export const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
export const formatDate = (iso) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${iso}T12:00:00`));
export const formatMoney = (amount) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount || 0);
export const todayISO = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const availableTimes = () => Array.from({ length: 19 }, (_, index) => {
  const minutes = 9 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});

export function isSlotFree(date, time, duration, appointments, services, excludeId) {
  const start = Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  const end = start + Number(duration || 60);
  if (start < 9 * 60 || end > 18 * 60) return false;
  return !appointments.some((appointment) => {
    if (appointment.id === excludeId || appointment.date !== date || appointment.status === 'cancelled') return false;
    const otherStart = Number(appointment.time.slice(0, 2)) * 60 + Number(appointment.time.slice(3, 5));
    const otherService = services.find((service) => service.id === appointment.serviceId);
    const otherEnd = otherStart + Number(appointment.duration || otherService?.duration || 60);
    return start < otherEnd && otherStart < end;
  });
}
