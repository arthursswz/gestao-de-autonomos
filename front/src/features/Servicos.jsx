import { useState } from 'react';
import { formatMoney, makeId } from '../data.js';

const blank = { name: '', duration: 60, price: '' };

export default function Servicos({ services, setServices, appointments }) {
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const duration = Number(form.duration);
    const price = Number(form.price);
    if (!name || duration <= 0 || price < 0 || !Number.isFinite(price)) return setError('Informe nome, duração e valor válidos.');
    const service = { id: editingId || makeId(), name, duration, price };
    setServices((items) => editingId ? items.map((item) => item.id === editingId ? service : item) : [...items, service]);
    setForm(blank);
    setEditingId('');
    setError('');
  }

  function edit(service) {
    setEditingId(service.id);
    setForm({ name: service.name, duration: service.duration, price: service.price });
  }

  function remove(service) {
    if (appointments.some((appointment) => appointment.serviceId === service.id)) return window.alert('Este serviço está relacionado a atendimentos e não pode ser excluído.');
    if (!window.confirm(`Excluir o serviço “${service.name}”?`)) return;
    setServices((items) => items.filter((item) => item.id !== service.id));
    if (editingId === service.id) { setEditingId(''); setForm(blank); }
  }

  return <section className="page">
    <header className="page-head"><div><h1>Serviços</h1><p className="muted">Cadastre os serviços oferecidos e seus valores.</p></div></header>
    <form className="panel panel-pad" onSubmit={submit}>
      <h2>{editingId ? 'Alterar serviço' : 'Novo serviço'}</h2>
      <div className="inline-form">
        <div className="field wide"><label htmlFor="service-name">Nome</label><input id="service-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></div>
        <div className="field"><label htmlFor="service-duration">Duração (min)</label><input id="service-duration" type="number" min="1" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} required /></div>
        <div className="field"><label htmlFor="service-price">Valor (R$)</label><input id="service-price" type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></div>
        <div className="actions"><button className="button primary">{editingId ? 'Salvar' : 'Adicionar'}</button>{editingId && <button type="button" className="button" onClick={() => { setEditingId(''); setForm(blank); }}>Cancelar</button>}</div>
      </div>
      {error && <p role="alert" className="small" style={{ color: 'var(--red)' }}>{error}</p>}
    </form>
    <section className="panel" style={{ marginTop: 18 }}><div className="panel-pad"><h2>Serviços cadastrados</h2></div>{services.length === 0 ? <p className="empty">Nenhum serviço cadastrado.</p> : <div className="table-wrap"><table><thead><tr><th>Serviço</th><th>Duração</th><th>Valor</th><th>Ações</th></tr></thead><tbody>{services.map((service) => <tr key={service.id}><td>{service.name}</td><td>{service.duration} min</td><td>{formatMoney(service.price)}</td><td><div className="actions"><button className="button" onClick={() => edit(service)}>Editar</button><button className="button danger" onClick={() => remove(service)}>Excluir</button></div></td></tr>)}</tbody></table></div>}</section>
  </section>;
}
