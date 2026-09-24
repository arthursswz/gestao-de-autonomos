import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export function PublicLayout() {
  return (
    <div className="page-container" style={{ backgroundColor: 'var(--color-background)' }}>
      
      {/* Cabeçalho Público */}
      <header style={{ 
        backgroundColor: 'var(--color-surface)', 
        borderBottom: '1px solid var(--border-color)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🌸</span>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-primary)', lineHeight: '1.1' }}>Beleza & Saúde</h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', letterSpacing: '1px', textTransform: 'uppercase' }}>Estética & Cuidado</span>
            </div>
          </Link>

          <nav style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            {/* Escondido em telemóveis, mas visível em ecrãs maiores (simulação simples com flex) */}
            <div style={{ display: 'flex', gap: '1.5rem', fontWeight: '500', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
              <a href="#sobre" style={{ transition: 'color 0.2s' }}>Sobre mim</a>
              <a href="#servicos" style={{ transition: 'color 0.2s' }}>Serviços</a>
            </div>
            
            <Link to="/agendamento" style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              borderRadius: 'var(--border-radius-md)',
              fontWeight: '600',
              fontSize: '0.95rem',
              transition: 'background-color 0.2s',
              boxShadow: '0 4px 6px rgba(92, 26, 27, 0.2)'
            }}>
              Agendar Horário
            </Link>
          </nav>
        </div>
      </header>

      {/* Área de Conteúdo da Landing Page */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Rodapé Público */}
      <footer style={{ 
        backgroundColor: 'var(--color-primary)', 
        color: 'var(--color-secondary)',
        padding: '3rem 2rem 1.5rem 2rem',
        marginTop: 'auto'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
            <div style={{ maxWidth: '300px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'white', marginBottom: '1rem' }}>Beleza & Saúde</h2>
              <p style={{ fontSize: '0.9rem', opacity: 0.8, lineHeight: '1.6' }}>Cuidar de si é o nosso principal objetivo. Especialistas em saúde dos pés e estética das mãos.</p>
            </div>
            <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <h4 style={{ color: 'white', marginBottom: '0.5rem', fontWeight: '600' }}>Contactos</h4>
                <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>📞 (11) 99999-9999</span>
                <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>✉️ ola@belezaesaude.com</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <h4 style={{ color: 'white', marginBottom: '0.5rem', fontWeight: '600' }}>Endereço</h4>
                <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>Rua das Flores, 123</span>
                <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>São Paulo / SP</span>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', textAlign: 'center', fontSize: '0.8rem', opacity: 0.6 }}>
            &copy; 2026 Beleza & Saúde. Todos os direitos reservados.
          </div>
        </div>
      </footer>
      
    </div>
  );
}