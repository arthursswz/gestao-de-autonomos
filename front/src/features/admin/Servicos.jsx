import React, { useEffect, useState } from 'react';
import { servicosService } from '../../data/services/index.js';

export function Servicos() {
  const [abaAtiva, setAbaAtiva] = useState('Todos');
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;

    servicosService.listar()
      .then(dados => {
        if (ativo) setServicos(dados);
      })
      .catch(() => {
        if (ativo) setErro('Não foi possível carregar os serviços.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  // --- DADOS MOCKADOS ---

  const categorias = ['Todos', 'Manicure', 'Podologia'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
      
      {/* Cabeçalho */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Serviços</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Gerencie seus serviços e categorias</p>
        </div>
        <button style={{ 
          padding: '0.6rem 1.25rem', 
          backgroundColor: 'var(--color-primary)', 
          color: 'white', 
          borderRadius: 'var(--border-radius-sm)', 
          fontWeight: '600', 
          fontSize: '0.9rem' 
        }}>
          + Novo serviço
        </button>
      </header>

      {/* Cartão Principal do Catálogo */}
      <main style={{ 
        backgroundColor: 'var(--color-surface)', 
        borderRadius: 'var(--border-radius-md)', 
        boxShadow: 'var(--shadow-sm)', 
        border: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        
        {/* Abas de Categorias */}
        <div style={{ display: 'flex', gap: '1rem', padding: '0 1.5rem', borderBottom: '1px solid var(--border-color)', overflowX: 'auto' }}>
          {categorias.map(categoria => (
            <button 
              key={categoria}
              onClick={() => setAbaAtiva(categoria)}
              style={{
                padding: '1rem 0.5rem',
                fontWeight: '600',
                fontSize: '0.9rem',
                color: abaAtiva === categoria ? 'var(--color-primary)' : 'var(--text-secondary)',
                borderBottom: abaAtiva === categoria ? '2px solid var(--color-primary)' : '2px solid transparent',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              {categoria}
            </button>
          ))}
        </div>

        {/* Barra de Pesquisa e Filtros */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: '400px' }}>
            <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
            <input 
              type="text" 
              placeholder="Buscar serviço..." 
              style={{
                width: '100%', padding: '0.6rem 1rem 0.6rem 2.5rem', borderRadius: 'var(--border-radius-sm)',
                border: '1px solid var(--border-color)', backgroundColor: 'var(--color-background)',
                outline: 'none', fontSize: '0.9rem'
              }} 
            />
          </div>
          <select style={{
            padding: '0.6rem 1rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)',
            backgroundColor: 'var(--color-surface)', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none'
          }}>
            <option>Status</option>
            <option>Ativos</option>
            <option>Inativos</option>
          </select>
        </div>

        {/* Grelha de Cartões de Serviço */}
        <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {carregando ? (
            <p style={{ color: 'var(--text-secondary)' }}>Carregando serviços...</p>
          ) : erro ? (
            <p role="alert" style={{ color: 'var(--text-secondary)' }}>{erro}</p>
          ) : servicos
            .filter(servico => abaAtiva === 'Todos' || servico.categoria === abaAtiva)
            .map(servico => (
            <div key={servico.id} style={{
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--border-radius-md)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}>
              
              {/* Espaço reservado para Imagem */}
              <div style={{ 
                height: '140px', 
                backgroundColor: 'var(--color-secondary)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--color-primary)',
                fontSize: '2rem'
              }}>
                {servico.categoria === 'Manicure' ? '💅' : '🦶'}
              </div>

              {/* Informações do Serviço */}
              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{servico.nome}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{servico.categoria}</span>
                  </div>
                  <button style={{ color: 'var(--text-muted)', fontWeight: 'bold' }}>⋮</button>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span>⏱️ {servico.duracao}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>{servico.preco}</span>
                  <span style={{ 
                    backgroundColor: 'var(--color-success-bg)', 
                    color: 'var(--color-success)', 
                    padding: '0.2rem 0.6rem', 
                    borderRadius: 'var(--border-radius-sm)', 
                    fontSize: '0.75rem', 
                    fontWeight: '600' 
                  }}>
                    {servico.status}
                  </span>
                </div>
              </div>
              
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}
