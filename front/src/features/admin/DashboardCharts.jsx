import React from 'react';
import { formatarMoeda } from './dashboardMetrics.js';

const cardStyle = {
  minWidth: 0,
  backgroundColor: 'var(--color-surface)',
  padding: '1.35rem',
  borderRadius: 'var(--border-radius-md)',
  boxShadow: 'none',
  border: '1px solid transparent',
};

const mutedStyle = { color: 'var(--text-secondary)', fontSize: '0.82rem', lineHeight: 1.5 };
const chartSecondary = '#C77B96';

function formatarCompacto(value) {
  return new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

function Legenda({ items }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1rem' }}>
    {items.map((item) => <span key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
      <span aria-hidden="true" style={{ width: '0.65rem', height: '0.65rem', borderRadius: '2px', backgroundColor: item.color }} />{item.label}
    </span>)}
  </div>;
}

export function GraficoFinanceiro({ resultado, periodoLabel }) {
  const maximo = Math.max(0, ...resultado.series.flatMap((item) => [item.receitas, item.despesas]));

  return <section aria-labelledby="grafico-financeiro-title" style={cardStyle}>
    <h2 id="grafico-financeiro-title" style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 600 }}>Receitas recebidas e despesas pagas · {periodoLabel}</h2>
    <Legenda items={[{ label: 'Receitas recebidas', color: 'var(--color-primary)' }, { label: 'Despesas pagas', color: chartSecondary }]} />
    {!resultado.intervaloValido ? <p role="status" style={{ ...mutedStyle, marginTop: '1.25rem' }}>Informe um período válido para visualizar os valores.</p> : <>
      {(resultado.datasIncompletas > 0 || resultado.valoresInvalidos > 0) && <p role="status" style={{ ...mutedStyle, marginTop: '1rem' }}>
        {resultado.datasIncompletas > 0 && `${resultado.datasIncompletas} movimentação(ões) com data incompleta não foram atribuídas ao período. `}
        {resultado.valoresInvalidos > 0 && `${resultado.valoresInvalidos} movimentação(ões) com valor inválido foram excluídas dos totais.`}
      </p>}
      {resultado.series.length === 0 ? <p role="status" style={{ ...mutedStyle, marginTop: '1.25rem' }}>{resultado.datasIncompletas || resultado.valoresInvalidos ? 'Não há dados suficientes para montar o gráfico com segurança.' : 'Não há receitas recebidas ou despesas pagas no período.'}</p> : <>
      <div aria-label="Gráfico de barras agrupadas por período" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 76px), 1fr))', alignItems: 'end', gap: '0.6rem', marginTop: '1.25rem', minWidth: 0 }}>
        {resultado.series.map((item) => <div key={item.key} style={{ minWidth: 0, textAlign: 'center' }}>
          <div style={{ height: '190px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '0.3rem', borderBottom: '1px solid var(--border-color)', padding: '0 0.15rem' }}>
            {[
              { label: 'Receita recebida', value: item.receitas, color: 'var(--color-primary)' },
              { label: 'Despesa paga', value: item.despesas, color: chartSecondary },
            ].map((bar) => <div key={bar.label} title={`${bar.label}: ${formatarMoeda(bar.value)}`} aria-label={`${item.label}, ${bar.label}: ${formatarMoeda(bar.value)}`} style={{ width: 'min(34%, 1.5rem)', height: maximo > 0 ? `${Math.max(bar.value > 0 ? 3 : 0, (bar.value / maximo) * 100)}%` : '0%', minHeight: bar.value > 0 ? '3px' : 0, backgroundColor: bar.color, borderRadius: '4px 4px 0 0', transition: 'height 180ms ease' }} />)}
          </div>
          <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.72rem', marginTop: '0.45rem', overflowWrap: 'anywhere' }}>{item.label}</strong>
          <span title={`Receitas ${formatarMoeda(item.receitas)} · Despesas ${formatarMoeda(item.despesas)}`} style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.64rem', lineHeight: 1.35, marginTop: '0.25rem', overflowWrap: 'anywhere' }}>Rec. {formatarCompacto(item.receitas)} · Desp. {formatarCompacto(item.despesas)}</span>
        </div>)}
      </div>
      </>}
    </>}
  </section>;
}

export function GraficoServicos({ resultado, periodoLabel, loading, error }) {
  const maiorQuantidade = Math.max(1, ...resultado.servicos.map((item) => item.quantidade));

  return <section aria-labelledby="grafico-servicos-title" style={cardStyle}>
    <h2 id="grafico-servicos-title" style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 600 }}>Atendimentos concluídos por serviço · {periodoLabel}</h2>
    {loading ? <p role="status" style={{ ...mutedStyle, marginTop: '1.25rem' }}>Carregando catálogo de serviços…</p> : error ? <p role="alert" style={{ ...mutedStyle, color: 'var(--color-danger)', marginTop: '1.25rem' }}>{error}</p> : !resultado.intervaloValido ? <p role="status" style={{ ...mutedStyle, marginTop: '1.25rem' }}>Informe um período válido para visualizar as quantidades.</p> : resultado.servicos.length === 0 ? <p role="status" style={{ ...mutedStyle, marginTop: '1.25rem' }}>
      {resultado.naoClassificados > 0 ? `Nenhum serviço pôde ser identificado com segurança. ${resultado.naoClassificados} atendimento(s) estão sem classificação.` : 'Não há atendimentos concluídos identificáveis no período.'}
    </p> : <>
      {resultado.naoClassificados > 0 && <p role="status" style={{ ...mutedStyle, marginTop: '0.85rem' }}>{resultado.naoClassificados} atendimento(s) concluídos não puderam ser associados a um serviço com segurança.</p>}
      {resultado.datasIncompletas > 0 && <p role="status" style={{ ...mutedStyle, marginTop: '0.5rem' }}>{resultado.datasIncompletas} atendimento(s) com data incompleta não foram atribuídos ao período.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.25rem' }}>
        {resultado.servicos.map((item) => <div key={item.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '0.45rem 0.75rem', alignItems: 'center' }}>
          <strong title={item.nome} style={{ color: 'var(--text-primary)', fontSize: '0.82rem', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.nome}</strong>
          <span style={{ color: 'var(--color-primary)', backgroundColor: 'var(--color-secondary)', borderRadius: '999px', padding: '0.12rem 0.45rem', fontSize: '0.72rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{item.quantidade}</span>
          <div role="img" aria-label={`${item.nome}: ${item.quantidade} atendimento(s) concluído(s)`} style={{ gridColumn: '1 / -1', height: '0.72rem', backgroundColor: 'var(--color-background)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${(item.quantidade / maiorQuantidade) * 100}%`, height: '100%', backgroundColor: 'var(--color-primary)', borderRadius: 'inherit', transition: 'width 180ms ease' }} />
          </div>
        </div>)}
      </div>
    </>}
  </section>;
}
