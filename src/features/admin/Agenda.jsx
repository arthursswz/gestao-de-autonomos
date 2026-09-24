import React from 'react';

export function Agenda() {
  // --- DADOS MOCKADOS ---
  const timeSlots = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', 
    '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  const appointments = [
    { startHour: '08:00', time: '08:00 - 09:00', name: 'Maria Silva', service: 'Manicure', color: '#e11d48', bg: '#ffe4e6' },
    { startHour: '09:00', time: '09:30 - 10:30', name: 'Juliana Santos', service: 'Podologia', color: '#10b981', bg: '#d1fae5', offsetTop: '50%' },
    { startHour: '11:00', time: '11:00 - 12:00', name: 'Ana Costa', service: 'Manicure', color: '#e11d48', bg: '#ffe4e6' },
    { startHour: '14:00', time: '14:00 - 15:00', name: 'Camila Oliveira', service: 'Podologia', color: '#10b981', bg: '#d1fae5' },
    { startHour: '15:00', time: '15:30 - 16:30', name: 'Fernanda Lima', service: 'Manicure', color: '#e11d48', bg: '#ffe4e6', offsetTop: '50%' }
  ];

  const legends = [
    { label: 'Confirmado', color: 'var(--color-primary)' },
    { label: 'Em andamento', color: 'var(--color-warning)' },
    { label: 'Concluído', color: 'var(--color-success)' },
    { label: 'Cancelado', color: 'var(--color-danger)' },
    { label: 'Bloqueio', color: 'var(--text-secondary)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
      
      {/* Cabeçalho */}
      <header>
        <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Agenda</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Visualize, gerencie e organize seus atendimentos</p>
      </header>

      {/* Layout Principal da Agenda */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-start' }}>
        
        {/* Coluna Esquerda: Calendário */}
        <section style={{ 
          flex: '1 1 600px', 
          backgroundColor: 'var(--color-surface)', 
          borderRadius: 'var(--border-radius-md)', 
          boxShadow: 'var(--shadow-sm)', 
          border: '1px solid var(--border-color)',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem'
        }}>
          
          {/* Controlos do Calendário */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', color: 'var(--text-secondary)' }}>
                <span>&lt;</span>
              </button>
              <h2 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)', minWidth: '140px', textAlign: 'center' }}>
                26 de mai de 2026
              </h2>
              <button style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', color: 'var(--text-secondary)' }}>
                <span>&gt;</span>
              </button>
            </div>

            <div style={{ display: 'flex', backgroundColor: 'var(--color-background)', borderRadius: 'var(--border-radius-sm)', padding: '0.25rem' }}>
              <button style={{ padding: '0.4rem 1rem', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: '4px', fontWeight: '500', fontSize: '0.85rem' }}>Dia</button>
              <button style={{ padding: '0.4rem 1rem', color: 'var(--text-secondary)', fontWeight: '500', fontSize: '0.85rem' }}>Semana</button>
              <button style={{ padding: '0.4rem 1rem', color: 'var(--text-secondary)', fontWeight: '500', fontSize: '0.85rem' }}>Mês</button>
            </div>
          </div>

          {/* Grelha de Horários */}
          <div style={{ display: 'flex', flexDirection: 'column', position: 'relative', marginTop: '1rem' }}>
            {timeSlots.map((time, index) => {
              // Verifica se existe um agendamento nesta hora para simular o bloco
              const appointment = appointments.find(app => app.startHour === time);

              return (
                <div key={index} style={{ 
                  display: 'flex', 
                  minHeight: '80px', 
                  borderTop: '1px solid var(--border-color)',
                  position: 'relative'
                }}>
                  {/* Coluna do Horário */}
                  <div style={{ width: '60px', padding: '0.75rem 1rem 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: '500', textAlign: 'right' }}>
                    {time}
                  </div>
                  
                  {/* Linha Divisória Horizontal */}
                  <div style={{ flex: 1, borderLeft: '1px solid var(--border-color)', position: 'relative' }}>
                    
                    {/* Bloco de Agendamento (se existir) */}
                    {appointment && (
                      <div style={{
                        position: 'absolute',
                        top: appointment.offsetTop || '0%',
                        left: '0',
                        width: 'calc(100% - 1rem)',
                        marginLeft: '1rem',
                        backgroundColor: appointment.bg,
                        borderLeft: `4px solid ${appointment.color}`,
                        borderRadius: '4px',
                        padding: '0.75rem',
                        zIndex: 10,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                      }}>
                        <div style={{ fontSize: '0.8rem', color: appointment.color, fontWeight: '600', marginBottom: '0.25rem' }}>{appointment.time}</div>
                        <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)' }}>{appointment.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{appointment.service}</div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Coluna Direita: Ações e Legenda */}
        <aside style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Card de Ação */}
          <div style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '1rem' }}>Criar agendamento</h3>
            <button style={{ 
              width: '100%', 
              padding: '0.8rem', 
              backgroundColor: 'var(--color-primary)', 
              color: 'white', 
              borderRadius: 'var(--border-radius-sm)', 
              fontWeight: '600',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'background-color 0.2s'
            }}>
              <span>+</span> Novo agendamento
            </button>
          </div>

          {/* Card de Legenda */}
          <div style={{ backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Legenda</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {legends.map((legend, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: legend.color }}></div>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{legend.label}</span>
                </div>
              ))}
            </div>
          </div>

        </aside>

      </div>
    </div>
  );
}