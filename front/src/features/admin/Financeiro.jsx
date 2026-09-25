import React, { useState } from 'react';

export function Financeiro() {
  const [periodoAtivo, setPeriodoAtivo] = useState('Hoje');

  // --- DADOS MOCKADOS ---
  const kpis = [
    { titulo: 'Faturamento bruto', valor: 'R$ 680,00', subtitulo: '↑ 15% vs. período anterior' },
    { titulo: 'Recebido', valor: 'R$ 560,00', subtitulo: '↑ 12% vs. período anterior' },
    { titulo: 'Pendente', valor: 'R$ 220,00', subtitulo: '2 agendamentos' },
    { titulo: 'Repasse', valor: 'R$ 448,00', subtitulo: '80% do recebido' },
  ];

  const movimentacoes = [
    { id: 1, data: '26/05', cliente: 'Maria Silva', servico: 'Manicure', valor: 'R$ 80,00', pagamento: 'PIX', status: 'Recebido' },
    { id: 2, data: '26/05', cliente: 'Juliana Santos', servico: 'Podologia', valor: 'R$ 120,00', pagamento: 'Cartão', status: 'Recebido' },
    { id: 3, data: '25/05', cliente: 'Ana Costa', servico: 'Manicure', valor: 'R$ 70,00', pagamento: 'Dinheiro', status: 'Recebido' },
    { id: 4, data: '25/05', cliente: 'Camila Oliveira', servico: 'Podologia', valor: 'R$ 150,00', pagamento: 'PIX', status: 'Pendente' },
  ];

  const formasPagamento = [
    { label: 'PIX', percentage: '60%', color: 'var(--color-primary)' },
    { label: 'Dinheiro', percentage: '20%', color: 'var(--color-secondary)' },
    { label: 'Cartão', percentage: '20%', color: 'var(--text-muted)' },
  ];

  const periodos = ['Hoje', 'Semana', 'Mês', 'Personalizado'];

  // Estilos auxiliares
  const cardStyle = {
    backgroundColor: 'var(--color-surface)',
    padding: '1.5rem',
    borderRadius: 'var(--border-radius-md)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column'
  };

  const statusBadge = (status) => {
    if (status === 'Recebido') {
      return { bg: 'var(--color-success-bg)', color: 'var(--color-success)' };
    }
    return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' }; // Pendente
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
      
      {/* Cabeçalho */}
      <header>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Financeiro</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Acompanhe seu faturamento e movimentações</p>
      </header>

      {/* Filtros de Período */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', padding: '0.25rem' }}>
          {periodos.map(periodo => (
            <button
              key={periodo}
              onClick={() => setPeriodoAtivo(periodo)}
              style={{
                padding: '0.5rem 1.25rem',
                backgroundColor: periodoAtivo === periodo ? 'var(--color-primary)' : 'transparent',
                color: periodoAtivo === periodo ? 'white' : 'var(--text-secondary)',
                borderRadius: '4px',
                fontWeight: '500',
                fontSize: '0.85rem',
                transition: 'all 0.2s'
              }}
            >
              {periodo}
            </button>
          ))}
        </div>
        
        {/* Simulador de Input de Data */}
        <div style={{ padding: '0.6rem 1rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <span>26/05/2026 - 26/05/2026</span>
          <span>📅</span>
        </div>
      </div>

      {/* Cartões de KPIs */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        {kpis.map((kpi, index) => (
          <div key={index} style={{ ...cardStyle, gap: '0.75rem' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '500' }}>{kpi.titulo}</h3>
            <span style={{ fontSize: '1.6rem', fontWeight: '700', color: 'var(--text-primary)' }}>{kpi.valor}</span>
            <span style={{ fontSize: '0.75rem', color: kpi.subtitulo.includes('↑') ? 'var(--color-success)' : 'var(--text-secondary)', fontWeight: '500' }}>
              {kpi.subtitulo}
            </span>
          </div>
        ))}
      </section>

      {/* Secção de Gráficos */}
      <section style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
        
        {/* Gráfico de Evolução (Linha) */}
        <div style={{ ...cardStyle, flex: '2 1 400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)' }}>Evolução financeira</h3>
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ color: 'var(--color-primary)' }}>●</span> Faturamento</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ color: 'var(--color-secondary)' }}>●</span> Recebido</span>
            </div>
          </div>
          
          {/* Simulação de Gráfico de Linha com SVG */}
          <div style={{ width: '100%', height: '200px', position: 'relative' }}>
            <svg viewBox="0 0 100 40" width="100%" height="100%" preserveAspectRatio="none">
              {/* Linhas de Grelha */}
              <line x1="0" y1="10" x2="100" y2="10" stroke="var(--border-color)" strokeWidth="0.2" />
              <line x1="0" y1="20" x2="100" y2="20" stroke="var(--border-color)" strokeWidth="0.2" />
              <line x1="0" y1="30" x2="100" y2="30" stroke="var(--border-color)" strokeWidth="0.2" />
              
              {/* Linha Faturamento (Vinho) */}
              <path d="M 0,35 Q 15,25 30,30 T 60,15 T 85,25 T 100,10" fill="none" stroke="var(--color-primary)" strokeWidth="0.8" />
              <path d="M 0,35 Q 15,25 30,30 T 60,15 T 85,25 T 100,10 L 100,40 L 0,40 Z" fill="var(--color-primary)" opacity="0.05" />
              
              {/* Linha Recebido (Bege/Secundária) */}
              <path d="M 0,38 Q 15,30 30,35 T 60,25 T 85,32 T 100,20" fill="none" stroke="#d1c7bd" strokeWidth="0.8" />
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.5rem' }}>
              <span>20/05</span><span>21/05</span><span>22/05</span><span>23/05</span><span>24/05</span><span>25/05</span><span>26/05</span>
            </div>
          </div>
        </div>

        {/* Gráfico de Formas de Pagamento (Rosca/Donut) */}
        <div style={{ ...cardStyle, flex: '1 1 250px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Formas de pagamento</h3>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', height: '100%' }}>
            
            {/* Gráfico Donut em CSS Puro (Conic Gradient) */}
            <div style={{
              width: '120px', height: '120px', borderRadius: '50%',
              background: `conic-gradient(
                var(--color-primary) 0% 60%, 
                var(--color-secondary) 60% 80%, 
                var(--text-muted) 80% 100%
              )`,
              position: 'relative',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {/* Círculo interior branco para formar a rosca */}
              <div style={{ width: '80px', height: '80px', backgroundColor: 'var(--color-surface)', borderRadius: '50%' }}></div>
            </div>

            {/* Legenda do Gráfico */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {formasPagamento.map(forma => (
                <div key={forma.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: forma.color }}></div>
                  <span style={{ width: '60px' }}>{forma.label}</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{forma.percentage}</strong>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* Tabela de Movimentações */}
      <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)' }}>Movimentações recentes</h3>
          <button style={{ color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: '600', backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}>Ver todos</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-background)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Data</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Cliente</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Serviço</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Valor</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Pagamento</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {movimentacoes.map((mov) => {
                const badge = statusBadge(mov.status);
                return (
                  <tr key={mov.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{mov.data}</td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-primary)', fontWeight: '500', fontSize: '0.9rem' }}>{mov.cliente}</td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{mov.servico}</td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-primary)', fontWeight: '600', fontSize: '0.9rem' }}>{mov.valor}</td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{mov.pagamento}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{ backgroundColor: badge.bg, color: badge.color, padding: '0.2rem 0.6rem', borderRadius: 'var(--border-radius-sm)', fontSize: '0.75rem', fontWeight: '600' }}>
                        {mov.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}