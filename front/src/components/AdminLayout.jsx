import { NavLink, Outlet } from 'react-router-dom';

const links = [
  ['/', 'Resumo'],
  ['/agenda', 'Agenda'],
  ['/clientes', 'Clientes'],
  ['/servicos', 'Serviços'],
  ['/financeiro', 'Financeiro'],
];

export default function AdminLayout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">Gestão de atendimentos<small>Podologia</small></div>
        <nav className="nav" aria-label="Navegação principal">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
