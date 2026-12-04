import { useRef, useState } from 'react';
import { Outlet, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { authSession } from '../../data/services/api.js';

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
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><>{iconPaths[name]}</></svg>;
}

const navItems = [
  { label: 'Visão geral', path: '/admin', icon: 'dashboard' },
  { label: 'Agenda', path: '/admin/agenda', icon: 'calendar' },
  { label: 'Agendamentos', path: '/admin/agendamentos', icon: 'appointments' },
  { label: 'Clientes', path: '/admin/clientes', icon: 'clients' },
  { label: 'Serviços', path: '/admin/servicos', icon: 'services' },
  { label: 'Financeiro', path: '/admin/financeiro', icon: 'finance' },
  { label: 'Configurações', path: '/admin/configuracoes', icon: 'settings' },
];

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef(null);
  if (!authSession.getToken()) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const isActive = (path) => path === '/admin' ? location.pathname === path : location.pathname.startsWith(path);
  const closeMenu = (returnFocus = window.matchMedia('(max-width: 700px)').matches) => {
    setMenuOpen(false);
    if (returnFocus) requestAnimationFrame(() => menuToggleRef.current?.focus());
  };
  const signOut = () => { authSession.clear(); navigate('/login', { replace: true }); };

  return (
    <div className="admin-shell">
      <button ref={menuToggleRef} className="admin-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={() => setMenuOpen(!menuOpen)}>
        <span className="admin-menu-toggle-icon" aria-hidden="true"><i /><i /><i /></span>
        <span>{menuOpen ? 'Fechar menu' : 'Menu'}</span>
      </button>
      {menuOpen && <button className="admin-drawer-scrim" aria-label="Fechar menu de navegação" onClick={closeMenu} />}
      <aside id="admin-navigation" className={`admin-sidebar${menuOpen ? ' is-open' : ''}`} aria-label="Navegação administrativa" onKeyDown={(event) => { if (event.key === 'Escape') closeMenu(true); }}>
        <button className="admin-drawer-close" type="button" onClick={() => closeMenu(true)}>Fechar navegação <span aria-hidden="true">×</span></button>
        <div>
          <Link className="admin-brand" to="/admin" onClick={closeMenu} aria-label="Maria das Graças, início da administração">
            <span className="admin-brand-mark" aria-hidden="true">MG</span>
            <span><strong>Maria das Graças</strong><small>Podologia</small></span>
          </Link>
          <p className="admin-nav-label">GERENCIAMENTO</p>
          <nav className="admin-nav">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return <Link key={item.path} to={item.path} onClick={closeMenu} className={`admin-nav-link${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
                <NavIcon name={item.icon} /><span>{item.label}</span>{active && <span className="admin-nav-indicator" aria-hidden="true" />}
              </Link>;
            })}
          </nav>
        </div>
        <div className="admin-sidebar-footer">
          <div className="admin-profile-mark" aria-hidden="true">MG</div>
          <div className="admin-profile-copy"><strong>Maria das Graças</strong><span>Podóloga</span></div>
          <button className="admin-signout" onClick={signOut} type="button">Sair</button>
        </div>
      </aside>
      <main className="admin-main" id="admin-main" onKeyDown={(event) => { if (event.key === 'Escape') closeMenu(); }}>
        <div className="admin-content"><Outlet /></div>
      </main>
    </div>
  );
}
