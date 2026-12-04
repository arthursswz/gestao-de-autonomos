import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FormAgendamento } from './Agendamentos.jsx';
import { clientesService } from '../../data/services/clientesService.js';
import { servicosService } from '../../data/services/servicosService.js';
import { agendamentosService } from '../../data/services/agendamentosService.js';

const HOUR_START = 8;
const HOUR_END = 19;
const HOUR_HEIGHT = 68;
const DAY_HEIGHT = (HOUR_END - HOUR_START) * HOUR_HEIGHT;
const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromISODate(value) {
  const [year, month, day] = (value || '').split('-').map(Number);
  return year && month && day ? new Date(year, month - 1, day) : null;
}

function addDays(date, count) {
  const next = new Date(date);
  next.setDate(next.getDate() + count);
  return next;
}

function addMonths(date, count) {
  const day = date.getDate();
  const next = new Date(date.getFullYear(), date.getMonth() + count, 1);
  next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
  return next;
}

function startOfWeek(date) {
  const monday = new Date(date);
  const offset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - offset);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function timeToMinutes(value) {
  const match = typeof value === 'string' && value.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
}

function getStatusColor(status) {
  const normalized = (status || '').toLocaleLowerCase('pt-BR');
  if (normalized.includes('cancel')) return { color: 'var(--color-danger)', background: 'var(--color-danger-bg)' };
  if (normalized.includes('conclu')) return { color: 'var(--color-success)', background: 'var(--color-success-bg)' };
  if (normalized.includes('andamento')) return { color: 'var(--color-warning)', background: 'var(--color-warning-bg)' };
  if (normalized.includes('bloque')) return { color: 'var(--text-secondary)', background: 'var(--color-secondary)' };
  return { color: 'var(--color-primary)', background: 'var(--color-secondary)' };
}

function layoutOverlaps(appointments) {
  const sorted = [...appointments].sort((a, b) => (timeToMinutes(a.startTime) ?? 0) - (timeToMinutes(b.startTime) ?? 0));
  const result = [];
  let group = [];
  let groupEnd = -1;

  const finishGroup = () => {
    const laneEnds = [];
    group.forEach((appointment) => {
      const start = timeToMinutes(appointment.startTime) ?? HOUR_START * 60;
      const end = timeToMinutes(appointment.endTime) ?? start + 30;
      let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
      if (lane === -1) lane = laneEnds.length;
      laneEnds[lane] = end;
      result.push({ appointment, lane, laneCount: Math.max(1, laneEnds.length) });
    });
    const groupLaneCount = Math.max(1, laneEnds.length);
    for (let index = result.length - group.length; index < result.length; index += 1) {
      result[index].laneCount = groupLaneCount;
    }
    group = [];
    groupEnd = -1;
  };

  sorted.forEach((appointment) => {
    const start = timeToMinutes(appointment.startTime) ?? HOUR_START * 60;
    const end = timeToMinutes(appointment.endTime) ?? start + 30;
    if (group.length && start >= groupEnd) finishGroup();
    group.push(appointment);
    groupEnd = Math.max(groupEnd, end);
  });
  if (group.length) finishGroup();
  return result;
}

function getEventStyle(appointment, layout) {
  const start = timeToMinutes(appointment.startTime) ?? HOUR_START * 60;
  const end = timeToMinutes(appointment.endTime) ?? start + 30;
  const top = Math.max(0, start - HOUR_START * 60) / 60 * HOUR_HEIGHT;
  const bottom = Math.min(HOUR_END * 60, Math.max(start + 30, end));
  const height = Math.max(34, (bottom - Math.max(start, HOUR_START * 60)) / 60 * HOUR_HEIGHT - 3);
  const statusColor = getStatusColor(appointment.status);
  return {
    position: 'absolute', top: `${top}px`, height: `${height}px`,
    left: `calc(${layout.lane * 100 / layout.laneCount}% + 3px)`,
    width: `calc(${100 / layout.laneCount}% - 6px)`,
    overflow: 'hidden', padding: '0.4rem 0.5rem', borderRadius: '5px',
    borderLeft: `3px solid ${statusColor.color}`, backgroundColor: statusColor.background,
    color: 'var(--text-primary)', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  };
}

