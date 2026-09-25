import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import Dashboard from './features/Dashboard.jsx';
import Clientes from './features/Clientes.jsx';
import Agenda from './features/Agenda.jsx';
import Servicos from './features/Servicos.jsx';
import Financeiro from './features/Financeiro.jsx';
import { initialAppointments, initialClients, initialServices } from './data.js';

function storedState(key, initial) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : initial;
  } catch {
    return initial;
  }
}

export default function App() {
  const [clients, setClients] = useState(() => storedState('podologia-clients', initialClients));
  const [services, setServices] = useState(() => storedState('podologia-services', initialServices));
  const [appointments, setAppointments] = useState(() => storedState('podologia-appointments', initialAppointments));

  useEffect(() => localStorage.setItem('podologia-clients', JSON.stringify(clients)), [clients]);
  useEffect(() => localStorage.setItem('podologia-services', JSON.stringify(services)), [services]);
  useEffect(() => localStorage.setItem('podologia-appointments', JSON.stringify(appointments)), [appointments]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard clients={clients} services={services} appointments={appointments} />} />
          <Route path="clientes/*" element={<Clientes clients={clients} setClients={setClients} appointments={appointments} />} />
          <Route path="agenda/*" element={<Agenda clients={clients} services={services} appointments={appointments} setAppointments={setAppointments} />} />
          <Route path="servicos" element={<Servicos services={services} setServices={setServices} appointments={appointments} />} />
          <Route path="financeiro" element={<Financeiro appointments={appointments} setAppointments={setAppointments} services={services} />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
