import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { agendamentosService, clientesService, financeiroService, metasFinanceirasService, servicosService } from '../../data/services/index.js';
import { calcularAtendimentosPorServico, calcularResumoFinanceiro, calcularSeriesFinanceiras, dadosReceitaConfiaveisParaMeta, formatarMoeda, obterIntervaloFinanceiro } from './dashboardMetrics.js';
import { GraficoFinanceiro, GraficoServicos } from './DashboardCharts.jsx';

const periodos = ['Hoje', 'Semana', 'Mês', 'Personalizado', 'Todos'];

function normalizarTexto(value) {
  return String(value ?? '').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function dataLocalIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatarData(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '')) return data || 'Data não informada';
  const [year, month, day] = data.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR').format(new Date(year, month - 1, day));
}

function formatarCompetencia(competencia) {
  const [year, month] = competencia.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1));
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

const cardStyle = {
  backgroundColor: 'var(--color-surface)',
  padding: '1.5rem',
  borderRadius: 'var(--border-radius-md)',
  boxShadow: 'var(--shadow-sm)',
  border: '1px solid var(--border-color)',
};

function IconeIndicador({ tipo, cor }) {
  const desenhos = {
    clientes: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    agenda: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    concluidos: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="m8 15 2 2 5-5" /></>,
    receita: <><path d="M3 8.5A3.5 3.5 0 0 1 6.5 5H21v14H6.5A3.5 3.5 0 0 1 3 15.5z" /><path d="M3 9h18m-9-7v6m-3-3 3 3 3-3m3 8h.01" /></>,
    despesa: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6m-6 3h6m-3 2v4m-2-2 2 2 2-2" /></>,
    saldo: <><path d="M12 3v18m-8 0h16M7 7h10M7 7l-4 7h8L7 7zm10 0-4 7h8l-4-7z" /></>,
  };

  return <span aria-hidden="true" className={`dashboard-kpi-icon ${cor}`}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{desenhos[tipo]}</svg>
  </span>;
}

function estiloStatus(status) {
  const normalized = normalizarTexto(status);
  if (normalized === 'confirmado') return 'confirmado';
  if (normalized === 'em andamento') return 'andamento';
  if (normalized === 'concluido') return 'concluido';
  return 'neutro';
}

