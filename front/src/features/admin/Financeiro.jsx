import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { financeiroService, metasFinanceirasService } from '../../data/services/index.js';
import { handleDialogKeyDown } from '../../components/accessibleDialog.js';

const periodos = ['Hoje', 'Semana', 'Mês', 'Personalizado', 'Todos'];
const cardStyle = {
  backgroundColor: 'var(--color-surface)',
  padding: '1.5rem',
  borderRadius: 'var(--border-radius-md)',
  boxShadow: 'var(--shadow-sm)',
  border: '1px solid var(--border-color)',
};
const inputStyle = {
  width: '100%',
  padding: '0.7rem 0.8rem',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--border-radius-sm)',
  backgroundColor: 'var(--color-surface)',
  color: 'var(--text-primary)',
  font: 'inherit',
};

function normalizarTexto(value) {
  return String(value ?? '').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function dataLocalIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseData(value) {
  if (typeof value !== 'string') return null;
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const [, year, month, day] = iso.map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return { iso: value, complete: true };
  }
  const br = value.match(/^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/);
  if (!br) return null;
  const day = Number(br[1]);
  const month = Number(br[2]);
  const year = br[3] ? Number(br[3]) : null;
  const validationYear = year ?? 2000;
  const date = new Date(validationYear, month - 1, day);
  if (date.getFullYear() !== validationYear || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return { iso: year ? `${year}-${br[2]}-${br[1]}` : null, complete: year !== null, day, month };
}

function paraInputDate(value) {
  const parsed = parseData(value);
  return parsed?.complete ? parsed.iso : '';
}

function valorNumerico(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string') return null;
  const normalized = value.replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.');
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function moeda(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function formatarData(value) {
  const parsed = parseData(value);
  if (!parsed?.complete) return value || 'Data não informada';
  const [year, month, day] = parsed.iso.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR').format(new Date(year, month - 1, day));
}

function obterTipo(movimentacao) {
  const tipo = normalizarTexto(movimentacao.tipo ?? movimentacao.type);
  if (['entrada', 'receita', 'income'].includes(tipo)) return 'Entrada';
  if (['saida', 'despesa', 'expense'].includes(tipo)) return 'Saída';
  // Os registros legados da coleção representam pagamentos de serviços a clientes.
  if (movimentacao.cliente || movimentacao.servico) return 'Entrada';
  return 'Não informado';
}

function obterDescricao(movimentacao) {
  if (movimentacao.descricao) return movimentacao.descricao;
  return [movimentacao.servico, movimentacao.cliente].filter(Boolean).join(' · ') || 'Sem descrição';
}

function obterIntervalo(periodo, now, inicio, fim) {
  const hoje = dataLocalIso(now);
  if (periodo === 'Todos') return { start: null, end: null };
  if (periodo === 'Hoje') return { start: hoje, end: hoje };
  if (periodo === 'Semana') {
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    return { start: dataLocalIso(monday), end: dataLocalIso(sunday) };
  }
  if (periodo === 'Mês') {
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { start: dataLocalIso(first), end: dataLocalIso(last) };
  }
  return { start: inicio, end: fim };
}

function dataPodePertencerAoIntervalo(value, range) {
  const parsed = parseData(value);
  if (!parsed) return true;
  if (parsed.complete) return parsed.iso >= range.start && parsed.iso <= range.end;
  const startYear = Number(range.start.slice(0, 4));
  const endYear = Number(range.end.slice(0, 4));
  for (let year = startYear - 1; year <= endYear + 1; year += 1) {
    const candidate = `${year}-${String(parsed.month).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}`;
    if (candidate >= range.start && candidate <= range.end) return true;
  }
  return false;
}

function deduplicarPorId(records) {
  const ids = new Set();
  return records.filter((item) => {
    if (item.id === undefined || item.id === null) return true;
    const id = String(item.id);
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  });
}

function estadoFinanceiro(movimentacao) {
  const status = normalizarTexto(movimentacao.status);
  const tipo = obterTipo(movimentacao);
  if (tipo === 'Entrada') return status === 'recebido';
  if (tipo === 'Saída') return status === 'pago' || status === 'paga';
  return false;
}

function formularioVazio(now) {
  return { descricao: '', tipo: 'Entrada', valor: '', categoria: '', data: dataLocalIso(now), status: 'Pendente' };
}

export function Financeiro() {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [periodoAtivo, setPeriodoAtivo] = useState('Mês');
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [registroEditado, setRegistroEditado] = useState(null);
  const [form, setForm] = useState(() => formularioVazio(new Date()));
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [agora, setAgora] = useState(() => new Date());
  const [competenciaMeta, setCompetenciaMeta] = useState(() => {
    const hoje = new Date();
    return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;
  });
  const [metaMensal, setMetaMensal] = useState(null);
  const [metaValor, setMetaValor] = useState('');
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaSaving, setMetaSaving] = useState(false);
  const [metaEditing, setMetaEditing] = useState(false);
  const [metaError, setMetaError] = useState('');
  const [metaLoadError, setMetaLoadError] = useState('');
  const [metaSuccess, setMetaSuccess] = useState('');
  const [metaRetry, setMetaRetry] = useState(0);
  const metaSavingRef = useRef(false);

  const carregarMovimentacoes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setMovimentacoes(await financeiroService.listar());
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível carregar as movimentações.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregarMovimentacoes(); }, [carregarMovimentacoes]);
  useEffect(() => {
    let ativo = true;
    setMetaLoading(true);
    setMetaError('');
    setMetaLoadError('');
    setMetaSuccess('');
    setMetaEditing(false);
    setMetaMensal(null);
    setMetaValor('');
    metasFinanceirasService.buscarPorCompetencia(competenciaMeta).then((meta) => {
      if (!ativo) return;
      setMetaMensal(meta);
      setMetaValor(meta ? String(meta.valorMeta) : '');
    }).catch((requestError) => {
      if (ativo) setMetaLoadError(requestError.message || 'Não foi possível carregar a meta mensal.');
    }).finally(() => {
      if (ativo) setMetaLoading(false);
    });
    return () => { ativo = false; };
  }, [competenciaMeta, metaRetry]);
  useEffect(() => {
    const timer = window.setInterval(() => setAgora(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const intervalo = obterIntervalo(periodoAtivo, agora, dataInicio, dataFim);
  const intervaloValido = intervalo.start === null || (intervalo.start && intervalo.end && intervalo.start <= intervalo.end);
  const registrosUnicos = useMemo(() => deduplicarPorId(movimentacoes), [movimentacoes]);
  const registrosDoPeriodo = useMemo(() => {
    if (periodoAtivo === 'Todos') return registrosUnicos;
    if (!intervaloValido) return [];
    return registrosUnicos.filter((item) => {
      const parsed = parseData(item.data);
      return parsed?.complete && parsed.iso >= intervalo.start && parsed.iso <= intervalo.end;
    });
  }, [intervalo.end, intervalo.start, intervaloValido, periodoAtivo, registrosUnicos]);
  const movimentacoesAmbiguas = useMemo(() => {
    if (periodoAtivo === 'Todos' || !intervaloValido) return [];
    return registrosUnicos.filter((item) => !parseData(item.data)?.complete && dataPodePertencerAoIntervalo(item.data, intervalo));
  }, [intervalo, intervaloValido, periodoAtivo, registrosUnicos]);

  const resumo = useMemo(() => {
    let entradas = 0;
    let saidas = 0;
    let entradaAmbigua = false;
    let saidaAmbigua = false;
    for (const item of registrosDoPeriodo) {
      if (!estadoFinanceiro(item)) continue;
      const valor = valorNumerico(item.valor);
      if (valor === null) {
        if (obterTipo(item) === 'Entrada') entradaAmbigua = true;
        if (obterTipo(item) === 'Saída') saidaAmbigua = true;
      } else if (obterTipo(item) === 'Entrada') entradas += valor;
      else if (obterTipo(item) === 'Saída') saidas += valor;
    }
    for (const item of movimentacoesAmbiguas) {
      if (!estadoFinanceiro(item)) continue;
      if (obterTipo(item) === 'Entrada') entradaAmbigua = true;
      if (obterTipo(item) === 'Saída') saidaAmbigua = true;
    }
    return {
      entradas: entradaAmbigua ? null : entradas,
      saidas: saidaAmbigua ? null : saidas,
      saldo: entradaAmbigua || saidaAmbigua ? null : entradas - saidas,
    };
  }, [movimentacoesAmbiguas, registrosDoPeriodo]);

  const listaFiltrada = registrosDoPeriodo
    .filter((item) => filtroTipo === 'Todos' || obterTipo(item) === filtroTipo)
    .sort((a, b) => String(b.data ?? '').localeCompare(String(a.data ?? '')) || String(b.id ?? '').localeCompare(String(a.id ?? '')));

  function abrirNovo() {
    setRegistroEditado(null);
    setForm(formularioVazio(agora));
    setFormError('');
    setModalAberto(true);
  }

  function abrirEdicao(item) {
    setRegistroEditado(item);
    setForm({
      descricao: obterDescricao(item) === 'Sem descrição' ? '' : obterDescricao(item),
      tipo: obterTipo(item) === 'Não informado' ? 'Entrada' : obterTipo(item),
      valor: valorNumerico(item.valor) ?? '',
      categoria: item.categoria ?? '',
      data: paraInputDate(item.data),
      status: item.status || (obterTipo(item) === 'Saída' ? 'Pendente' : 'Pendente'),
    });
    setFormError('');
    setModalAberto(true);
  }

  function atualizarTipo(tipo) {
    setForm((current) => ({ ...current, tipo, status: tipo === 'Entrada' ? 'Pendente' : 'Pendente' }));
  }

  async function salvar(event) {
    event.preventDefault();
    setFormError('');
    const valor = Number(String(form.valor).replace(',', '.'));
    if (!form.descricao.trim() || !form.categoria.trim() || !Number.isFinite(valor) || valor <= 0) {
      setFormError('Preencha descrição, categoria e um valor maior que zero.');
      return;
    }
    if (!form.data && !registroEditado) {
      setFormError('Informe a data da movimentação.');
      return;
    }
    if (periodoAtivo === 'Personalizado' && form.data && !/^\d{4}-\d{2}-\d{2}$/.test(form.data)) {
      setFormError('Informe uma data válida.');
      return;
    }
    const statusPermitidos = form.tipo === 'Entrada' ? ['Recebido', 'Pendente'] : ['Pago', 'Pendente'];
    if (!statusPermitidos.includes(form.status)) {
      setFormError('Selecione um status válido para o tipo da movimentação.');
      return;
    }

    const data = {
      descricao: form.descricao.trim(),
      tipo: form.tipo,
      valor,
      categoria: form.categoria.trim(),
      data: form.data || registroEditado?.data,
      status: form.status,
    };
    setSaving(true);
    try {
      if (registroEditado) await financeiroService.atualizar(registroEditado.id, data);
      else await financeiroService.criar(data);
      setModalAberto(false);
      await carregarMovimentacoes();
    } catch (requestError) {
      setFormError(requestError.message || 'Não foi possível salvar a movimentação.');
    } finally {
      setSaving(false);
    }
  }

  async function salvarMeta(event) {
    event.preventDefault();
    if (metaSavingRef.current) return;
    setMetaError('');
    setMetaSuccess('');
    const valorMeta = Number(String(metaValor).trim().replace(',', '.'));
    if (!Number.isFinite(valorMeta) || valorMeta <= 0) {
      setMetaError('Informe um valor de meta maior que zero.');
      return;
    }

    metaSavingRef.current = true;
    setMetaSaving(true);
    try {
      const salva = metaMensal
        ? await metasFinanceirasService.atualizar(metaMensal.id, { valorMeta })
        : await metasFinanceirasService.criar({ competencia: competenciaMeta, valorMeta });
      setMetaMensal(salva);
      setMetaValor(String(salva.valorMeta));
      setMetaEditing(false);
      setMetaSuccess(metaMensal ? 'Meta mensal atualizada com sucesso.' : 'Meta mensal cadastrada com sucesso.');
    } catch (requestError) {
      setMetaError(requestError.message || 'Não foi possível salvar a meta mensal.');
    } finally {
      metaSavingRef.current = false;
      setMetaSaving(false);
    }
  }

  function cancelarEdicaoMeta() {
    setMetaValor(metaMensal ? String(metaMensal.valorMeta) : '');
    setMetaEditing(false);
    setMetaError('');
  }

  async function excluir(item) {
    const descricao = obterDescricao(item);
    if (!window.confirm(`Excluir a movimentação "${descricao}"? Essa ação não pode ser desfeita.`)) return;
    setError('');
    try {
      await financeiroService.excluir(item.id);
      await carregarMovimentacoes();
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível excluir a movimentação.');
    }
  }

  function badgeStatus(status) {
    const normalized = normalizarTexto(status);
    if (normalized === 'recebido' || normalized === 'pago' || normalized === 'paga') return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
    if (normalized === 'pendente') return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' };
    return { bg: 'var(--color-background)', color: 'var(--text-secondary)' };
  }

  const periodoLabel = periodoAtivo === 'Personalizado' && dataInicio && dataFim
    ? `${formatarData(dataInicio)} – ${formatarData(dataFim)}`
    : periodoAtivo === 'Todos' ? 'Todo o histórico' : periodoAtivo === 'Mês' ? 'Mês atual' : periodoAtivo;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Financeiro</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Acompanhe entradas, saídas e movimentações.</p>
        </div>
        <button type="button" onClick={abrirNovo} style={{ padding: '0.7rem 1rem', backgroundColor: 'var(--color-primary)', color: '#fff', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>Nova movimentação</button>
      </header>

      <section aria-labelledby="meta-mensal-title" style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 id="meta-mensal-title" style={{ fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: 600 }}>Meta financeira mensal</h2>
            <p style={{ marginTop: '0.3rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Defina um objetivo de valores recebidos para cada competência. A meta não é uma movimentação financeira.</p>
          </div>
          <label style={{ minWidth: '180px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Competência
            <input type="month" value={competenciaMeta} disabled={metaSaving} onChange={(event) => setCompetenciaMeta(event.target.value)} style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }} />
          </label>
        </header>

        {metaLoading && <p role="status" style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Carregando meta da competência…</p>}
        {!metaLoading && metaLoadError && <div role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', color: 'var(--color-danger)', fontSize: '0.88rem' }}>
          <span>{metaLoadError}</span>
          <button type="button" onClick={() => setMetaRetry((current) => current + 1)} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Tentar novamente</button>
        </div>}

        {!metaLoading && !metaLoadError && metaMensal && !metaEditing && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span style={{ display: 'block', marginBottom: '0.25rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Valor definido para {competenciaMeta}</span>
            <strong style={{ color: 'var(--color-primary)', fontSize: '1.5rem' }}>{moeda(metaMensal.valorMeta)}</strong>
          </div>
          <button type="button" onClick={() => { setMetaValor(String(metaMensal.valorMeta)); setMetaError(''); setMetaSuccess(''); setMetaEditing(true); }} style={{ padding: '0.65rem 1rem', color: '#fff', backgroundColor: 'var(--color-primary)', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>Editar meta</button>
        </div>}

        {!metaLoading && !metaLoadError && (!metaMensal || metaEditing) && <form onSubmit={salvarMeta} style={{ display: 'grid', gap: '0.85rem' }}>
          {!metaMensal && <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Ainda não há meta cadastrada para esta competência.</p>}
          <label style={{ maxWidth: '320px', color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>
            Valor da meta (R$) *
            <input required type="number" min="0.01" step="0.01" value={metaValor} onChange={(event) => setMetaValor(event.target.value)} style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }} />
          </label>
          {metaError && <p role="alert" style={{ color: 'var(--color-danger)', fontSize: '0.88rem' }}>{metaError}</p>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <button type="submit" disabled={metaSaving} style={{ padding: '0.65rem 1rem', color: '#fff', backgroundColor: 'var(--color-primary)', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>{metaSaving ? 'Salvando…' : metaMensal ? 'Salvar alterações' : 'Definir meta'}</button>
            {metaMensal && <button type="button" disabled={metaSaving} onClick={cancelarEdicaoMeta} style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)' }}>Cancelar edição</button>}
          </div>
        </form>}
        {metaSuccess && !metaLoading && <p role="status" style={{ color: 'var(--color-success)', fontSize: '0.88rem' }}>{metaSuccess}</p>}
      </section>

      <section aria-label="Filtros financeiros" style={{ ...cardStyle, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div role="group" aria-label="Período" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {periodos.map((periodo) => <button key={periodo} type="button" aria-pressed={periodoAtivo === periodo} onClick={() => setPeriodoAtivo(periodo)} style={{ padding: '0.5rem 0.8rem', backgroundColor: periodoAtivo === periodo ? 'var(--color-primary)' : 'transparent', color: periodoAtivo === periodo ? '#fff' : 'var(--text-secondary)', borderRadius: 'var(--border-radius-sm)', fontSize: '0.85rem', fontWeight: 500 }}>{periodo}</button>)}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Tipo
          <select value={filtroTipo} onChange={(event) => setFiltroTipo(event.target.value)} style={{ ...inputStyle, width: 'auto', minWidth: '135px', padding: '0.55rem' }}>
            <option>Todos</option><option>Entrada</option><option>Saída</option>
          </select>
        </label>
        {periodoAtivo === 'Personalizado' && <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
          <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>De <input type="date" value={dataInicio} onChange={(event) => setDataInicio(event.target.value)} style={{ ...inputStyle, width: 'auto', marginLeft: '0.35rem' }} /></label>
          <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Até <input type="date" value={dataFim} onChange={(event) => setDataFim(event.target.value)} style={{ ...inputStyle, width: 'auto', marginLeft: '0.35rem' }} /></label>
        </div>}
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Período: {periodoLabel}</p>
      </section>

      {loading && <p role="status" style={{ ...cardStyle, color: 'var(--text-secondary)', textAlign: 'center' }}>Carregando movimentações…</p>}
      {!loading && error && <div role="alert" style={{ ...cardStyle, backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>{error}</div>}

      {!loading && !error && <>
        <section aria-label="Resumo financeiro" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '1rem' }}>
          {[
            { label: 'Saldo', value: resumo.saldo, color: 'var(--color-primary)', note: 'Entradas recebidas menos saídas pagas' },
            { label: 'Total de entradas recebidas', value: resumo.entradas, color: 'var(--color-success)' },
            { label: 'Total de saídas pagas', value: resumo.saidas, color: 'var(--color-danger)' },
          ].map((item) => <article key={item.label} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h2 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</h2>
            <strong style={{ fontSize: '1.6rem', color: item.color }}>{item.value === null ? '—' : moeda(item.value)}</strong>
            {item.note && <span style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>{item.note}</span>}
          </article>)}
        </section>

        {movimentacoesAmbiguas.length > 0 && periodoAtivo !== 'Todos' && <p role="status" style={{ ...cardStyle, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Há movimentações com datas incompletas que podem pertencer a este período. Elas não foram atribuídas a uma data; consulte “Todos” para ver os registros originais.</p>}
        {periodoAtivo === 'Personalizado' && !intervaloValido && <p role="alert" style={{ ...cardStyle, color: 'var(--color-warning)' }}>Informe um intervalo válido, com as duas datas e a data inicial anterior à final.</p>}

        <section aria-labelledby="movimentacoes-title" style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h2 id="movimentacoes-title" style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>Movimentações</h2>
          </div>
          {listaFiltrada.length === 0 ? <p style={{ padding: '1.5rem', color: 'var(--text-secondary)' }}>Nenhuma movimentação encontrada para os filtros selecionados.</p> : <div style={{ display: 'flex', flexDirection: 'column', padding: '0 1.5rem' }}>
            {listaFiltrada.map((item, index) => {
              const tipo = obterTipo(item);
              const tipoEntrada = tipo === 'Entrada';
              const status = item.status || 'Não informado';
              const badge = badgeStatus(status);
              const valor = valorNumerico(item.valor);
              return <article key={item.id ?? `${item.data}-${index}`} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', alignItems: 'center', gap: '0.75rem 1rem', padding: '1rem 0', borderBottom: index < listaFiltrada.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.72rem', marginBottom: '0.2rem' }}>Descrição</span><strong style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{obterDescricao(item)}</strong></div>
                <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.72rem', marginBottom: '0.2rem' }}>Categoria</span><span style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>{item.categoria || 'Não informada'}</span></div>
                <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.72rem', marginBottom: '0.2rem' }}>Data</span><span style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>{formatarData(item.data)}</span></div>
                <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.72rem', marginBottom: '0.2rem' }}>Tipo</span><strong style={{ color: tipoEntrada ? 'var(--color-success)' : tipo === 'Saída' ? 'var(--color-danger)' : 'var(--text-secondary)', fontSize: '0.88rem' }}>{tipo}</strong></div>
                <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.72rem', marginBottom: '0.2rem' }}>Valor</span><strong style={{ color: tipoEntrada ? 'var(--color-success)' : 'var(--color-danger)', fontSize: '0.9rem' }}>{tipo === 'Saída' ? '− ' : '+ '}{valor === null ? String(item.valor ?? '—') : moeda(valor)}</strong></div>
                <div><span style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.72rem', marginBottom: '0.2rem' }}>Status</span><span style={{ display: 'inline-block', backgroundColor: badge.bg, color: badge.color, padding: '0.2rem 0.55rem', borderRadius: 'var(--border-radius-sm)', fontSize: '0.75rem', fontWeight: 600 }}>{status}</span></div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" onClick={() => abrirEdicao(item)} aria-label={`Editar ${obterDescricao(item)}`} style={{ color: 'var(--color-primary)', fontWeight: 600, padding: '0.4rem' }}>Editar</button>
                  <button type="button" onClick={() => excluir(item)} aria-label={`Excluir ${obterDescricao(item)}`} style={{ color: 'var(--color-danger)', fontWeight: 600, padding: '0.4rem' }}>Excluir</button>
                </div>
              </article>;
            })}
          </div>}
        </section>
      </>}

      {modalAberto && <div role="presentation" onKeyDown={(event) => { if (event.key === 'Escape' && !saving) handleDialogKeyDown(event, () => setModalAberto(false)); else if (event.key === 'Tab') handleDialogKeyDown(event, () => setModalAberto(false)); }} onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setModalAberto(false); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backgroundColor: 'rgba(0,0,0,0.45)' }}>
        <section role="dialog" aria-modal="true" aria-labelledby="form-title" style={{ width: 'min(100%, 560px)', maxHeight: '90vh', overflowY: 'auto', ...cardStyle }}>
          <h2 id="form-title" style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem' }}>{registroEditado ? 'Editar movimentação' : 'Nova movimentação'}</h2>
          <form onSubmit={salvar} style={{ display: 'grid', gap: '1rem' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>Descrição *<input required maxLength="120" value={form.descricao} onChange={(event) => setForm({ ...form, descricao: event.target.value })} style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }} /></label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>Tipo *<select value={form.tipo} onChange={(event) => atualizarTipo(event.target.value)} style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }}><option>Entrada</option><option>Saída</option></select></label>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>Valor (R$) *<input required type="number" min="0.01" step="0.01" value={form.valor} onChange={(event) => setForm({ ...form, valor: event.target.value })} style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }} /></label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>Categoria *<input required maxLength="80" value={form.categoria} onChange={(event) => setForm({ ...form, categoria: event.target.value })} placeholder="Ex.: Atendimento, materiais" style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }} /></label>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>Data{!registroEditado && ' *'}<input required={!registroEditado} type="date" value={form.data} onChange={(event) => setForm({ ...form, data: event.target.value })} style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }} />{registroEditado && !form.data && <small style={{ display: 'block', marginTop: '0.3rem', color: 'var(--text-secondary)' }}>O registro original não contém ano; sem uma nova data, o valor legado será mantido.</small>}</label>
            </div>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500 }}>Status *<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} style={{ ...inputStyle, display: 'block', marginTop: '0.35rem' }}>{form.tipo === 'Entrada' ? <><option>Pendente</option><option>Recebido</option></> : <><option>Pendente</option><option>Pago</option></>}</select></label>
            {formError && <p role="alert" style={{ color: 'var(--color-danger)', fontSize: '0.88rem' }}>{formError}</p>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.25rem' }}>
              <button type="button" disabled={saving} onClick={() => setModalAberto(false)} style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)' }}>Cancelar</button>
              <button type="submit" disabled={saving} style={{ padding: '0.65rem 1rem', color: '#fff', backgroundColor: 'var(--color-primary)', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>{saving ? 'Salvando…' : 'Salvar movimentação'}</button>
            </div>
          </form>
        </section>
      </div>}
    </div>
  );
}
