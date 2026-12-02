import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { agendamentosService, calcularHorarioFinal, converterPrecoServico } from '../../data/services/agendamentosService.js';
import { clientesService } from '../../data/services/clientesService.js';
import { servicosService } from '../../data/services/servicosService.js';

function durationMinutes(service) {
  const value = service?.duracaoMinutos ?? Number(service?.duracao?.match(/\d+/)?.[0]);
  return Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : null;
}

const fieldStyle = { width: '100%', padding: '0.65rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', backgroundColor: 'var(--color-background)', color: 'var(--text-primary)' };

function normalizeName(value) { return (value || '').trim().toLocaleLowerCase('pt-BR'); }

export function FormAgendamento({ appointment, clientes, servicos, onClose, onSaved }) {
  const matchingClients = appointment && !appointment.clientId
    ? clientes.filter((item) => normalizeName(item.name) === normalizeName(appointment.client))
    : [];
  const matchingServices = appointment && !appointment.serviceId
    ? servicos.filter((item) => normalizeName(item.nome) === normalizeName(appointment.service))
    : [];
  const initialClientId = appointment?.clientId ?? (matchingClients.length === 1 ? matchingClients[0].id : '__legacy__');
  const initialServiceId = appointment?.serviceId ?? (matchingServices.length === 1 ? matchingServices[0].id : '__legacy__');
  const initialServiceSelection = String(initialServiceId ?? '');
  const [form, setForm] = useState({
    clientId: String(initialClientId ?? ''), serviceId: initialServiceSelection,
    date: appointment?.date ?? '', startTime: appointment?.startTime ?? '', status: appointment?.status ?? 'Confirmado',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const selectedService = servicos.find((item) => String(item.id) === form.serviceId);
  const serviceChanged = Boolean(appointment) && form.serviceId !== initialServiceSelection;
  let precoAtualSelecionado = null;
  try {
    if (selectedService) precoAtualSelecionado = converterPrecoServico(selectedService.preco);
  } catch { /* O erro de preço é mostrado ao salvar, sem interromper a edição do registro. */ }
  const formatarPreco = (valor) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);

  const save = async (event) => {
    event.preventDefault(); setError(''); setSaving(true);
    try {
      const client = clientes.find((item) => String(item.id) === form.clientId);
      const service = selectedService;
      const legacyClient = appointment && (form.clientId === '__legacy__' || !form.clientId);
      const legacyService = appointment && (
        form.serviceId === '__legacy__' || !form.serviceId
        || (!appointment.serviceId && !serviceChanged)
      );
      const duration = service ? durationMinutes(service) : appointment?.durationMinutes;
      if (!appointment && (!client || !service || !duration)) throw new Error('Selecione um cliente e um serviço com duração cadastrada.');
      if (service && !duration) throw new Error('O serviço selecionado não possui duração cadastrada.');
      if ((!appointment || serviceChanged) && !service) throw new Error('Selecione um serviço válido.');
      const valorContratado = !appointment || serviceChanged
        ? converterPrecoServico(service?.preco)
        : appointment?.valorContratado;
      const oldStartMinutes = Number(appointment?.startTime?.slice(0, 2)) * 60 + Number(appointment?.startTime?.slice(3, 5));
      const oldEndMinutes = Number(appointment?.endTime?.slice(0, 2)) * 60 + Number(appointment?.endTime?.slice(3, 5));
      const legacyDuration = oldEndMinutes - oldStartMinutes;
      const endTime = service
        ? calcularHorarioFinal(form.startTime, duration)
        : form.startTime === appointment?.startTime
          ? appointment.endTime
          : calcularHorarioFinal(form.startTime, duration || legacyDuration);
      const data = {
        date: form.date, startTime: form.startTime, endTime,
        clientId: legacyClient ? appointment.clientId : client?.id,
        client: legacyClient ? appointment.client : client.name,
        serviceId: legacyService ? appointment.serviceId : service?.id,
        service: legacyService ? appointment.service : service.nome,
        durationMinutes: legacyService ? appointment.durationMinutes : duration, status: form.status,
        ...(valorContratado !== undefined ? { valorContratado } : {}),
      };
      if (appointment) await agendamentosService.atualizar(appointment.id, data);
      else await agendamentosService.criar(data);
      await onSaved();
    } catch (saveError) { setError(saveError.message || 'Não foi possível salvar o agendamento.'); }
    finally { setSaving(false); }
  };

  return <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
    <section role="dialog" aria-modal="true" aria-labelledby="agendamento-form-title" style={{ width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem', background: 'var(--color-surface)', borderRadius: 'var(--border-radius-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h2 id="agendamento-form-title" style={{ color: 'var(--color-primary)', marginBottom: '1.25rem' }}>{appointment ? 'Editar agendamento' : 'Novo agendamento'}</h2>
      <form onSubmit={save} style={{ display: 'grid', gap: '1rem' }}>
        <label>Cliente<select required={!appointment} value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} style={fieldStyle}><option value="">Selecione</option>{appointment && form.clientId === '__legacy__' && <option value="__legacy__">Original: {appointment.client}</option>}{clientes.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.phone}</option>)}</select>{appointment && form.clientId === '__legacy__' && <small style={{ color: 'var(--text-secondary)' }}>Cadastro legado sem vínculo; o texto original será mantido.</small>}</label>
        <label>Serviço<select required={!appointment} value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })} style={fieldStyle}><option value="">Selecione</option>{appointment && form.serviceId === '__legacy__' && <option value="__legacy__">Original: {appointment.service}</option>}{servicos.filter((item) => item.status !== 'Inativo' || String(item.id) === String(appointment?.serviceId)).map((item) => <option key={item.id} value={item.id}>{item.nome} · {item.duracao || 'duração não cadastrada'}</option>)}</select>{!appointment && selectedService && <small style={{ display: 'block', color: 'var(--text-secondary)' }}>Preço contratado: {precoAtualSelecionado === null ? 'inválido ou não cadastrado' : formatarPreco(precoAtualSelecionado)}.</small>}{appointment && !serviceChanged && Number.isFinite(Number(appointment.valorContratado)) && <small style={{ display: 'block', color: 'var(--text-secondary)' }}>Preço contratado preservado: {formatarPreco(Number(appointment.valorContratado))}.</small>}{appointment && form.serviceId === '__legacy__' && <small style={{ display: 'block', color: 'var(--text-secondary)' }}>Sem correspondência inequívoca; o serviço original será mantido.</small>}{appointment && !appointment.valorContratado && <small style={{ display: 'block', color: 'var(--text-secondary)' }}>Este agendamento antigo não possui preço contratado registrado. O preço atual não será presumido.</small>}{appointment && serviceChanged && <small style={{ display: 'block', color: 'var(--color-primary)' }}>Ao trocar o serviço, o preço contratado será atualizado para o preço atual de {precoAtualSelecionado === null ? 'valor inválido ou não cadastrado' : formatarPreco(precoAtualSelecionado)}.</small>}</label>
        <label>Data<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} style={fieldStyle} /></label>
        <label>Início<input required type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} style={fieldStyle} /></label>
        <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} style={fieldStyle}><option>Confirmado</option><option>Em andamento</option><option>Concluído</option></select></label>
        {error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{error}</p>}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}><button type="button" onClick={onClose} style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)' }}>Cancelar</button><button disabled={saving} type="submit" style={{ padding: '0.65rem 1.1rem', background: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>{saving ? 'Salvando…' : 'Salvar'}</button></div>
      </form>
    </section>
  </div>;
}

