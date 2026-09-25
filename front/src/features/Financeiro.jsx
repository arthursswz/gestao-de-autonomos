import { formatDate, formatMoney } from '../data.js';

export default function Financeiro({ appointments, setAppointments, services }) {
  const completed = appointments.filter((item) => item.status === 'completed').sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  const total = completed.reduce((sum, item) => sum + Number(item.price || 0), 0);
  const received = completed.filter((item) => item.paid).reduce((sum, item) => sum + Number(item.price || 0), 0);
  const pending = total - received;
  function togglePaid(id) {
    setAppointments((items) => items.map((item) => item.id === id ? { ...item, paid: !item.paid } : item));
  }

  return <section className="page">
    <header className="page-head"><div><h1>Financeiro</h1><p className="muted">Valores dos atendimentos concluídos.</p></div></header>
    <div className="summary"><div className="panel"><span className="muted small">Faturamento registrado</span><strong>{formatMoney(total)}</strong></div><div className="panel"><span className="muted small">A receber</span><strong>{formatMoney(pending)}</strong></div></div>
    <section className="panel"><div className="panel-pad"><h2>Atendimentos</h2><p className="muted small">Marque cada atendimento como recebido após o pagamento.</p></div>{completed.length === 0 ? <p className="empty">Ainda não há atendimentos concluídos.</p> : <div className="table-wrap"><table><thead><tr><th>Data</th><th>Cliente</th><th>Serviço</th><th>Valor</th><th>Pagamento</th></tr></thead><tbody>{completed.map((item) => <tr key={item.id}><td>{formatDate(item.date)}</td><td>{item.clientName}</td><td>{services.find((service) => service.id === item.serviceId)?.name || item.serviceName || 'Atendimento'}</td><td>{formatMoney(item.price)}</td><td><button className={`button ${item.paid ? '' : 'primary'}`} onClick={() => togglePaid(item.id)}>{item.paid ? 'Recebido' : 'Marcar recebido'}</button></td></tr>)}</tbody></table></div>}</section>
    <p className="muted small" style={{ marginTop: 12 }}>Recebido: {formatMoney(received)} · A receber: {formatMoney(pending)}</p>
  </section>;
}
