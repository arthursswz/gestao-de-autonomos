import React from 'react';

export function Dashboard() {
  // --- DADOS MOCKADOS (Simulação) ---
  const kpis = [
    { title: 'Atendimentos hoje', value: '6', status: '+20% vs. ontem', statusColor: 'var(--color-success)', statusBg: 'var(--color-success-bg)' },
    { title: 'Faturamento hoje', value: 'R$ 680,00', status: '+15% vs. ontem', statusColor: 'var(--color-success)', statusBg: 'var(--color-success-bg)' },
    { title: 'Clientes', value: '124', status: '+3% vs. mês anterior', statusColor: 'var(--color-success)', statusBg: 'var(--color-success-bg)' },
    { title: 'Pagamentos pendentes', value: 'R$ 220,00', status: '2 agendamentos', statusColor: 'var(--text-secondary)', statusBg: 'var(--border-color)' },
  ];

  const proximosAtendimentos = [
    { time: '09:00', name: 'Maria Silva', service: 'Manicure', price: 'R$ 80,00', status: 'Confirmado' },
    { time: '10:30', name: 'Juliana Santos', service: 'Podologia', price: 'R$ 120,00', status: 'Confirmado' },
    { time: '14:00', name: 'Camila Oliveira', service: 'Manicure', price: 'R$ 70,00', status: 'Confirmado' },
    { time: '15:30', name: 'Fernanda Lima', service: 'Podologia', price: 'R$ 150,00', status: 'Confirmado' },
  ];

  const faturamentoSemana = [
    { day: 'Seg', height: '40%' },
    { day: 'Ter', height: '60%' },
    { day: 'Qua', height: '30%' },
    { day: 'Qui', height: '70%' },
    { day: 'Sex', height: '90%' },
    { day: 'Sáb', height: '100%' },
    { day: 'Dom', height: '10%' },
  ];

  const servicosPopulares = [
    { icon: '💅', name: 'Manicure', percentage: '42%' },
    { icon: '🦶', name: 'Podologia', percentage: '32%' },
    { icon: '✨', name: 'Spa dos pés', percentage: '16%' },
    { icon: '🌸', name: 'Outros', percentage: '10%' },
  ];

  // --- ESTILOS REUTILIZÁVEIS ---
  const cardStyle = {
    backgroundColor: 'var(--color-surface)',
    padding: '1.5rem',
    borderRadius: 'var(--border-radius-md)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column'
  };

  const cardTitleStyle = {
    fontSize: '1rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '1.25rem'
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* --- CABEÇALHO --- */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '0.4rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Olá, Ana! <span>👏</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Aqui está o resumo do seu dia.</p>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Seg, 26 de mai de 2026</span>
          <button style={{ padding: '0.6rem', backgroundColor: 'var(--color-surface)', borderRadius: '50%', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            🔔
          </button>
        </div>
      </header>

      {/* --- LINHA 1: KPIS NUMÉRICOS --- */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        {kpis.map((kpi, index) => (
          <div key={index} style={{ ...cardStyle, gap: '1rem' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '500' }}>{kpi.title}</h3>
            <span style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-primary)' }}>{kpi.value}</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', backgroundColor: kpi.statusBg, color: kpi.statusColor, padding: '0.35rem 0.6rem', borderRadius: 'var(--border-radius-sm)', fontSize: '0.75rem', fontWeight: '600', width: 'fit-content' }}>
              {kpi.status.includes('+') ? '↑ ' + kpi.status : kpi.status}
            </div>
          </div>
        ))}
      </section>

      {/* --- LINHA 2: COLUNAS DE CONTEÚDO --- */}
      <section style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
        
        {/* COLUNA ESQUERDA (Maior) */}
        <div style={{ flex: '2 1 500px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Próximos Atendimentos */}
          <div style={cardStyle}>
            <h2 style={cardTitleStyle}>Próximos atendimentos</h2>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {proximosAtendimentos.map((item, index) => (
                <div key={index} style={{
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '1rem 0',
                  borderBottom: index !== proximosAtendimentos.length - 1 ? '1px solid var(--border-color)' : 'none',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '500', width: '45px' }}>{item.time}</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-primary)', flex: '1 1 120px' }}>{item.name}</span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', flex: '1 1 100px' }}>{item.service}</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-primary)' }}>{item.price}</span>
                  <span style={{ 
                    backgroundColor: 'var(--color-success-bg)', 
                    color: 'var(--color-success)', 
                    padding: '0.25rem 0.6rem', 
                    borderRadius: 'var(--border-radius-sm)', 
                    fontSize: '0.75rem', 
                    fontWeight: '600',
                    marginLeft: 'auto'
                  }}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Serviços Mais Utilizados */}
          <div style={cardStyle}>
            <h2 style={cardTitleStyle}>Serviços mais utilizados</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '1rem' }}>
              {servicosPopulares.map((servico, index) => (
                <div key={index} style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '1.25rem',
                  backgroundColor: 'var(--color-background)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-md)',
                  gap: '0.5rem'
                }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{servico.icon}</div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>{servico.name}</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-primary)' }}>{servico.percentage}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* COLUNA DIREITA (Menor) */}
        <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Faturamento (Gráfico de Barras Simulado) */}
          <div style={cardStyle}>
            <h2 style={cardTitleStyle}>Faturamento (últimos 7 dias)</h2>
            <div style={{ height: '180px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: '1rem' }}>
              {faturamentoSemana.map((bar, index) => (
                <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', width: '10%' }}>
                  <div style={{ 
                    width: '100%', 
                    height: '140px', 
                    backgroundColor: 'var(--color-background)', 
                    borderRadius: '4px',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{ 
                      position: 'absolute', 
                      bottom: 0, 
                      width: '100%', 
                      height: bar.height, 
                      backgroundColor: 'var(--color-primary)',
                      borderRadius: '4px'
                    }}></div>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{bar.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Resumo da Agenda */}
          <div style={cardStyle}>
            <h2 style={cardTitleStyle}>Resumo da agenda</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Hoje</span>
                <p style={{ color: 'var(--text-primary)' }}>
                  <strong style={{ fontSize: '1.25rem' }}>6</strong> atendimentos
                </p>
              </div>
              <div style={{ height: '1px', backgroundColor: 'var(--border-color)', width: '100%' }}></div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Semana</span>
                <p style={{ color: 'var(--text-primary)' }}>
                  <strong style={{ fontSize: '1.25rem' }}>32</strong> atendimentos
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}