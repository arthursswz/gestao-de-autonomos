import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    // Como esta fase é puramente visual (mockada), redirecionamos diretamente para o painel admin
    navigate('/admin');
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--color-secondary)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--border-radius-lg)',
        boxShadow: 'var(--shadow-md)',
        border: '1px solid var(--border-color)',
        padding: '2.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
      }}>
        
        {/* Cabeçalho do Card */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🌸</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-primary)' }}>Beleza & Saúde</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Aceda à sua área profissional</p>
        </div>

        {/* Formulário de Login */}
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ana.souza@belezaesaude.com" 
              required
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--border-radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--color-background)',
                fontSize: '0.95rem',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Palavra-passe</label>
            <input 
              type="password" 
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••" 
              required
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--border-radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--color-background)',
                fontSize: '0.95rem',
                outline: 'none'
              }}
            />
          </div>

          <button 
            type="submit"
            style={{
              marginTop: '0.5rem',
              padding: '0.85rem',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              borderRadius: 'var(--border-radius-sm)',
              fontWeight: '600',
              fontSize: '1rem',
              transition: 'background-color 0.2s',
              boxShadow: '0 4px 6px rgba(92, 26, 27, 0.2)'
            }}
          >
            Entrar no Sistema
          </button>

        </form>

        <div style={{ textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <a href="/" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>
            &larr; Voltar para o site público
          </a>
        </div>

      </div>
    </div>
  );
}