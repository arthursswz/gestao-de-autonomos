import { Outlet, Link, useLocation } from 'react-router-dom';

const iconPaths = {
  dashboard: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  appointments: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M8 2v4m8-4v4M8 11h8m-8 4h5" /></>,
  clients: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  services: <><path d="m14.5 6.5 3 3M4 20l4.5-1 11-11a2.12 2.12 0 0 0-3-3l-11 11L4 20Z" /><path d="M3 5h6M3 9h4M15 19h6" /></>,
  finance: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 10h18M7 15h3m7 0h.01M7 2v3m10-3v3" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19 13.5a7.5 7.5 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.5 7.5 0 0 0-2.6-1.5L13.5 2h-4L9 5a7.5 7.5 0 0 0-2.6 1.5L4 5.5 2 9l2 1.5a7.5 7.5 0 0 0 0 3L2 15l2 3.5 2.4-1A7.5 7.5 0 0 0 9 19l.5 3h4l.5-3a7.5 7.5 0 0 0 2.6-1.5l2.4 1L21 15l-2-1.5Z" transform="translate(0 -1) scale(.95)" /></>,
};

function NavIcon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1.2rem', height: '1.2rem', flexShrink: 0 }}>{iconPaths[name]}</svg>;
}

export function AdminLayout() {
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: 'dashboard' },
    { label: 'Agenda', path: '/admin/agenda', icon: 'calendar' },
    { label: 'Agendamentos', path: '/admin/agendamentos', icon: 'appointments' },
    { label: 'Clientes', path: '/admin/clientes', icon: 'clients' },
    { label: 'Serviços', path: '/admin/servicos', icon: 'services' },
    { label: 'Financeiro', path: '/admin/financeiro', icon: 'finance' },
    { label: 'Configurações', path: '/admin/configuracoes', icon: 'settings' },
  ];

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'row', alignItems: 'stretch', minHeight: '100vh' }}>
      {/* Sidebar Administrativa */}
      <aside style={{
        backgroundColor: 'var(--color-primary)',
        color: 'var(--text-inverse)',
        width: 'min(260px, 32vw)',
        minWidth: '220px',
        flexShrink: 0,
        padding: '2rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        alignSelf: 'flex-start',
        height: '100vh',
        minHeight: '100vh'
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
                    fontWeight: active ? '700' : '600',
                    backgroundColor: active ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
                    color: 'var(--text-inverse)',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    fontSize: '0.95rem',
                    minHeight: '2.75rem'
                  }}
                  aria-current={active ? 'page' : undefined}
                >
                  <NavIcon name={item.icon} />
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
      <main style={{ flex: 1, minWidth: 0, minHeight: '100vh', padding: '2rem 2.5rem', backgroundColor: 'var(--color-background)' }}>
        <Outlet />
      </main>
    </div>
  );
}