export function Dashboard() {
  const [dados, setDados] = useState({ clientes: [], agendamentos: [], movimentacoes: [], servicos: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [catalogoLoading, setCatalogoLoading] = useState(true);
  const [catalogoError, setCatalogoError] = useState('');
  const [agora, setAgora] = useState(() => new Date());
  const [periodoAtivo, setPeriodoAtivo] = useState('Mês');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [statusAgenda, setStatusAgenda] = useState('Todos');
  const [metaMensal, setMetaMensal] = useState(null);
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaError, setMetaError] = useState('');
  const [metaRetry, setMetaRetry] = useState(0);

  useEffect(() => {
    let ativo = true;
    async function carregarDados() {
      setLoading(true);
      setError('');
      setCatalogoLoading(true);
      setCatalogoError('');
      servicosService.listar().then((servicos) => {
        if (ativo) setDados((current) => ({ ...current, servicos }));
      }).catch((requestError) => {
        if (ativo) setCatalogoError(requestError.message || 'Não foi possível carregar o catálogo de serviços.');
      }).finally(() => {
        if (ativo) setCatalogoLoading(false);
      });
      try {
        const [clientes, agendamentos, movimentacoes] = await Promise.all([
          clientesService.listar(),
          agendamentosService.listar(),
          financeiroService.listar(),
        ]);
        if (ativo) setDados((current) => ({ ...current, clientes, agendamentos, movimentacoes }));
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

  useEffect(() => {
    let ativo = true;
    setMetaLoading(true);
    setMetaError('');
    setMetaMensal(null);
    metasFinanceirasService.buscarPorCompetencia(mesAtual).then((meta) => {
      if (!ativo) return;
      if (meta && (typeof meta.valorMeta !== 'number' || !Number.isFinite(meta.valorMeta) || meta.valorMeta <= 0)) {
        setMetaError('A meta salva para esta competência possui um valor inválido.');
        return;
      }
      setMetaMensal(meta);
    }).catch((requestError) => {
      if (ativo) setMetaError(requestError.message || 'Não foi possível carregar a meta mensal.');
    }).finally(() => {
      if (ativo) setMetaLoading(false);
    });
    return () => { ativo = false; };
  }, [mesAtual, metaRetry]);

  const clientesUnicos = removerDuplicadosPorId(dados.clientes);
  const agendamentosAtivos = removerDuplicadosPorId(dados.agendamentos).filter((item) => normalizarTexto(item.status) !== 'cancelado');
  const agendamentosHoje = agendamentosAtivos.filter((item) => item.date === hoje);
  const concluidosNoMes = agendamentosAtivos.filter((item) => normalizarTexto(item.status) === 'concluido' && typeof item.date === 'string' && item.date.startsWith(`${mesAtual}-`));
  const proximosTodos = agendamentosAtivos
    .filter((item) => normalizarTexto(item.status) !== 'concluido' && item.date && item.startTime && `${item.date}T${item.startTime}` >= `${hoje}T${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`)
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
  const proximoAtendimento = proximosTodos[0] ?? null;
  const statusDisponiveis = [...new Set(proximosTodos.map((item) => item.status).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const proximos = proximosTodos
    .filter((item) => item !== proximoAtendimento)
    .filter((item) => statusAgenda === 'Todos' || item.status === statusAgenda)
    .slice(0, 5);

  const intervaloFinanceiro = obterIntervaloFinanceiro(periodoAtivo, agora, dataInicio, dataFim);
  const resumoFinanceiro = calcularResumoFinanceiro(dados.movimentacoes, intervaloFinanceiro);
  const intervaloMetaMensal = obterIntervaloFinanceiro('Mês', agora);
  const resumoMetaMensal = calcularResumoFinanceiro(dados.movimentacoes, intervaloMetaMensal);
  const receitaMetaConfiavel = typeof resumoMetaMensal.receitas === 'number'
    && Number.isFinite(resumoMetaMensal.receitas)
    && dadosReceitaConfiaveisParaMeta(dados.movimentacoes, intervaloMetaMensal);
  const receitaMeta = receitaMetaConfiavel ? resumoMetaMensal.receitas : null;
  const percentualCalculado = metaMensal && receitaMeta !== null ? (receitaMeta / metaMensal.valorMeta) * 100 : null;
  const percentualMeta = Number.isFinite(percentualCalculado) ? percentualCalculado : null;
  const restanteCalculado = metaMensal && receitaMeta !== null ? metaMensal.valorMeta - receitaMeta : null;
  const restanteMeta = percentualMeta !== null && Number.isFinite(restanteCalculado) ? Math.max(restanteCalculado, 0) : null;
  const seriesFinanceiras = calcularSeriesFinanceiras(dados.movimentacoes, intervaloFinanceiro, periodoAtivo);
  const atendimentosPorServico = calcularAtendimentosPorServico(dados.agendamentos, dados.servicos, intervaloFinanceiro);
  const periodoLabel = periodoAtivo === 'Personalizado' && dataInicio && dataFim
    ? `${formatarData(dataInicio)} – ${formatarData(dataFim)}`
    : periodoAtivo === 'Mês' ? 'Mês atual' : periodoAtivo === 'Todos' ? 'Todo o histórico' : periodoAtivo;
  const dataCabecalho = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(agora);

  const indicadoresFinanceiros = [
    { titulo: 'Atendimentos concluídos', valor: concluidosNoMes.length, detalhe: 'Mês atual', formato: 'quantidade', icon: 'concluidos', iconColor: 'success' },
    { titulo: 'Receitas recebidas', valor: resumoFinanceiro.receitas, detalhe: periodoLabel, formato: 'moeda', icon: 'receita', iconColor: 'wine' },
    { titulo: 'Despesas pagas', valor: resumoFinanceiro.despesas, detalhe: periodoLabel, formato: 'moeda', icon: 'despesa', iconColor: 'wine' },
    { titulo: 'Saldo financeiro', valor: resumoFinanceiro.saldo, detalhe: periodoLabel, formato: 'moeda', icon: 'saldo', iconColor: 'wine' },
  ];

  return (
    <div className="dashboard-page" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
      <style>{`
        .dashboard-kpi-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1.15rem; }
        .dashboard-kpi-card { background:var(--color-surface); border:1px solid var(--border-color); border-radius:var(--border-radius-md); box-shadow:var(--shadow-sm); padding:1.15rem 1.25rem; display:flex; flex-direction:column; gap:.85rem; min-width:0; }
        .dashboard-kpi-top { display:flex; align-items:center; justify-content:space-between; }
        .dashboard-kpi-icon { display:grid; place-items:center; box-sizing:border-box; width:32px; height:32px; flex:0 0 32px; padding:0; border-radius:var(--border-radius-sm); line-height:0; }
        .dashboard-kpi-icon svg { display:block; width:18px; height:18px; flex:none; margin:0; padding:0; }
        .dashboard-kpi-icon.wine { background:var(--color-secondary); color:var(--color-primary); }
        .dashboard-kpi-icon.success { background:var(--color-success-bg); color:var(--color-success); }
        .dashboard-kpi-label { margin-bottom:.25rem; color:var(--text-muted); font-size:.76rem; font-weight:600; letter-spacing:.045em; text-transform:uppercase; }
        .dashboard-kpi-value { display:block; color:var(--text-primary); font-size:clamp(1.35rem,2.2vw,1.65rem); font-weight:700; line-height:1.15; letter-spacing:-.025em; overflow-wrap:anywhere; }
        .dashboard-region { display:grid; gap:1rem; min-width:0; padding:1.15rem; border-radius:var(--border-radius-lg); background:var(--color-secondary); }
        .dashboard-region-title { color:var(--color-primary); font-size:1.05rem; font-weight:700; }
        .dashboard-operational-header { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:1rem; }
        .dashboard-operational-header h1 { color:var(--text-primary); font-size:1.75rem; font-weight:700; }
        .dashboard-greeting { margin-bottom:.2rem; color:var(--color-primary); font-size:.9rem; font-weight:600; }
        .dashboard-header-date { margin-top:.35rem; color:var(--text-secondary); font-size:.86rem; }
        .dashboard-header-actions { display:flex; align-items:center; flex-wrap:wrap; gap:.8rem; }
        .dashboard-today-count { display:flex; align-items:center; gap:.5rem; padding:.6rem .8rem; border-radius:var(--border-radius-md); background:var(--color-secondary); color:var(--color-primary); }
        .dashboard-today-count span { font-size:.8rem; }
        .dashboard-today-count strong { font-size:1.1rem; }
        .dashboard-quick-actions { display:flex; align-items:center; flex-wrap:wrap; gap:.45rem; }
        .dashboard-quick-actions a,.dashboard-next-empty a { padding:.62rem .8rem; border-radius:var(--border-radius-sm); background:var(--color-primary); color:var(--text-inverse); font-size:.8rem; font-weight:600; }
        .dashboard-highlights { display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); align-items:stretch; gap:1rem; min-width:0; }
        .dashboard-next-card { display:flex; flex-direction:column; align-items:flex-start; gap:.7rem; min-width:0; padding:1.4rem; border-radius:var(--border-radius-md); background:linear-gradient(145deg,var(--color-primary),var(--color-primary-hover)); color:var(--text-inverse); }
        .dashboard-next-card-heading { display:flex; justify-content:space-between; align-items:center; width:100%; gap:1rem; }
        .dashboard-next-card-heading p { color:rgba(255,255,255,.78); font-size:.78rem; }
        .dashboard-next-card-heading h2 { margin-top:.2rem; color:var(--text-inverse); font-size:1.05rem; }
        .dashboard-next-icon { display:grid; place-items:center; width:2rem; height:2rem; border-radius:50%; background:rgba(255,255,255,.13); }
        .dashboard-next-time { font-size:clamp(1.6rem,3vw,2.15rem); line-height:1.1; }
        .dashboard-next-date { color:rgba(255,255,255,.82); font-size:.84rem; }
        .dashboard-next-details { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); width:100%; gap:.75rem; margin-top:.2rem; }
        .dashboard-next-details dt { color:rgba(255,255,255,.72); font-size:.72rem; }
        .dashboard-next-details dd { margin-top:.2rem; color:var(--text-inverse); font-size:.9rem; font-weight:600; overflow-wrap:anywhere; }
        .dashboard-next-empty { display:grid; gap:.9rem; color:rgba(255,255,255,.86); font-size:.88rem; }
        .dashboard-next-empty a { justify-self:start; background:var(--color-secondary); color:var(--color-primary); }
        .dashboard-hero-goal { display:flex; flex-direction:column; gap:1rem; min-width:0; padding:1.35rem; border:1px solid var(--border-color); border-radius:var(--border-radius-md); background:var(--color-surface); }
        .dashboard-section-heading { display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:.7rem; }
        .dashboard-section-heading h2 { color:var(--text-primary); font-size:1.05rem; font-weight:700; }
        .dashboard-section-heading p { margin-top:.2rem; color:var(--text-secondary); font-size:.8rem; line-height:1.4; }
        .dashboard-period-badge-light { border-color:var(--border-color); background:var(--color-surface); color:var(--text-secondary); }
        .dashboard-period-filters.dashboard-period-filters-light button { color:var(--text-secondary); }
        .dashboard-period-filters.dashboard-period-filters-light button[aria-pressed="true"] { background:var(--color-primary); color:var(--text-inverse); }
        .dashboard-period-filters-light button:focus-visible,.dashboard-quick-actions a:focus-visible,.dashboard-next-empty a:focus-visible { outline:2px solid var(--color-primary); outline-offset:2px; }
        .dashboard-date-filters { align-items:center; }
        .dashboard-date-filters label { color:var(--text-secondary); font-size:.8rem; }
        .dashboard-date-filters input { display:block; margin-top:.3rem; padding:.5rem .6rem; border:1px solid var(--border-color); border-radius:var(--border-radius-sm); background:var(--color-surface); color:var(--text-primary); font:inherit; }
        .dashboard-data-note { color:var(--text-secondary); font-size:.8rem; line-height:1.45; }
        .dashboard-financial-indicators { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:.75rem; }
        .dashboard-financial-indicator { display:flex; align-items:center; gap:.7rem; min-width:0; padding:.9rem; border-radius:var(--border-radius-md); background:var(--color-surface); }
        .dashboard-financial-indicator-icon { align-self:center; width:32px; height:32px; flex:0 0 32px; }
        .dashboard-financial-indicator-icon .dashboard-kpi-icon { width:100%; height:100%; }
        .dashboard-financial-indicator p { color:var(--text-secondary); font-size:.72rem; line-height:1.35; }
        .dashboard-financial-indicator strong { display:block; margin-top:.3rem; color:var(--text-primary); font-size:clamp(.95rem,1.5vw,1.2rem); overflow-wrap:anywhere; }
        .dashboard-financial-indicator > div:last-child > span { display:block; margin-top:.25rem; color:var(--text-muted); font-size:.68rem; }
        .dashboard-balance-note { color:var(--text-secondary); font-size:.76rem; }
        .dashboard-chart-region > section { border-color:transparent !important; }
        .dashboard-activity-grid { display:grid; grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr); align-items:start; gap:1rem; min-width:0; }
        .dashboard-activity-list { min-width:0; padding:1.35rem; border:1px solid var(--border-color); border-radius:var(--border-radius-md); background:var(--color-surface); }
        .dashboard-service-chart { min-width:0; }
        .dashboard-stack { display:flex; flex-direction:column; gap:1.25rem; min-width:0; }
        .dashboard-summary { display:flex; flex-direction:column; gap:1.1rem; padding:1.35rem; border-radius:var(--border-radius-md); background:linear-gradient(155deg,var(--color-primary) 0%,var(--color-primary-hover) 100%); color:var(--text-inverse); box-shadow:none; min-width:0; }
        .dashboard-summary-header { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.75rem; }
        .dashboard-summary-title { display:flex; align-items:center; gap:.6rem; color:var(--text-inverse); font-size:1.05rem; font-weight:600; }
        .dashboard-summary-icon { width:34px; height:34px; display:flex; align-items:center; justify-content:center; border-radius:var(--border-radius-sm); color:var(--color-secondary); background:rgba(244,236,228,.14); }
        .dashboard-summary-icon svg { width:17px; height:17px; }
        .dashboard-period-badge { padding:.22rem .65rem; border:1px solid rgba(244,236,228,.25); border-radius:999px; background:rgba(244,236,228,.14); color:var(--color-secondary); font-size:.72rem; }
        .dashboard-period-filters { display:flex; flex-wrap:wrap; gap:.25rem; }
        .dashboard-period-filters button { padding:.4rem .55rem; border:1px solid transparent; border-radius:var(--border-radius-sm); color:rgba(255,255,255,.86); font-size:.76rem; font-weight:600; }
        .dashboard-period-filters button[aria-pressed="true"] { background:var(--color-secondary); color:var(--color-primary); }
        .dashboard-period-filters button:focus-visible,.dashboard-status-filters button:focus-visible { outline:2px solid var(--color-secondary); outline-offset:2px; }
        .dashboard-date-filters { display:flex; flex-wrap:wrap; gap:.55rem; }
        .dashboard-summary-note { color:rgba(255,255,255,.88); font-size:.8rem; line-height:1.45; }
        .dashboard-summary-values { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.75rem; }
        .dashboard-summary-value { padding:.75rem .8rem; border:1px solid rgba(255,255,255,.13); border-radius:var(--border-radius-sm); background:rgba(255,255,255,.08); min-width:0; }
        .dashboard-summary-value.balance { grid-column:1/-1; }
        .dashboard-summary-value span { display:block; margin-bottom:.25rem; color:rgba(244,236,228,.86); font-size:.74rem; }
        .dashboard-summary-value strong { display:block; color:var(--text-inverse); font-size:clamp(1.05rem,2vw,1.4rem); font-weight:700; overflow-wrap:anywhere; }
        .dashboard-summary-footer { border-top:1px solid rgba(255,255,255,.16); padding-top:.8rem; color:rgba(255,255,255,.9); font-size:.78rem; line-height:1.45; }
        .dashboard-agenda-header { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:.75rem; margin-bottom:.85rem; }
        .dashboard-status-filters { display:flex; flex-wrap:wrap; gap:.4rem; margin-bottom:.8rem; }
        .dashboard-status-filters button { padding:.3rem .65rem; border:1px solid var(--border-color); border-radius:999px; background:var(--color-background); color:var(--text-secondary); font-size:.74rem; }
        .dashboard-status-filters button[aria-pressed="true"] { border-color:var(--color-primary); background:var(--color-primary); color:var(--text-inverse); }
        .dashboard-agenda-table { width:100%; border-collapse:collapse; table-layout:auto; }
        .dashboard-agenda-table th { padding:.6rem .5rem; border-bottom:1px solid var(--border-color); color:var(--text-muted); font-size:.68rem; font-weight:600; letter-spacing:.04em; text-align:left; text-transform:uppercase; }
        .dashboard-agenda-table td { padding:.75rem .5rem; border-bottom:1px solid var(--border-color); color:var(--text-primary); font-size:.82rem; vertical-align:middle; }
        .dashboard-agenda-table tr:last-child td { border-bottom:0; }
        .dashboard-agenda-client { display:flex; align-items:center; gap:.55rem; min-width:0; }
        .dashboard-client-avatar { width:32px; height:32px; flex:0 0 32px; display:flex; align-items:center; justify-content:center; border-radius:50%; background:var(--color-secondary); color:var(--color-primary); font-size:.7rem; font-weight:700; }
        .dashboard-client-name { min-width:0; overflow-wrap:anywhere; font-weight:600; }
        .dashboard-agenda-status { display:inline-flex; align-items:center; gap:.35rem; padding:.22rem .55rem; border-radius:999px; font-size:.7rem; font-weight:600; white-space:nowrap; }
        .dashboard-agenda-status::before { width:6px; height:6px; border-radius:50%; background:currentColor; content:''; }
        .dashboard-agenda-status.confirmado { background:var(--color-secondary); color:var(--color-primary); }
        .dashboard-agenda-status.andamento { background:var(--color-warning-bg); color:#8a5200; }
        .dashboard-agenda-status.concluido { background:var(--color-success-bg); color:#047857; }
        .dashboard-agenda-status.neutro { background:var(--color-background); color:var(--text-secondary); }
        @media (max-width:980px) { .dashboard-highlights { grid-template-columns:minmax(0,1fr); } .dashboard-activity-grid { grid-template-columns:minmax(0,1fr); } }
        @media (max-width:900px) { .dashboard-financial-indicators { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media (max-width:680px) { .dashboard-region { padding:.8rem; gap:.8rem; } }
        @media (max-width:680px) { .dashboard-agenda-table thead { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; } .dashboard-agenda-table,.dashboard-agenda-table tbody { display:block; width:100%; } .dashboard-agenda-table tr { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.15rem .6rem; padding:.55rem 0; border-bottom:1px solid var(--border-color); } .dashboard-agenda-table td { display:flex; flex-direction:column; gap:.15rem; min-width:0; padding:.35rem .2rem; border:0; overflow-wrap:anywhere; } .dashboard-agenda-table td::before { color:var(--text-muted); content:attr(data-label); font-size:.64rem; font-weight:600; letter-spacing:.035em; text-transform:uppercase; } .dashboard-agenda-table td:first-child { grid-column:1/-1; } .dashboard-agenda-client { align-items:flex-start; } }
        @media (max-width:680px) { .dashboard-region { padding:.8rem; gap:.8rem; } .dashboard-operational-header { align-items:flex-start; } .dashboard-header-actions { width:100%; } .dashboard-next-details { grid-template-columns:minmax(0,1fr); } .dashboard-activity-list { padding:.85rem; } }
        @media (max-width:480px) { .dashboard-financial-indicators { grid-template-columns:minmax(0,1fr); } .dashboard-quick-actions a { flex:1; text-align:center; } }
      `}</style>
      <header className="dashboard-operational-header">
        <div>
          <p className="dashboard-greeting">Ol&aacute;!</p>
          <h1>Dashboard</h1>
          <p className="dashboard-header-date"><time dateTime={agora.toISOString()}>{dataCabecalho}</time> · {clientesUnicos.length} clientes cadastrados</p>
        </div>
        <div className="dashboard-header-actions">
          <div className="dashboard-today-count" aria-label={`${agendamentosHoje.length} agendamentos hoje`}>
            <span>Agendamentos hoje</span><strong>{agendamentosHoje.length}</strong>
          </div>
          <nav aria-label="A&ccedil;&otilde;es r&aacute;pidas" className="dashboard-quick-actions">
            <Link to="/admin/agendamentos?novo=1">Novo agendamento</Link>
            <Link to="/admin/agenda">Abrir agenda</Link>
            <Link to="/admin/clientes">Clientes</Link>
          </nav>
        </div>
      </header>

      {loading && <p role="status" style={{ ...cardStyle, color: 'var(--text-secondary)', textAlign: 'center' }}>Carregando indicadores…</p>}
      {!loading && error && <div role="alert" style={{ ...cardStyle, backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>{error}</div>}

      {!loading && !error && <>
        <section className="dashboard-highlights" aria-label="Destaques do dia">
          <article className="dashboard-next-card">
            <div className="dashboard-next-card-heading">
              <div><p>Pr&oacute;ximo atendimento</p><h2>Seu pr&oacute;ximo hor&aacute;rio</h2></div>
              <span className="dashboard-next-icon" aria-hidden="true">&#8594;</span>
            </div>
            {proximoAtendimento ? <>
              <strong className="dashboard-next-time">{proximoAtendimento.startTime}{proximoAtendimento.endTime ? ' - ' + proximoAtendimento.endTime : ''}</strong>
              <p className="dashboard-next-date">{formatarData(proximoAtendimento.date)}</p>
              <dl className="dashboard-next-details">
                <div><dt>Cliente</dt><dd>{proximoAtendimento.client || proximoAtendimento.name || 'Cliente n\u00e3o informado'}</dd></div>
                <div><dt>Servi&ccedil;o</dt><dd>{proximoAtendimento.service || 'Servi\u00e7o n\u00e3o informado'}</dd></div>
              </dl>
              <span className={'dashboard-agenda-status ' + estiloStatus(proximoAtendimento.status)}>{proximoAtendimento.status || 'Sem status'}</span>
            </> : <div className="dashboard-next-empty">
              <p>N&atilde;o h&aacute; atendimentos futuros na agenda.</p>
              <Link to="/admin/agendamentos?novo=1">Criar agendamento</Link>
            </div>}
          </article>
                      <section aria-labelledby="meta-mensal-title" className="dashboard-hero-goal">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h3 id="meta-mensal-title" style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 600 }}>Meta financeira mensal</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem', textTransform: 'capitalize' }}>{formatarCompetencia(mesAtual)}</p>
                </div>
              </div>

              {metaLoading && <p role="status" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Carregando meta mensal…</p>}
              {!metaLoading && metaError && <div style={{ display: 'grid', gap: '0.65rem' }}>
                <p role="alert" style={{ color: 'var(--color-danger)', fontSize: '0.84rem' }}>{metaError}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                  <button type="button" onClick={() => setMetaRetry((current) => current + 1)} style={{ color: 'var(--color-primary)', fontSize: '0.82rem', fontWeight: 600 }}>Tentar novamente</button>
                  <Link to="/admin/financeiro" style={{ color: 'var(--color-primary)', fontSize: '0.82rem', fontWeight: 600 }}>Abrir Financeiro</Link>
                </div>
              </div>}
              {!metaLoading && !metaError && !metaMensal && <div style={{ display: 'grid', gap: '0.65rem' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.45 }}>Você ainda não definiu uma meta para este mês.</p>
                <Link to="/admin/financeiro" style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600 }}>Definir meta no Financeiro →</Link>
              </div>}
              {!metaLoading && !metaError && metaMensal && <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 125px), 1fr))', gap: '0.7rem' }}>
                  {[
                    { label: 'Valor da meta', value: formatarMoeda(metaMensal.valorMeta) },
                    { label: 'Recebido no mês', value: receitaMeta === null ? '—' : formatarMoeda(receitaMeta) },
                    { label: 'Alcançado', value: percentualMeta === null ? '—' : `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(percentualMeta)}%` },
                    { label: 'Falta para a meta', value: restanteMeta === null ? '—' : formatarMoeda(restanteMeta) },
                  ].map((item) => <div key={item.label} style={{ minWidth: 0, padding: '0.7rem', background: 'var(--color-background)', borderRadius: 'var(--border-radius-sm)' }}>
                    <span style={{ display: 'block', marginBottom: '0.25rem', color: 'var(--text-secondary)', fontSize: '0.7rem' }}>{item.label}</span>
                    <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.95rem', overflowWrap: 'anywhere' }}>{item.value}</strong>
                  </div>)}
                </div>
                {percentualMeta !== null ? <div>
                  <div role="progressbar" aria-label={`Progresso da meta de ${formatarCompetencia(mesAtual)}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(percentualMeta, 100)} aria-valuetext={`${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(percentualMeta)}% alcançado`} style={{ height: '0.7rem', overflow: 'hidden', background: 'var(--color-background)', borderRadius: '999px' }}>
                    <div style={{ width: `${Math.min(percentualMeta, 100)}%`, height: '100%', background: 'var(--color-primary)', borderRadius: 'inherit', transition: 'width 180ms ease' }} />
                  </div>
                </div> : <p role="status" style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: 1.45 }}>Não foi possível confirmar o progresso com segurança a partir dos dados financeiros disponíveis. O percentual e o valor restante estão indisponíveis.</p>}
              </>}
            </section>
        </section>

        <section aria-labelledby="financial-indicators-title" className="dashboard-region">
          <div className="dashboard-section-heading">
            <div><h2 id="financial-indicators-title">Indicadores financeiros</h2><p>Receitas, despesas e saldo no per&iacute;odo selecionado; atendimentos conclu&iacute;dos no m&ecirc;s atual.</p></div>
            <span className="dashboard-period-badge dashboard-period-badge-light">{periodoLabel}</span>
          </div>
          <div role="group" aria-label="Per&iacute;odo financeiro" className="dashboard-period-filters dashboard-period-filters-light">
            {periodos.map((periodo) => <button key={periodo} type="button" aria-pressed={periodoAtivo === periodo} onClick={() => setPeriodoAtivo(periodo)}>{periodo}</button>)}
          </div>
          {periodoAtivo === 'Personalizado' && <div className="dashboard-date-filters">
            <label>De <input aria-label="Data inicial do per&iacute;odo financeiro" type="date" value={dataInicio} onChange={(event) => setDataInicio(event.target.value)} /></label>
            <label>At&eacute; <input aria-label="Data final do per&iacute;odo financeiro" type="date" value={dataFim} onChange={(event) => setDataFim(event.target.value)} /></label>
          </div>}
          {!resumoFinanceiro.intervaloValido && <p role="alert" className="dashboard-data-note">Informe um intervalo v&aacute;lido, com as duas datas e a data inicial anterior &agrave; final.</p>}
          {resumoFinanceiro.intervaloValido && (resumoFinanceiro.incompleto.receitas || resumoFinanceiro.incompleto.despesas) && <p role="status" className="dashboard-data-note">H&aacute; movimenta&ccedil;&otilde;es com data ou valor incompleto. Os totais afetados est&atilde;o indispon&iacute;veis.</p>}
          <div className="dashboard-financial-indicators">
            {indicadoresFinanceiros.map((item) => <article key={item.titulo} className="dashboard-financial-indicator">
              <div className="dashboard-financial-indicator-icon"><IconeIndicador tipo={item.icon} cor={item.iconColor} /></div>
              <div><p>{item.titulo}</p><strong>{item.valor === null ? '—' : item.formato === 'moeda' ? formatarMoeda(item.valor) : item.valor}</strong><span>{item.detalhe}</span></div>
            </article>)}
          </div>
          <p className="dashboard-balance-note">Saldo financeiro corresponde a receitas recebidas menos despesas pagas; n&atilde;o representa lucro.</p>
        </section>

        <section aria-labelledby="financial-chart-title" className="dashboard-region dashboard-chart-region">
          <div className="dashboard-section-heading"><div><h2 id="financial-chart-title">Vis&atilde;o financeira</h2><p>Compara&ccedil;&atilde;o de receitas recebidas e despesas pagas.</p></div></div>
          <GraficoFinanceiro resultado={seriesFinanceiras} periodoLabel={periodoLabel} />
        </section>

        <section aria-labelledby="activities-title" className="dashboard-region">
          <div className="dashboard-section-heading"><div><h2 id="activities-title">Atividades</h2><p>Agenda pr&oacute;xima e distribui&ccedil;&atilde;o de atendimentos por servi&ccedil;o.</p></div></div>
          <div className="dashboard-activity-grid">
            <section aria-labelledby="proximos-title" className="dashboard-activity-list">
              <div className="dashboard-agenda-header">
                <div>
                  <h2 id="proximos-title" style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 600 }}>Próximos agendamentos</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>Outros horários futuros, al&eacute;m do atendimento destacado acima.</p>
                </div>
                <Link to="/admin/agenda" style={{ color: 'var(--color-primary)', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap' }}>Ver agenda completa →</Link>
              </div>

              <div role="group" aria-label="Filtrar próximos agendamentos por status" className="dashboard-status-filters">
                <button type="button" aria-pressed={statusAgenda === 'Todos'} onClick={() => setStatusAgenda('Todos')}>Todos</button>
                {statusDisponiveis.map((status) => <button key={status} type="button" aria-pressed={statusAgenda === status} onClick={() => setStatusAgenda(status)}>{status}</button>)}
              </div>

              {proximos.length === 0 ? <p role="status" style={{ padding: '0.8rem 0', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{proximoAtendimento && proximosTodos.length === 1 ? 'Não há outros agendamentos futuros.' : proximosTodos.length > 1 ? 'Nenhum outro agendamento corresponde ao status selecionado.' : 'Não há próximos agendamentos.'}</p> : (
                <table className="dashboard-agenda-table" aria-label="Próximos agendamentos">
                  <thead><tr><th scope="col">Cliente</th><th scope="col">Data</th><th scope="col">Horário</th><th scope="col">Serviço</th><th scope="col">Status</th></tr></thead>
                  <tbody>
                    {proximos.map((item) => {
                      const initials = String(item.client || item.name || '?').trim().split(/\s+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase();
                      return <tr key={item.id}>
                        <td data-label="Cliente"><div className="dashboard-agenda-client"><span className="dashboard-client-avatar" aria-hidden="true">{initials}</span><span className="dashboard-client-name">{item.client || item.name || 'Cliente não informado'}</span></div></td>
                        <td data-label="Data">{formatarData(item.date)}</td>
                        <td data-label="Horário">{item.startTime}{item.endTime ? ` – ${item.endTime}` : ''}</td>
                        <td data-label="Serviço">{item.service || 'Serviço não informado'}</td>
                        <td data-label="Status"><span className={`dashboard-agenda-status ${estiloStatus(item.status)}`}>{item.status || 'Sem status'}</span></td>
                      </tr>;
                    })}
                  </tbody>
                </table>
              )}
            </section>
            <div className="dashboard-service-chart"><GraficoServicos resultado={atendimentosPorServico} periodoLabel={periodoLabel} loading={catalogoLoading} error={catalogoError} /></div>
          </div>
        </section>
      </>}
    </div>
  );
}
