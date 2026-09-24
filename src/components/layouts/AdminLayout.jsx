import { Outlet, Link, useLocation } from 'react-router-dom';

export function AdminLayout() {
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin' },
    { label: 'Agenda', path: '/admin/agenda' },
    { label: 'Agendamentos', path: '/admin/agendamentos' },
    { label: 'Clientes', path: '/admin/clientes' },
    { label: 'Serviços', path: '/admin/servicos' },
    { label: 'Financeiro', path: '/admin/financeiro' },
    { label: 'Configurações', path: '/admin/configuracoes' },
  ];

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'row', minHeight: '100vh' }}>
      {/* Sidebar Administrativa */}
      <aside style={{
        backgroundColor: 'var(--color-primary)',
        color: 'var(--text-inverse)',
        width: '260px',
        padding: '2rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        height: '100vh'
      }}>
        <div>
          <div style={{ marginBottom: '2.5rem', paddingLeft: '0.75rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '700', letterSpacing: '-0.5px' }}>Beleza & Saúde</h2>
            <span style={{ fontSize: '0.8rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '1px' }}>Profissional</span>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    padding: '0.8rem 1rem',
                    borderRadius: 'var(--border-radius-sm)',
                    fontWeight: active ? '600' : '400',
                    backgroundColor: active ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                    color: 'var(--text-inverse)',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Perfil no rodapé da Sidebar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          paddingTop: '1rem'
        }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-secondary)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '0.9rem'
          }}>
            AS
          </div>
          <div>
            <p style={{ fontSize: '0.9rem', fontWeight: '600', lineHeight: '1.2' }}>Ana Souza</p>
            <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>Profissional</span>
          </div>
        </div>
      </aside>

      {/* Área Principal de Conteúdo */}
      <main style={{ flex: 1, padding: '2rem 2.5rem', backgroundColor: 'var(--color-background)', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}