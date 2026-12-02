import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { agendamentosService, calcularHorarioFinal, converterPrecoServico } from '../../data/services/agendamentosService.js';
import { clientesService } from '../../data/services/clientesService.js';
import { servicosService } from '../../data/services/servicosService.js';

const durationMinutes = (service) => {
  const duration = service?.duracaoMinutos ?? Number(service?.duracao?.match(/\d+/)?.[0]);
  return Number.isInteger(Number(duration)) && Number(duration) > 0 ? Number(duration) : null;
};
const normalizePhone = (phone) => (phone || '').replace(/\D/g, '');
const todayISO = () => { const today = new Date(); return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`; };
const inputStyle = { width: '100%', padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--color-background)', color: 'var(--text-primary)' };

export function Agendamento() {
  const [step, setStep] = useState(1);
  const [services, setServices] = useState([]);
  const [clients, setClients] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [times, setTimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([servicosService.listar(), clientesService.listar()])
      .then(([serviceRecords, clientRecords]) => {
        if (!active) return;
        setServices(serviceRecords.filter((item) => item.status !== 'Inativo'));
        setClients(clientRecords);
      })
      .catch((loadError) => { if (active) setError(loadError.message || 'Não foi possível carregar os dados do agendamento.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const service = services.find((item) => String(item.id) === serviceId);
  const duration = durationMinutes(service);
  const contractedPrice = useMemo(() => {
    if (!service) return { value: null, error: '' };
    try { return { value: converterPrecoServico(service.preco), error: '' }; }
    catch (priceError) { return { value: null, error: priceError.message }; }
  }, [service]);
  const formatPrice = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  const matchingClient = useMemo(() => {
    const normalized = normalizePhone(phone);
    return normalized.length >= 8 ? clients.find((item) => normalizePhone(item.phone) === normalized) : null;
  }, [clients, phone]);

  useEffect(() => {
    let active = true;
    if (!date || !duration) { setTimes([]); setTime(''); return undefined; }
    setLoadingTimes(true);
    agendamentosService.disponibilidade.horariosLivres(date, duration)
      .then((available) => { if (active) { setTimes(available); setTime((current) => available.includes(current) ? current : ''); } })
      .catch((loadError) => { if (active) setError(loadError.message || 'Não foi possível consultar os horários.'); })
      .finally(() => { if (active) setLoadingTimes(false); });
    return () => { active = false; };
  }, [date, duration]);

  const confirmBooking = async () => {
    setError(''); setSaving(true);
    try {
      if (!service || !duration || !contractedPrice.value || !date || !time || !name.trim() || !normalizePhone(phone)) {
        throw new Error(contractedPrice.error || 'Preencha os dados obrigatórios do agendamento.');
      }
      const endTime = calcularHorarioFinal(time, duration);
      const availableTimes = await agendamentosService.disponibilidade.horariosLivres(date, duration);
      if (!availableTimes.includes(time)) throw new Error('Esse horário acabou de ficar indisponível. Escolha outro horário.');
      const currentClients = await clientesService.listar();
      const client = currentClients.find((item) => normalizePhone(item.phone) === normalizePhone(phone))
        ?? await clientesService.criar({ name: name.trim(), phone: phone.trim(), status: 'Ativa' });
      await agendamentosService.criar({
        date, startTime: time, endTime, clientId: client.id, client: client.name,
        serviceId: service.id, service: service.nome, durationMinutes: duration,
        valorContratado: contractedPrice.value, status: 'Confirmado', notes: notes.trim(),
      });
      setName(client.name);
      setStep(4);
    } catch (saveError) { setError(saveError.message || 'Não foi possível confirmar o agendamento.'); }
    finally { setSaving(false); }
  };

  const next = () => { setError(''); setStep((current) => Math.min(3, current + 1)); };
  const previous = () => { setError(''); setStep((current) => Math.max(1, current - 1)); };
  const selectedDate = date ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)) : '';

  return <div style={{ minHeight: 'calc(100vh - 80px)', backgroundColor: 'var(--color-background)', display: 'flex', justifyContent: 'center', padding: '2rem 1rem' }}>
    <div style={{ width: '100%', maxWidth: '600px', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1.5rem 2rem', backgroundColor: 'var(--color-primary)', color: 'white', textAlign: 'center' }}><h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Agendar horário</h2><div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', fontSize: '0.85rem' }}><span style={{ fontWeight: step === 1 ? 700 : 400 }}>1. Serviço</span> › <span style={{ fontWeight: step === 2 ? 700 : 400 }}>2. Data e horário</span> › <span style={{ fontWeight: step >= 3 ? 700 : 400 }}>3. Dados</span></div></div>
      <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {loading && <p role="status" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando serviços…</p>}
        {!loading && step === 1 && <><h3 style={{ textAlign: 'center', color: 'var(--text-primary)' }}>Escolha um serviço</h3>{services.map((item) => <button type="button" key={item.id} onClick={() => setServiceId(String(item.id))} style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', gap: '1rem', textAlign: 'left', borderRadius: 'var(--border-radius-md)', border: serviceId === String(item.id) ? '2px solid var(--color-primary)' : '1px solid var(--border-color)', backgroundColor: serviceId === String(item.id) ? 'var(--color-background)' : 'var(--color-surface)' }}><span><strong style={{ color: 'var(--text-primary)' }}>{item.nome}</strong><br /><small style={{ color: 'var(--text-secondary)' }}>{item.duracao || 'Duração não cadastrada'}</small></span><strong style={{ color: 'var(--color-primary)' }}>{item.preco}</strong></button>)}{service && contractedPrice.error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{contractedPrice.error}</p>}</>}
        {!loading && step === 2 && <><h3 style={{ textAlign: 'center', color: 'var(--text-primary)' }}>Escolha data e horário</h3><label style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Data<input type="date" min={todayISO()} value={date} onChange={(event) => setDate(event.target.value)} style={inputStyle} /></label><div><p style={{ marginBottom: '0.6rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Horários disponíveis</p>{loadingTimes ? <p role="status">Consultando horários…</p> : times.length ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>{times.map((item) => <button type="button" key={item} onClick={() => setTime(item)} style={{ padding: '0.6rem 1rem', borderRadius: 'var(--border-radius-sm)', border: time === item ? '2px solid var(--color-primary)' : '1px solid var(--border-color)', backgroundColor: time === item ? 'var(--color-primary)' : 'var(--color-surface)', color: time === item ? 'white' : 'var(--text-primary)', fontWeight: 600 }}>{item}</button>)}</div> : <p style={{ color: 'var(--text-secondary)' }}>{date ? 'Não há horários disponíveis para essa data e duração.' : 'Selecione uma data.'}</p>}</div></>}
        {!loading && step === 3 && <><h3 style={{ textAlign: 'center', color: 'var(--text-primary)' }}>Seus dados</h3><label style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Nome completo *<input required value={name} onChange={(event) => setName(event.target.value)} style={inputStyle} /></label><label style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Telefone *<input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="(00) 00000-0000" style={inputStyle} /></label>{matchingClient && <p style={{ color: 'var(--color-success)' }}>Encontramos seu cadastro: {matchingClient.name}. Ele será reutilizado.</p>}<label style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Observações<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows="3" style={inputStyle} /></label><div style={{ padding: '1rem', backgroundColor: 'var(--color-background)', borderRadius: 'var(--border-radius-md)', color: 'var(--text-secondary)' }}><strong style={{ color: 'var(--text-primary)' }}>{service?.nome}</strong><br />{selectedDate} às {time} · {duration} min · término às {duration ? calcularHorarioFinal(time, duration) : '—'}<br /><strong style={{ color: 'var(--text-primary)' }}>Pre&#231;o contratado: {contractedPrice.value === null ? '--' : formatPrice(contractedPrice.value)}</strong></div></>}
        {step === 4 && <div style={{ textAlign: 'center', padding: '2rem 0' }}><div style={{ color: 'var(--color-success)', fontSize: '3rem' }}>✓</div><h2 style={{ color: 'var(--text-primary)' }}>Agendamento confirmado</h2><p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>{name}, seu atendimento de {service?.nome} foi salvo para {selectedDate} às {time}.</p><p style={{ color: 'var(--text-secondary)' }}>Término às {duration ? calcularHorarioFinal(time, duration) : ''}.</p><Link to="/" style={{ display: 'inline-block', marginTop: '1.5rem', color: 'var(--color-primary)', fontWeight: 600 }}>Voltar ao início</Link></div>}
        {error && <p role="alert" style={{ padding: '0.75rem', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--border-radius-sm)' }}>{error}</p>}
      </div>
      {step < 4 && <div style={{ padding: '1.25rem 2rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', backgroundColor: 'var(--color-background)' }}>{step > 1 ? <button type="button" onClick={previous} style={{ padding: '0.7rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Voltar</button> : <Link to="/" style={{ padding: '0.7rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Cancelar</Link>}{step < 3 ? <button type="button" disabled={loading || (step === 1 && (!serviceId || !duration || !contractedPrice.value)) || (step === 2 && (!date || !time || loadingTimes))} onClick={next} style={{ padding: '0.7rem 1.5rem', background: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600, opacity: loading ? 0.6 : 1 }}>Próximo</button> : <button type="button" disabled={saving} onClick={confirmBooking} style={{ padding: '0.7rem 1.5rem', background: 'var(--color-success)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>{saving ? 'Salvando…' : 'Confirmar agendamento'}</button>}</div>}
    </div>
  </div>;
}
