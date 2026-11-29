import React, { useEffect, useState } from 'react';
import { agendamentosService, clientesService, financeiroService } from '../../data/services/index.js';

function normalizarTexto(value) {
  return String(value ?? '').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function dataLocalIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseDataMovimentacao(value) {
  if (typeof value !== 'string') return null;
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const [, year, month, day] = iso.map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return { year, month };
  }
  const brasileira = value.match(/^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/);
  if (brasileira) {
    const day = Number(brasileira[1]);
    const month = Number(brasileira[2]);
    const year = brasileira[3] ? Number(brasileira[3]) : null;
    const validationYear = year ?? 2000;
    const date = new Date(validationYear, month - 1, day);
    if (date.getFullYear() !== validationYear || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return { year, month };
  }
  return null;
}

function valorNumerico(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string') return null;
  const normalized = value.replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function removerDuplicadosPorId(records) {
  const seen = new Set();
  return records.filter((record) => {
    if (record.id === undefined || record.id === null) return true;
    const id = String(record.id);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function obterReceitaDoMes(movimentacoes, now) {
  const entradas = removerDuplicadosPorId(movimentacoes).filter((movimentacao) => {
    const tipo = movimentacao.tipo ?? movimentacao.type;
    const status = normalizarTexto(movimentacao.status);
    if (tipo !== undefined && tipo !== null && String(tipo).trim()) {
      const ehEntrada = ['entrada', 'receita', 'income'].includes(normalizarTexto(tipo));
      return ehEntrada && (!status || status === 'recebido');
    }
    // No formato atual, movimentações financeiras são recebimentos de serviços.
    return normalizarTexto(movimentacao.status) === 'recebido';
  });

  let total = 0;
  let indeterminada = false;
  for (const entrada of entradas) {
    const data = parseDataMovimentacao(entrada.data);
    if (!data) {
      indeterminada = true;
      continue;
    }
    if (data.month !== now.getMonth() + 1) continue;
    if (data.year === null) {
      indeterminada = true;
      continue;
    }
    if (data.year !== now.getFullYear()) continue;
    const valor = valorNumerico(entrada.valor);
    if (valor === null) indeterminada = true;
    else total += valor;
  }

  return { total, indeterminada };
}

function formatarData(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '')) return data || 'Data não informada';
  const [year, month, day] = data.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR').format(new Date(year, month - 1, day));
}

const cardStyle = {
  backgroundColor: 'var(--color-surface)',
  padding: '1.5rem',
  borderRadius: 'var(--border-radius-md)',
  boxShadow: 'var(--shadow-sm)',
  border: '1px solid var(--border-color)',
};

export function Dashboard() {
  const [dados, setDados] = useState({ clientes: [], agendamentos: [], movimentacoes: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    let ativo = true;
    async function carregarDados() {
      setLoading(true);
      setError('');
      try {
        const [clientes, agendamentos, movimentacoes] = await Promise.all([
          clientesService.listar(),
          agendamentosService.listar(),
          financeiroService.listar(),
        ]);
        if (ativo) setDados({ clientes, agendamentos, movimentacoes });
      } catch (requestError) {
        if (ativo) setError(requestError.message || 'Não foi possível carregar o Dashboard.');
      } finally {
        if (ativo) setLoading(false);
      }
    }
    carregarDados();
    return () => { ativo = false; };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setAgora(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const hoje = dataLocalIso(agora);
  const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;
  const clientesUnicos = removerDuplicadosPorId(dados.clientes);
  const agendamentosAtivos = removerDuplicadosPorId(dados.agendamentos).filter((item) => normalizarTexto(item.status) !== 'cancelado');
  const agendamentosHoje = agendamentosAtivos.filter((item) => item.date === hoje);
  const concluidosNoMes = agendamentosAtivos.filter((item) => normalizarTexto(item.status) === 'concluido' && typeof item.date === 'string' && item.date.startsWith(`${mesAtual}-`));
  const proximos = agendamentosAtivos
    .filter((item) => normalizarTexto(item.status) !== 'concluido' && item.date && item.startTime && `${item.date}T${item.startTime}` >= `${hoje}T${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`)
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
    .slice(0, 5);
  const receita = obterReceitaDoMes(dados.movimentacoes, agora);
  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const dataCabecalho = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(agora);

  const indicadores = [
    { titulo: 'Clientes cadastrados', valor: clientesUnicos.length },
    { titulo: 'Agendamentos de hoje', valor: agendamentosHoje.length },
    { titulo: 'Atendimentos concluídos no mês', valor: concluidosNoMes.length },
    { titulo: 'Receita do mês', valor: receita.indeterminada ? '—' : moeda.format(receita.total), detalhe: receita.indeterminada ? 'Dados de data ou valor insuficientes para confirmar o total.' : 'Entradas recebidas no período.' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Resumo atualizado da sua atividade.</p>
        </div>
        <time dateTime={agora.toISOString()} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500, textTransform: 'capitalize' }}>{dataCabecalho}</time>
      </header>

      {loading && <p role="status" style={{ ...cardStyle, color: 'var(--text-secondary)', textAlign: 'center' }}>Carregando indicadores…</p>}
      {!loading && error && <div role="alert" style={{ ...cardStyle, backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>{error}</div>}

      {!loading && !error && <>
        <section aria-label="Indicadores principais" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1.25rem' }}>
          {indicadores.map((indicador) => (
            <article key={indicador.titulo} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '0.8rem', minWidth: 0 }}>
              <h2 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{indicador.titulo}</h2>
              <strong style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{indicador.valor}</strong>
              {indicador.detalhe && <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{indicador.detalhe}</p>}
            </article>
          ))}
        </section>

        <section aria-labelledby="proximos-title" style={cardStyle}>
          <h2 id="proximos-title" style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Próximos agendamentos</h2>
          {proximos.length === 0 ? (
            <p style={{ padding: '1rem 0', color: 'var(--text-secondary)' }}>Não há próximos agendamentos.</p>
          ) : proximos.map((item, index) => (
            <article key={item.id ?? `${item.date}-${item.startTime}-${index}`} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', alignItems: 'center', gap: '0.75rem 1rem', padding: '1rem 0', borderBottom: index < proximos.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
              <div><span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Cliente</span><strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.client || item.name || 'Cliente não informado'}</strong></div>
              <div><span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Serviço</span><span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.service || 'Serviço não informado'}</span></div>
              <div><span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Data</span><span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{formatarData(item.date)}</span></div>
              <div><span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Horário</span><span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.startTime}{item.endTime ? ` – ${item.endTime}` : ''}</span></div>
              <span style={{ justifySelf: 'start', backgroundColor: 'var(--color-background)', color: 'var(--color-primary)', padding: '0.25rem 0.6rem', borderRadius: 'var(--border-radius-sm)', fontSize: '0.75rem', fontWeight: 600 }}>{item.status || 'Sem status'}</span>
            </article>
          ))}
        </section>
      </>}
    </div>
  );
}
