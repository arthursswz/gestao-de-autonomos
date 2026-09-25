import { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { availableTimes, formatDate, formatMoney, isSlotFree, makeId, todayISO } from '../data.js';

function AppointmentForm({ clients, services, appointments, setAppointments }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const current = appointments.find((item) => item.id === id);
  const [clientId, setClientId] = useState(current?.clientId || '');
  const [serviceId, setServiceId] = useState(current?.serviceId || services[0]?.id || '');
  const [date, setDate] = useState(current?.date || todayISO());
  const [time, setTime] = useState(current?.time || '');
  const [notes, setNotes] = useState(current?.notes || '');
  const [error, setError] = useState('');
  const service = services.find((item) => item.id === serviceId);
  const times = availableTimes();

  function submit(event) {
    event.preventDefault();
    if (!clients.some((item) => item.id === clientId)) return setError('Selecione um cliente cadastrado.');
    if (!service) return setError('Cadastre um serviço antes de criar o agendamento.');
    if (!time || !isSlotFree(date, time, service.duration, appointments, services, current?.id)) return setError('Esse horário não está disponível. Selecione outro.');
    const client = clients.find((item) => item.id === clientId);
    const appointment = {
      ...(current || {}), id: current?.id || makeId(), clientId, clientName: client.name,
      serviceId, serviceName: service.name, duration: Number(service.duration), date, time, notes: notes.trim(),
      price: Number(service.price), status: current?.status || 'scheduled', paid: current?.paid || false,
    };
    setAppointments((items) => current ? items.map((item) => item.id === current.id ? appointment : item) : [...items, appointment]);
    navigate('/agenda');
  }

  if (id && !current) return <section className="page"><p className="empty">Agendamento não encontrado.</p><Link to="/agenda">Voltar para a agenda</Link></section>;
  return <section className="page">
    <header className="page-head"><div><Link className="button link" to="/agenda">← Agenda</Link><h1>{current ? 'Alterar agendamento' : 'Novo agendamento'}</h1></div></header>
    {clients.length === 0 && <p className="panel panel-pad">Cadastre um cliente antes de agendar.</p>}
    {services.length === 0 && <p className="panel panel-pad">Cadastre um serviço antes de agendar.</p>}
    <form className="panel panel-pad form" onSubmit={submit}>
      <div className="field"><label htmlFor="client">Cliente</label><select id="client" value={clientId} onChange={(event) => setClientId(event.target.value)} required><option value="">Selecione um cliente</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></div>
      <div className="field"><label htmlFor="service">Serviço</label><select id="service" value={serviceId} onChange={(event) => { setServiceId(event.target.value); setTime(''); }} required><option value="">Selecione um serviço</option>{services.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.duration} min · {formatMoney(item.price)}</option>)}</select></div>
      <div className="field"><label htmlFor="date">Data</label><input id="date" type="date" value={date} onChange={(event) => { setDate(event.target.value); setTime(''); }} required /></div>
      <div className="field"><label>Horário disponível</label><div className="slot-grid">{times.map((slot) => {
        const free = isSlotFree(date, slot, service?.duration, appointments, services, current?.id);
        return <label className={`slot ${free ? 'free' : 'taken'}`} key={slot}><span>{slot}</span><input type="radio" name="time" value={slot} checked={time === slot} disabled={!free} onChange={() => setTime(slot)} aria-label={`${slot}, ${free ? 'disponível' : 'ocupado'}`} />{free ? 'Livre' : 'Ocupado'}</label>;
      })}</div></div>
      <div className="field"><label htmlFor="notes">Observação do atendimento</label><textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} /></div>
      {error && <p role="alert" className="small" style={{ color: 'var(--red)' }}>{error}</p>}
      <div className="actions"><button className="button primary" disabled={!clients.length || !services.length}>Salvar agendamento</button><Link className="button" to="/agenda">Cancelar</Link></div>
    </form>
  </section>;
}

function AppointmentList({ clients, services, appointments, setAppointments }) {
  const [date, setDate] = useState(todayISO());
  const selected = appointments.filter((item) => item.date === date).sort((a, b) => a.time.localeCompare(b.time));
  const times = availableTimes();
  function setStatus(item, status) {
    setAppointments((items) => items.map((entry) => entry.id === item.id ? { ...entry, status } : entry));
  }
  return <section className="page">
    <header className="page-head"><div><h1>Agenda</h1><p className="muted">Consulte os horários e organize atendimentos.</p></div><Link className="button primary" to="/agenda/novo">Novo agendamento</Link></header>
    <div className="panel panel-pad" style={{ marginBottom: 18 }}><div className="row" style={{ marginBottom: 14 }}><div className="field"><label htmlFor="agenda-date">Data</label><input id="agenda-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></div><span className="muted small">Atendimento: 09:00–18:00</span></div><div className="slot-grid">{times.map((slot) => {
      const appointment = selected.find((item) => item.status !== 'cancelled' && isSlotFree(date, slot, 1, [item], services));
      return <div className={`slot ${appointment ? 'taken' : 'free'}`} key={slot}><span>{slot}</span><span>{appointment ? 'Ocupado' : 'Livre'}</span></div>;
    })}</div><p className="muted small" style={{ marginTop: 10 }}>Os horários são apresentados em intervalos de 30 minutos. A duração do serviço é considerada ao reservar.</p></div>
    <section className="panel"><div className="panel-pad"><h2>Agendamentos de {formatDate(date)}</h2></div>{selected.length === 0 ? <p className="empty">Nenhum agendamento nesta data.</p> : <div className="list">{selected.map((item) => {
      const client = clients.find((entry) => entry.id === item.clientId);
      const service = services.find((entry) => entry.id === item.serviceId);
      const status = item.status === 'completed' ? 'Realizado' : item.status === 'cancelled' ? 'Cancelado' : 'Agendado';
      return <article className="list-row" key={item.id}><div className="list-main"><strong>{item.time} · {client?.name || item.clientName}</strong><span className="muted small">{service?.name || item.serviceName} · {formatMoney(item.price)}</span></div><div className="actions"><span className={`badge ${item.status === 'cancelled' ? 'busy' : ''}`}>{status}</span>{item.status === 'scheduled' && <><Link className="button" to={`/agenda/${item.id}/editar`}>Alterar</Link><button className="button" onClick={() => setStatus(item, 'completed')}>Concluir</button><button className="button danger" onClick={() => { if (window.confirm('Cancelar este agendamento?')) setStatus(item, 'cancelled'); }}>Cancelar</button></>}</div></article>;
    })}</div>}</section>
  </section>;
}

export default function Agenda({ clients, services, appointments, setAppointments }) {
  return <Routes>
    <Route index element={<AppointmentList clients={clients} services={services} appointments={appointments} setAppointments={setAppointments} />} />
    <Route path="novo" element={<AppointmentForm clients={clients} services={services} appointments={appointments} setAppointments={setAppointments} />} />
    <Route path=":id/editar" element={<AppointmentForm clients={clients} services={services} appointments={appointments} setAppointments={setAppointments} />} />
  </Routes>;
}