export function Agendamentos() {
  const [searchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [rows, clients, services] = await Promise.all([agendamentosService.listar(), clientesService.listar(), servicosService.listar()]);
      setAppointments(rows); setClientes(clients); setServicos(services);
    } catch (loadError) { setError(loadError.message || 'Não foi possível carregar os agendamentos.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!loading && searchParams.get('novo') === '1') { setEditing(null); setFormOpen(true); }
  }, [loading, searchParams]);

  const cancel = async (appointment) => {
    if (!window.confirm(`Cancelar o agendamento de ${appointment.client} em ${appointment.date} às ${appointment.startTime}?`)) return;
    try { await agendamentosService.cancelar(appointment.id); await load(); }
    catch (cancelError) { setError(cancelError.message || 'Não foi possível cancelar o agendamento.'); }
  };

  const visible = appointments.filter((item) => (!dateFilter || item.date === dateFilter) && (statusFilter === 'Todos' || item.status === statusFilter));
  const th = { padding: '0.9rem 1rem', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.85rem' };
  return <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}><div><h1 style={{ fontSize: '1.75rem', color: 'var(--text-primary)' }}>Agendamentos</h1><p style={{ color: 'var(--text-secondary)' }}>Consulte e gerencie os atendimentos</p></div><button onClick={() => { setEditing(null); setFormOpen(true); }} style={{ padding: '0.7rem 1rem', background: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>+ Novo agendamento</button></header>
    <section style={{ background: 'var(--color-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}><label>Data <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} style={fieldStyle} /></label><label>Status <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={fieldStyle}><option>Todos</option><option>Confirmado</option><option>Em andamento</option><option>Concluído</option><option>Cancelado</option></select></label></div>
      {error && <p role="alert" style={{ padding: '1rem', color: 'var(--color-danger)' }}>{error}</p>}
      {loading ? <p role="status" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando agendamentos…</p> : <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', minWidth: '850px', borderCollapse: 'collapse' }}><thead><tr style={{ background: 'var(--color-background)' }}>{['Cliente', 'Serviço', 'Data', 'Horário', 'Status', 'Ações'].map((item) => <th scope="col" key={item} style={th}>{item}</th>)}</tr></thead><tbody>
        {visible.map((item) => <tr key={item.id} style={{ borderTop: '1px solid var(--border-color)' }}><td style={th}>{item.client}</td><td style={th}>{item.service}</td><td style={th}>{item.date}</td><td style={th}>{item.startTime}–{item.endTime}</td><td style={th}>{item.status}</td><td style={th}><button onClick={() => { setEditing(item); setFormOpen(true); }} style={{ color: 'var(--color-primary)', fontWeight: 600, marginRight: '0.7rem' }}>Editar</button>{item.status !== 'Cancelado' && <button onClick={() => cancel(item)} style={{ color: 'var(--color-danger)', fontWeight: 600 }}>Cancelar</button>}</td></tr>)}
        {!visible.length && <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{appointments.length ? 'Nenhum agendamento corresponde aos filtros.' : 'Nenhum agendamento cadastrado.'}</td></tr>}
      </tbody></table></div>}
    </section>
    {formOpen && <FormAgendamento appointment={editing} clientes={clientes} servicos={servicos} onClose={() => setFormOpen(false)} onSaved={async () => { setFormOpen(false); await load(); }} />}
  </div>;
}
