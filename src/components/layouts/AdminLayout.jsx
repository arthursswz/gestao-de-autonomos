import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';

export function AdminLayout() {
  const menuItems = [
    { to: '/admin', label: 'Painel Geral', end: true },
    { to: '/admin/agenda', label: 'Agenda' },
    { to: '/admin/clientes', label: 'Clientes & Fichas' },
    { to: '/admin/servicos', label: 'Serviços' },
    { to: '/admin/financeiro', label: 'Financeiro' },
    { to: '/admin/configuracoes', label: 'Configurações' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-background)' }}>
      {/* Barra Lateral Corrigida */}
      <aside style={{
        width: '250px',
        backgroundColor: 'var(--color-primary)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '1.75rem 1rem',
        borderRight: '1px solid #4a1314'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Logotipo Técnico */}
          <div style={{ padding: '0 0.75rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff', letterSpacing: '-0.3px' }}>
              Podologia & Gestão
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#e0c9c9', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginTop: '2px' }}>
              Painel Profissional
            </span>
          </div>

          {/* Navegação com Alto Contraste */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {menuItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--border-radius-sm)',
                  fontSize: '0.9rem',
                  fontWeight: isActive ? '600' : '500',
                  color: isActive ? '#ffffff' : '#f0dcdc',
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                  transition: 'all var(--transition-fast)'
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Rodapé da Sidebar - Identificação da Profissional */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem',
          backgroundColor: 'rgba(0, 0, 0, 0.18)',
          borderRadius: 'var(--border-radius-sm)'
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '700',
            fontSize: '0.85rem'
          }}>
            AS
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#ffffff' }}>Ana Souza</div>
            <div style={{ fontSize: '0.75rem', color: '#e0c9c9' }}>Podóloga & Manicure</div>
          </div>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main style={{ flex: 1, padding: '2rem 2.5rem', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}