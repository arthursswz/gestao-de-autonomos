import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { clientesService } from '../../data/services/clientesService.js';
import { agendamentosService } from '../../data/services/agendamentosService.js';
import { ClienteForm } from './Clientes.jsx';

export function ClienteDetalhe() {
  const { id } = useParams();
  const [cliente, setCliente] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ultimoAtendimento, setUltimoAtendimento] = useState('');
  const [historico, setHistorico] = useState([]);
  const [formAberto, setFormAberto] = useState(false);

  const carregarCliente = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [resultado, agendamentos, clientes] = await Promise.all([
        clientesService.buscarPorId(id),
        agendamentosService.listar(),
        clientesService.listar(),
      ]);
      setCliente(resultado);
      if (!resultado) {
        setUltimoAtendimento('');
        setHistorico([]);
        return;
      }

      const nomeNormalizado = (nome) => (nome || '').trim().toLocaleLowerCase('pt-BR');
      const correspondenciasNome = clientes.filter((item) => nomeNormalizado(item.name) === nomeNormalizado(resultado.name));
      const nomeInequivoco = correspondenciasNome.length === 1 && String(correspondenciasNome[0].id) === String(resultado.id);
      const concluidos = agendamentos.filter((agendamento) => {
        if ((agendamento.status || '').trim().toLocaleLowerCase('pt-BR') !== 'concluído') return false;
        if (agendamento.clientId !== undefined && agendamento.clientId !== null) {
          return String(agendamento.clientId) === String(resultado.id);
        }
        return nomeInequivoco && nomeNormalizado(agendamento.client) === nomeNormalizado(resultado.name);
      });
      concluidos.sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`));
      setHistorico(concluidos);
      const dataMaisRecente = concluidos[0]?.date;
      if (dataMaisRecente && /^\d{4}-\d{2}-\d{2}$/.test(dataMaisRecente)) {
        const [ano, mes, dia] = dataMaisRecente.split('-').map(Number);
        setUltimoAtendimento(new Intl.DateTimeFormat('pt-BR').format(new Date(ano, mes - 1, dia)));
      } else {
        setUltimoAtendimento('');
      }
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível carregar o cliente.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { carregarCliente(); }, [carregarCliente]);

  const initials = (cliente?.name ?? '').trim().split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  const formatarData = (data) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '')) return data || 'Data não informada';
    const [ano, mes, dia] = data.split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR').format(new Date(ano, mes - 1, dia));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
      <div><Link to="/admin/clientes" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}><span aria-hidden="true">←</span> Voltar</Link></div>

      {loading && <p role="status" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando cliente…</p>}
      {!loading && error && <div role="alert" style={{ padding: '1rem 1.25rem', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--border-radius-md)' }}>{error}</div>}
      {!loading && !error && !cliente && <section style={{ padding: '2rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', textAlign: 'center' }}><h1 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '0.5rem' }}>Cliente não encontrado</h1><p style={{ color: 'var(--text-secondary)' }}>O cadastro solicitado não existe ou foi removido.</p></section>}

      {!loading && !error && cliente && (
        <>
          <section style={{ backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
            <div style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div aria-hidden="true" style={{ width: '64px', height: '64px', flex: '0 0 64px', borderRadius: '50%', backgroundColor: 'var(--color-secondary)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700 }}>{initials}</div>
                <div>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>{cliente.name}</h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{cliente.phone}</p>
                </div>
              </div>
              <button onClick={() => setFormAberto(true)} style={{ padding: '0.6rem 1.5rem', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600, fontSize: '0.9rem' }}>Editar</button>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
              <div><span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Status</span><strong style={{ color: 'var(--text-primary)' }}>{cliente.status || 'Ativa'}</strong></div>
              <div><span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Telefone</span><strong style={{ color: 'var(--text-primary)' }}>{cliente.phone || '—'}</strong></div>
              <div><span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Último atendimento</span><strong style={{ color: 'var(--text-primary)' }}>{ultimoAtendimento || 'Nenhum registro'}</strong></div>
            </div>
          </section>

          <section aria-labelledby="historico-title" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <h2 id="historico-title" style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.35rem' }}>Histórico de atendimentos</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Atendimentos concluídos deste cliente.</p>
            </div>
            {historico.length === 0 ? (
              <div style={{ padding: '1.5rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', color: 'var(--text-secondary)' }}>
                Ainda não há atendimentos concluídos para este cliente.
              </div>
            ) : historico.map((atendimento, index) => (
              <article key={atendimento.id ?? `${atendimento.date}-${atendimento.startTime}-${index}`} style={{ padding: '1.25rem 1.5rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                  <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '0.3rem' }}>Serviço</span><strong style={{ color: 'var(--text-primary)' }}>{atendimento.service || 'Serviço não informado'}</strong></div>
                  <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '0.3rem' }}>Data</span><strong style={{ color: 'var(--text-primary)' }}>{formatarData(atendimento.date)}</strong></div>
                  <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '0.3rem' }}>Horário</span><strong style={{ color: 'var(--text-primary)' }}>{atendimento.startTime || '—'}{atendimento.endTime ? ` – ${atendimento.endTime}` : ''}</strong></div>
                  <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '0.3rem' }}>Status</span><strong style={{ color: 'var(--color-primary)' }}>{atendimento.status}</strong></div>
                </div>
                <details style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
                  <summary style={{ color: 'var(--color-primary)', fontWeight: 600, cursor: 'pointer' }}>Observações do atendimento</summary>
                  <p style={{ color: atendimento.notes?.trim() ? 'var(--text-primary)' : 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginTop: '0.75rem', whiteSpace: 'pre-wrap' }}>
                    {atendimento.notes?.trim() || 'Sem observações registradas.'}
                  </p>
                </details>
              </article>
            ))}
          </section>
        </>
      )}
      {formAberto && cliente && <ClienteForm cliente={cliente} onClose={() => setFormAberto(false)} onSaved={async () => { setFormAberto(false); await carregarCliente(); }} />}
    </div>
  );
}
