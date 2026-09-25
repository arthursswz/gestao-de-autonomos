import { useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { formatDate, makeId } from '../data.js';

function ClientForm({ clients, setClients }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const current = clients.find((client) => client.id === id);
  const [name, setName] = useState(current?.name || '');
  const [phone, setPhone] = useState(current?.phone || '');
  const [notes, setNotes] = useState(current?.notes || '');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return setError('Informe o nome do cliente.');
    const client = { id: current?.id || makeId(), name: name.trim(), phone: phone.trim(), notes: notes.trim() };
    setClients((items) => current ? items.map((item) => item.id === current.id ? client : item) : [...items, client]);
    navigate(`/clientes/${client.id}`);
  }

  if (id && !current) return <p className="empty">Cliente não encontrado.</p>;
  return <section className="page"><header className="page-head"><div><Link className="button link" to={id ? `/clientes/${id}` : '/clientes'}>← Voltar</Link><h1>{current ? 'Editar cliente' : 'Novo cliente'}</h1></div></header>
    <form className="panel panel-pad form" onSubmit={submit}>
      <div className="field"><label htmlFor="name">Nome</label><input id="name" value={name} onChange={(event) => setName(event.target.value)} required autoFocus /></div>
      <div className="field"><label htmlFor="phone">Telefone</label><input id="phone" value={phone} onChange={(event) => setPhone(event.target.value)} /></div>
      <div className="field"><label htmlFor="notes">Observações</label><textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} /></div>
      {error && <p role="alert" className="small" style={{ color: 'var(--red)' }}>{error}</p>}
      <div className="actions"><button className="button primary" type="submit">Salvar cliente</button><Link className="button" to="/clientes">Cancelar</Link></div>
    </form>
  </section>;
}

function ClientList({ clients }) {
  const [query, setQuery] = useState('');
  const filtered = clients.filter((client) => `${client.name} ${client.phone}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="page">
    <header className="page-head"><div><h1>Clientes</h1><p className="muted">Cadastro e histórico dos clientes.</p></div><Link className="button primary" to="/clientes/novo">Cadastrar cliente</Link></header>
    <section className="panel">
      <div className="toolbar"><input aria-label="Buscar cliente" placeholder="Buscar por nome ou telefone" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      {filtered.length === 0 ? <p className="empty">Nenhum cliente encontrado.</p> : <div className="list">{filtered.map((client) => <div className="list-row" key={client.id}><div className="list-main"><strong>{client.name}</strong><span className="muted small">{client.phone || 'Sem telefone cadastrado'}</span></div><Link className="button" to={`/clientes/${client.id}`}>Visualizar</Link></div>)}</div>}
    </section>
  </section>;
}

function ClientDetail({ clients, setClients, appointments }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const client = clients.find((item) => item.id === id);
  if (!client) return <section className="page"><p className="empty">Cliente não encontrado.</p><Link to="/clientes">Voltar para clientes</Link></section>;
  const history = appointments.filter((item) => item.clientId === client.id).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  function remove() {
    if (history.length) return window.alert('Este cliente possui agendamentos ou atendimentos no histórico e não pode ser excluído.');
    if (window.confirm(`Excluir o cadastro de ${client.name}?`)) {
      setClients((items) => items.filter((item) => item.id !== client.id));
      navigate('/clientes');
    }
  }
  return <section className="page">
    <header className="page-head"><div><Link className="button link" to="/clientes">← Clientes</Link><h1>{client.name}</h1><p className="muted">{client.phone || 'Sem telefone cadastrado'}</p></div><div className="actions"><Link className="button" to={`/clientes/${client.id}/editar`}>Editar</Link><button className="button danger" onClick={remove}>Excluir</button></div></header>
    {client.notes && <div className="panel panel-pad" style={{ marginBottom: 18 }}><h2>Observações</h2><p>{client.notes}</p></div>}
    <section className="panel"><div className="panel-pad"><h2>Histórico de atendimentos</h2></div>{history.length === 0 ? <p className="empty">Ainda não há atendimentos para este cliente.</p> : <div className="table-wrap"><table><thead><tr><th>Data</th><th>Horário</th><th>Serviço</th><th>Situação</th></tr></thead><tbody>{history.map((item) => <tr key={item.id}><td>{formatDate(item.date)}</td><td>{item.time}</td><td>{item.serviceName || 'Atendimento'}</td><td>{item.status === 'completed' ? 'Realizado' : item.status === 'cancelled' ? 'Cancelado' : 'Agendado'}</td></tr>)}</tbody></table></div>}</section>
  </section>;
}

export default function Clientes({ clients, setClients, appointments }) {
  return <Routes>
    <Route index element={<ClientList clients={clients} />} />
    <Route path="novo" element={<ClientForm clients={clients} setClients={setClients} />} />
    <Route path=":id/editar" element={<ClientForm clients={clients} setClients={setClients} />} />
    <Route path=":id" element={<ClientDetail clients={clients} setClients={setClients} appointments={appointments} />} />
  </Routes>;
}
