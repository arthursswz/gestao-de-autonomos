import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export function Dashboard() {
  // Dados simulados com base no perfil da profissional (Podologia e Manicure)
  const metaMensal = {
    objetivo: 4500.0,
    alcancado: 3150.0,
    percentual: 70
  };

  const metricasHoje = [
    { label: 'Atendimentos Hoje', valor: '6', subtexto: '2 podologias, 4 manicures' },
    { label: 'Faturamento Previsto', valor: 'R$ 430,00', subtexto: 'R$ 250 via Pix / Dinheiro' },
    { label: 'Pendente Salão (Cartão)', valor: 'R$ 180,00', subtexto: 'Aguardando repasse Dom Concept' },
    { label: 'Tempo Ocupado', valor: '5h 15m', subtexto: 'Intervalo livre: 12:30 - 13:30' }
  ];

  const proximosAtendimentos = [
    { id: 1, hora: '08:30', cliente: 'Maria Silva', servico: 'Tratamento de Unha Encravada', categoria: 'Podologia', status: 'Confirmado' },
    { id: 2, hora: '09:45', cliente: 'Juliana Santos', servico: 'Podologia Básica + Calos', categoria: 'Podologia', status: 'Em Espera' },
    { id: 3, hora: '11:00', cliente: 'Camila Oliveira', servico: 'Manicure Clássica', categoria: 'Manicure', status: 'Confirmado' },
    { id: 4, hora: '14:00', cliente: 'Fernanda Lima', servico: 'Spa dos Pés + Hidratação', categoria: 'Podologia', status: 'Pendente' }
  ];

  const statusBadge = (status) => {
    switch (status) {
      case 'Confirmado':
        return { bg: 'var(--color-success-bg)', color: 'var(--color-success)', border: '1px solid #cce8d6' };
      case 'Em Espera':
        return { bg: 'var(--color-info-bg)', color: 'var(--color-info)', border: '1px solid #bfdbfe' };
      default:
        return { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)', border: '1px solid #fde68a' };
    }
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      
      {/* Cabeçalho Operacional */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Painel de Atendimentos
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Visão consolidada da rotina diária e desempenho profissional
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link
            to="/admin/agenda"
            style={{
              padding: '0.65rem 1.25rem',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.875rem',
              fontWeight: '600',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            Abrir Agenda
          </Link>
        </div>
      </header>

      {/* Grid de Métricas Diárias */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {metricasHoje.map((item, idx) => (
          <div key={idx} className="card-interactive" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>
              {item.label}
            </span>
            <div style={{ fontSize: '1.6rem', fontWeight: '700', color: 'var(--text-primary)', margin: '0.35rem 0' }}>
              {item.valor}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {item.subtexto}
            </span>
          </div>
        ))}
      </section>

      {/* Seção Central: Acompanhamento de Meta + Distribuição Gráfica */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        
        {/* Card de Meta Financeira (UC09) */}
        <div className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Meta Financeira do Mês
              </span>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-primary)' }}>
                {metaMensal.percentual}%
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Progresso baseado nos atendimentos concluídos e valores registrados.
            </p>
          </div>

          <div>
            {/* Barra de Progresso Animada */}
            <div style={{ width: '100%', height: '10px', backgroundColor: 'var(--color-secondary-dark)', borderRadius: '999px', overflow: 'hidden' }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: `${metaMensal.percentual}%`, 
                  backgroundColor: 'var(--color-primary)',
                  borderRadius: '999px',
                  transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                }} 
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginTop: '0.6rem', color: 'var(--text-secondary)' }}>
              <span>Realizado: <strong>R$ {metaMensal.alcancado.toFixed(2)}</strong></span>
              <span>Objetivo: <strong>R$ {metaMensal.objetivo.toFixed(2)}</strong></span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Falta R$ {(metaMensal.objetivo - metaMensal.alcancado).toFixed(2)} para atingir a meta</span>
            <Link to="/admin/financeiro" style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: '600' }}>
              Ver detalhes →
            </Link>
          </div>
        </div>

        {/* Gráfico de Proporção: Podologia vs. Manicure */}
        <div className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Proporção de Procedimentos
            </span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Distribuição semanal por especialidade técnica
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '1.5rem', padding: '0.5rem 0' }}>
            {/* Gráfico de Rosca com SVG */}
            <div style={{ width: '110px', height: '110px', position: 'relative' }}>
              <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                {/* Fundo do círculo */}
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--color-secondary)"
                  strokeWidth="3.8"
                />
                {/* Fatia Podologia (65%) */}
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="4"
                  strokeDasharray="65, 100"
                  style={{ transition: 'stroke-dasharray 0.8s ease' }}
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', lineHeight: 1 }}>65%</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '2px' }}>Podologia</span>
              </div>
            </div>

            {/* Legenda Estruturada */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--color-primary)' }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Podologia (65%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--color-secondary)' }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Manicure (35%)</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Total acumulado: 28 atendimentos
              </span>
            </div>
          </div>
        </div>

      </section>

      {/* Próximos Atendimentos do Dia (Operação Imediata) */}
      <section className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              Fila de Atendimento do Dia
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Horários agendados sujeitos a bloqueio automático</span>
          </div>
          <Link to="/admin/agenda" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: '600' }}>
            Ver grade completa
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '550px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <th style={{ padding: '0.6rem 0.5rem' }}>Horário</th>
                <th style={{ padding: '0.6rem 0.5rem' }}>Cliente</th>
                <th style={{ padding: '0.6rem 0.5rem' }}>Procedimento</th>
                <th style={{ padding: '0.6rem 0.5rem' }}>Área</th>
                <th style={{ padding: '0.6rem 0.5rem', textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {proximosAtendimentos.map((atendimento) => {
                const badge = statusBadge(atendimento.status);
                return (
                  <tr key={atendimento.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
                    <td style={{ padding: '0.9rem 0.5rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                      {atendimento.hora}
                    </td>
                    <td style={{ padding: '0.9rem 0.5rem', color: 'var(--text-primary)', fontWeight: '500' }}>
                      {atendimento.cliente}
                    </td>
                    <td style={{ padding: '0.9rem 0.5rem', color: 'var(--text-secondary)' }}>
                      {atendimento.servico}
                    </td>
                    <td style={{ padding: '0.9rem 0.5rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        color: atendimento.categoria === 'Podologia' ? 'var(--color-primary)' : 'var(--text-secondary)',
                        backgroundColor: atendimento.categoria === 'Podologia' ? 'var(--color-primary-light)' : 'var(--color-secondary)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px'
                      }}>
                        {atendimento.categoria}
                      </span>
                    </td>
                    <td style={{ padding: '0.9rem 0.5rem', textAlign: 'right' }}>
                      <span style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                        border: badge.border,
                        padding: '0.25rem 0.6rem',
                        borderRadius: 'var(--border-radius-sm)',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        {atendimento.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}