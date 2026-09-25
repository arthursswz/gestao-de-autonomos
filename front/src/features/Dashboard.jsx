import { Link } from 'react-router-dom';
import { formatDate, formatMoney, todayISO } from '../data.js';

export default function Dashboard({ clients, services, appointments }) {
  const today = todayISO();
  const upcoming = appointments
    .filter((item) => item.status === 'scheduled' && item.date >= today)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 5);
  const month = today.slice(0, 7);
  const monthRevenue = appointments
    .filter((item) => item.status === 'completed' && item.date.startsWith(month))
    .reduce((total, item) => total + Number(item.price || 0), 0);

  return (
    <section className="page">
      <header className="page-head"><div><h1>Resumo</h1><p className="muted">Agenda e atendimentos da podologia.</p></div></header>
      <div className="summary">
        <div className="panel"><span className="muted small">Clientes cadastrados</span><strong>{clients.length}</strong></div>
        <div className="panel"><span className="muted small">Faturamento deste mês</span><strong>{formatMoney(monthRevenue)}</strong></div>
      </div>
      <section className="panel">
        <div className="panel-pad row"><h2>Próximos agendamentos</h2><Link className="button" to="/agenda">Abrir agenda</Link></div>
        {upcoming.length === 0 ? <p className="empty">Não há agendamentos futuros.</p> : (
          <div className="list">
            {upcoming.map((item) => {
              const service = services.find((entry) => entry.id === item.serviceId);
              return <div className="list-row" key={item.id}><div className="list-main"><strong>{item.clientName}</strong><span className="muted small">{service?.name || 'Serviço removido'}</span></div><span>{formatDate(item.date)} às {item.time}</span></div>;
            })}
          </div>
        )}
      </section>
    </section>
  );
}
