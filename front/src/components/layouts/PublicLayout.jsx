import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FOTO_PERFIL } from '../../features/public/landingConfig.js';

export function PublicLayout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const fecharMenu = () => setMenuAberto(false);

  return (
    <div className="page-container public-layout">
      <header className="public-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="Maria das Graças, página inicial" onClick={fecharMenu}>
            <img className="brand-photo" src={FOTO_PERFIL} alt="" />
            <span><strong>Maria das Graças</strong><small>Podologia e Manicure</small></span>
          </Link>
          <button className="menu-toggle" type="button" aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuAberto} aria-controls="public-navigation" onClick={() => setMenuAberto((aberto) => !aberto)}>
            <span /><span />
          </button>
          <nav id="public-navigation" className={`public-nav${menuAberto ? ' is-open' : ''}`} aria-label="Navegação principal">
            <a href="/#servicos" onClick={fecharMenu}>Serviços</a><a href="/#sobre" onClick={fecharMenu}>Sobre</a><a href="/#localizacao" onClick={fecharMenu}>Localização</a>
            <Link className="header-cta" to="/agendamento" onClick={fecharMenu}>Agendar horário</Link>
          </nav>
        </div>
      </header>
      <main className="public-main"><Outlet /></main>
      <footer className="public-footer">
        <div className="section-wrap footer-main"><div className="footer-brand"><Link to="/">Maria das Graças</Link><p>Podologia e Manicure</p></div><div className="footer-links"><a href="/#servicos">Serviços</a><a href="/#sobre">Sobre</a><a href="/#localizacao">Local de atendimento</a><Link to="/agendamento">Agendamento</Link><Link to="/login">Área profissional</Link></div></div>
        <div className="section-wrap footer-bottom"><span>© {new Date().getFullYear()} Maria das Graças</span><span>Podologia e Manicure</span></div>
      </footer>
    </div>
  );
}