const timeLabelStyle = { height: `${HOUR_HEIGHT}px`, padding: '0.25rem 0.6rem 0 0', color: 'var(--text-secondary)', fontSize: '0.8rem', textAlign: 'right', borderTop: '1px solid var(--border-color)' };
const timelineBackground = 'repeating-linear-gradient(to bottom, var(--border-color) 0, var(--border-color) 1px, transparent 1px, transparent 68px)';

export function Agenda() {
  const [view, setView] = useState('day');
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [clients, setClients] = useState([]);
  const [services, setServices] = useState([]);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setAppointments(await agendamentosService.listar());
    } catch (loadError) {
      setError(loadError.message || 'Não foi possível carregar os agendamentos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  const openNewAppointment = async () => {
    setError('');
    try {
      const [clientRecords, serviceRecords] = await Promise.all([clientesService.listar(), servicosService.listarAdmin()]);
      setClients(clientRecords);
      setServices(serviceRecords);
      setFormOpen(true);
    } catch (loadError) {
      setError(loadError.message || 'Não foi possível abrir o formulário de agendamento.');
    }
  };

  const handleAppointmentSaved = async () => {
    setFormOpen(false);
    await loadAppointments();
  };

  const selectedISO = toISODate(selectedDate);
  const dailyAppointments = useMemo(() => appointments
    .filter((appointment) => appointment.date === selectedISO)
    .sort((a, b) => (timeToMinutes(a.startTime) ?? 0) - (timeToMinutes(b.startTime) ?? 0)), [appointments, selectedISO]);

  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(startOfWeek(selectedDate), index)), [selectedDate]);
  const weekISOSet = useMemo(() => new Set(weekDays.map(toISODate)), [weekDays]);
  const weekAppointments = useMemo(() => appointments.filter((appointment) => weekISOSet.has(appointment.date)), [appointments, weekISOSet]);
  const monthStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  const calendarStart = startOfWeek(monthStart);
  const calendarDays = Array.from({ length: 42 }, (_, index) => addDays(calendarStart, index));
  const monthAppointments = useMemo(() => appointments.filter((appointment) => {
    const date = fromISODate(appointment.date);
    return date && date.getFullYear() === selectedDate.getFullYear() && date.getMonth() === selectedDate.getMonth();
  }), [appointments, selectedDate]);
  const appointmentsByDate = useMemo(() => monthAppointments.reduce((result, appointment) => {
    result[appointment.date] = (result[appointment.date] || 0) + 1;
    return result;
  }, {}), [monthAppointments]);

  const navigate = (direction) => {
    setSelectedDate((date) => view === 'day' ? addDays(date, direction) : view === 'week' ? addDays(date, direction * 7) : addMonths(date, direction));
  };
  const goToday = () => setSelectedDate(new Date());
  const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate);
  const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(selectedDate);
  const weekLabel = `${new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(weekDays[0])} – ${new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(weekDays[6])}`;
  const periodLabel = view === 'day' ? longDate : view === 'week' ? weekLabel : monthLabel;

  const renderEvents = (items, compact = false) => layoutOverlaps(items).map(({ appointment, ...layout }) => (
    <article key={appointment.id} style={getEventStyle(appointment, layout)} title={`${appointment.startTime}–${appointment.endTime} · ${appointment.client} · ${appointment.service} · ${appointment.status}`}>
      <div style={{ fontSize: compact ? '0.68rem' : '0.78rem', fontWeight: 700, marginBottom: '0.15rem' }}>{appointment.startTime}–{appointment.endTime}</div>
      <div style={{ fontSize: compact ? '0.72rem' : '0.9rem', fontWeight: 700, lineHeight: 1.2 }}>{appointment.client}</div>
      <div style={{ fontSize: compact ? '0.68rem' : '0.8rem', lineHeight: 1.2 }}>{appointment.service} · {appointment.status}</div>
    </article>
  ));

  const renderDayTimeline = (items) => (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', minWidth: '440px' }}>
        <div aria-hidden="true" style={{ width: '58px', flex: '0 0 58px' }}>{Array.from({ length: HOUR_END - HOUR_START }, (_, index) => <div key={index} style={timeLabelStyle}>{String(HOUR_START + index).padStart(2, '0')}:00</div>)}</div>
        <div style={{ position: 'relative', flex: 1, height: `${DAY_HEIGHT}px`, backgroundImage: timelineBackground, borderLeft: '1px solid var(--border-color)' }}>{renderEvents(items, false)}</div>
      </div>
    </div>
  );

  const renderWeek = () => (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ minWidth: '900px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '58px repeat(7, minmax(110px, 1fr))', borderBottom: '1px solid var(--border-color)' }}>
          <div />
          {weekDays.map((date, index) => <div key={toISODate(date)} style={{ padding: '0.75rem 0.35rem', textAlign: 'center', borderLeft: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>{WEEKDAYS[index]}<br /><span style={{ color: toISODate(date) === selectedISO ? 'var(--color-primary)' : 'var(--text-primary)', fontSize: '1rem' }}>{date.getDate()}</span></div>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '58px repeat(7, minmax(110px, 1fr))' }}>
          <div aria-hidden="true">{Array.from({ length: HOUR_END - HOUR_START }, (_, index) => <div key={index} style={timeLabelStyle}>{String(HOUR_START + index).padStart(2, '0')}:00</div>)}</div>
          {weekDays.map((date) => {
            const dayISO = toISODate(date);
            const items = weekAppointments.filter((appointment) => appointment.date === dayISO);
            return <div key={dayISO} style={{ position: 'relative', height: `${DAY_HEIGHT}px`, backgroundImage: timelineBackground, borderLeft: '1px solid var(--border-color)' }}>{renderEvents(items, true)}</div>;
          })}
        </div>
      </div>
    </div>
  );

  const selectedDayAppointments = appointments.filter((appointment) => appointment.date === selectedISO).sort((a, b) => (timeToMinutes(a.startTime) ?? 0) - (timeToMinutes(b.startTime) ?? 0));
  const legendItems = [
    { label: 'Confirmado', color: 'var(--color-primary)' },
    { label: 'Em andamento', color: 'var(--color-warning)' },
    { label: 'Concluído', color: 'var(--color-success)' },
    { label: 'Cancelado', color: 'var(--color-danger)' },
    { label: 'Bloqueio', color: 'var(--text-secondary)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', minWidth: 0 }}>
      <header>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Agenda</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Visualize, gerencie e organize seus atendimentos</p>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-start' }}>
        <section style={{ flex: '1 1 600px', minWidth: 0, backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '0.75rem', minWidth: 0, flexWrap: 'wrap' }}>
              <button type="button" aria-label="Período anterior" onClick={() => navigate(-1)} style={{ padding: '0.5rem', color: 'var(--text-secondary)', fontSize: '1.1rem' }}>‹</button>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', minWidth: '190px', textAlign: 'center', textTransform: 'capitalize' }}>{periodLabel}</h2>
              <button type="button" aria-label="Próximo período" onClick={() => navigate(1)} style={{ padding: '0.5rem', color: 'var(--text-secondary)', fontSize: '1.1rem' }}>›</button>
              <button type="button" onClick={goToday} style={{ padding: '0.45rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.82rem' }}>Hoje</button>
            </div>
            <div className="agenda-view-toggle" role="group" aria-label="Visualização da agenda" style={{ display: 'flex', backgroundColor: 'var(--color-background)', borderRadius: 'var(--border-radius-sm)', padding: '0.25rem' }}>
              {[['day', 'Dia'], ['week', 'Semana'], ['month', 'Mês']].map(([key, label]) => <button type="button" key={key} aria-pressed={view === key} onClick={() => setView(key)} style={{ padding: '0.45rem 0.85rem', backgroundColor: view === key ? 'var(--color-primary)' : 'transparent', color: view === key ? 'white' : 'var(--text-secondary)', borderRadius: '4px', fontWeight: 500, fontSize: '0.85rem' }}>{label}</button>)}
            </div>
          </div>

          {loading && <p role="status" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando agendamentos…</p>}
          {!loading && error && <div role="alert" style={{ padding: '1.25rem', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--border-radius-sm)' }}><p>{error}</p><button type="button" onClick={loadAppointments} style={{ marginTop: '0.75rem', color: 'var(--color-primary)', fontWeight: 700 }}>Tentar novamente</button></div>}

          {!loading && !error && view === 'day' && <>{renderDayTimeline(dailyAppointments)}{!dailyAppointments.length && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Não há atendimentos neste dia.</p>}</>}

          {!loading && !error && view === 'week' && <>{renderWeek()}{!weekAppointments.length && <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Não há atendimentos nesta semana.</p>}</>}

          {!loading && !error && view === 'month' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', borderTop: '1px solid var(--border-color)', borderLeft: '1px solid var(--border-color)' }}>
                {WEEKDAYS.map((day) => <div key={day} style={{ padding: '0.65rem 0.2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 700, borderRight: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>{day}</div>)}
                {calendarDays.map((date) => {
                  const iso = toISODate(date);
                  const inMonth = date.getMonth() === selectedDate.getMonth();
                  const isSelected = iso === selectedISO;
                  const count = appointmentsByDate[iso] || 0;
                  return <button type="button" key={iso} onClick={() => setSelectedDate(date)} aria-label={`${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(date)}${count ? `, ${count} atendimentos` : ', sem atendimentos'}`} aria-pressed={isSelected} style={{ minHeight: '76px', padding: '0.45rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', color: inMonth ? 'var(--text-primary)' : 'var(--text-muted)', backgroundColor: isSelected ? 'var(--color-secondary)' : 'var(--color-surface)', border: 0, borderRight: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', fontWeight: isSelected ? 700 : 400 }}>
                    <span>{date.getDate()}</span>
                    {count > 0 && <span aria-hidden="true" style={{ minWidth: '20px', padding: '0.1rem 0.3rem', borderRadius: '10px', backgroundColor: 'var(--color-primary)', color: 'white', fontSize: '0.68rem', fontWeight: 700 }}>{count}</span>}
                  </button>;
                })}
              </div>
              <section aria-live="polite" style={{ padding: '1rem', backgroundColor: 'var(--color-background)', borderRadius: 'var(--border-radius-sm)' }}>
                <h3 style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '0.75rem', textTransform: 'capitalize' }}>{longDate}</h3>
                {selectedDayAppointments.length ? <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>{selectedDayAppointments.map((appointment) => <div key={appointment.id} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem 1rem', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.88rem' }}><strong style={{ color: 'var(--color-primary)' }}>{appointment.startTime}–{appointment.endTime}</strong><span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{appointment.client}</span><span>{appointment.service}</span><span>{appointment.status}</span></div>)}</div> : <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Não há atendimentos neste dia.</p>}
              </section>
              {!monthAppointments.length && <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Não há atendimentos neste mês.</p>}
            </>
          )}
        </section>

        <aside style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1rem' }}>Criar agendamento</h3>
            <button type="button" onClick={openNewAppointment} style={{ width: '100%', padding: '0.8rem', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}><span aria-hidden="true">+</span> Novo agendamento</button>
          </div>
          <div style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Legenda</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>{legendItems.map((legend) => <div key={legend.label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><span aria-hidden="true" style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: legend.color }} /><span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{legend.label}</span></div>)}</div>
          </div>
        </aside>
      </div>
      {formOpen && <FormAgendamento clientes={clients} servicos={services} onClose={() => setFormOpen(false)} onSaved={handleAppointmentSaved} />}
    </div>
  );
}
