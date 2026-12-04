import { useCallback, useEffect, useState } from 'react';
import { agendamentosService } from '../../data/services/agendamentosService.js';

const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const emptyDays = () => weekdays.map((_, dayOfWeek) => ({ dayOfWeek, enabled: false, startTime: '', endTime: '', breakStart: '', breakEnd: '' }));

export function Configuracoes() {
  const [days, setDays] = useState(emptyDays);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const rows = await agendamentosService.disponibilidade.obter();
      const byDay = new Map(rows.map((row) => [row.dayOfWeek, row]));
      setDays(emptyDays().map((day) => {
        const row = byDay.get(day.dayOfWeek);
        return row ? { ...day, ...row, enabled: true, breakStart: row.breakStart || '', breakEnd: row.breakEnd || '' } : day;
      }));
      setLoaded(true);
    } catch (requestError) { setError(requestError.message || 'Não foi possível carregar a disponibilidade.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const update = (dayOfWeek, changes) => setDays((current) => current.map((day) => day.dayOfWeek === dayOfWeek ? { ...day, ...changes } : day));
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError(''); setSuccess('');
    try {
      const payload = days.filter((day) => day.enabled).map(({ dayOfWeek, startTime, endTime, breakStart, breakEnd }) => ({ dayOfWeek, startTime, endTime, breakStart: breakStart || null, breakEnd: breakEnd || null }));
      await agendamentosService.disponibilidade.configurar(payload);
      setSuccess('Disponibilidade salva.');
      await load();
    } catch (requestError) { setError(requestError.message || 'Não foi possível salvar a disponibilidade.'); }
    finally { setSaving(false); }
  };

  return <div className="admin-page">
    <header className="admin-page-header"><div><p className="admin-eyebrow">ADMINISTRAÇÃO</p><h1>Configurações</h1><p>Defina os dias e horários em que sua agenda aceita atendimentos.</p></div></header>
    <section className="admin-panel availability-panel" aria-labelledby="availability-title">
      <div className="admin-panel-heading"><div><h2 id="availability-title">Disponibilidade semanal</h2><p>Esses horários são usados para oferecer opções de agendamento.</p></div></div>
      {loading ? <p className="admin-status" role="status">Carregando disponibilidade…</p> : !loaded ? <div className="admin-status" role="alert"><p>{error}</p><button className="admin-button admin-button-primary" type="button" onClick={load}>Tentar novamente</button></div> : <form onSubmit={save}>
        <div className="availability-list">{days.map((day) => <fieldset key={day.dayOfWeek} className={`availability-row${day.enabled ? ' is-enabled' : ''}`}>
          <label className="availability-day"><input type="checkbox" checked={day.enabled} onChange={(event) => update(day.dayOfWeek, { enabled: event.target.checked })} /><span>{weekdays[day.dayOfWeek]}</span></label>
          {day.enabled ? <div className="availability-fields">
            <label>Início<input aria-label={`${weekdays[day.dayOfWeek]}: início`} type="time" required value={day.startTime} onChange={(event) => update(day.dayOfWeek, { startTime: event.target.value })} /></label>
            <label>Fim<input aria-label={`${weekdays[day.dayOfWeek]}: fim`} type="time" required value={day.endTime} onChange={(event) => update(day.dayOfWeek, { endTime: event.target.value })} /></label>
            <label>Início do intervalo<input aria-label={`${weekdays[day.dayOfWeek]}: início do intervalo`} type="time" value={day.breakStart} onChange={(event) => update(day.dayOfWeek, { breakStart: event.target.value })} /></label>
            <label>Fim do intervalo<input aria-label={`${weekdays[day.dayOfWeek]}: fim do intervalo`} type="time" value={day.breakEnd} onChange={(event) => update(day.dayOfWeek, { breakEnd: event.target.value })} /></label>
          </div> : <span className="availability-closed">Sem atendimentos</span>}
        </fieldset>)}</div>
        {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
        {success && <p className="admin-alert admin-alert-success" role="status">{success}</p>}
        <div className="availability-actions"><button className="admin-button admin-button-primary" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar disponibilidade'}</button></div>
      </form>}
    </section>
  </div>;
}
