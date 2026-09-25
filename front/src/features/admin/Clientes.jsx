import React from 'react';
import { Link } from 'react-router-dom';

export function Clientes() {
  // --- DADOS MOCKADOS ---
  const clientes = [
    { id: 1, name: 'Maria Silva', phone: '(11) 98765-4321', lastAppointment: '20/05/2026', status: 'Ativa' },
    { id: 2, name: 'Juliana Santos', phone: '(11) 91234-5678', lastAppointment: '18/05/2026', status: 'Ativa' },
    { id: 3, name: 'Ana Costa', phone: '(11) 99876-5432', lastAppointment: '15/05/2026', status: 'Ativa' },
    { id: 4, name: 'Camila Oliveira', phone: '(11) 97654-3210', lastAppointment: '10/05/2026', status: 'Ativa' },
    { id: 5, name: 'Fernanda Lima', phone: '(11) 96543-2109', lastAppointment: '08/05/2026', status: 'Ativa' },
    { id: 6, name: 'Patrícia Souza', phone: '(11) 95432-1098', lastAppointment: '05/05/2026', status: 'Ativa' },
    { id: 7, name: 'Carla Mendes', phone: '(11) 94321-0987', lastAppointment: '02/05/2026', status: 'Ativa' },
  ];

  // Função para pegar as iniciais (Ex: Maria Silva -> MS)
  const getInitials = (name) => {
    const names = name.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
      
      {/* Cabeçalho da Página */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Clientes</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Cadastre, pesquise e acompanhe seus clientes</p>
        </div>
      </header>

      {/* Card Principal (Filtros e Tabela) */}
      <main style={{ 
        backgroundColor: 'var(--color-surface)', 
        borderRadius: 'var(--border-radius-md)', 
        boxShadow: 'var(--shadow-sm)', 
        border: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        
        {/* Barra de Ferramentas (Pesquisa e Ações) */}
        <div style={{ 
          padding: '1.5rem', 
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          {/* Campo de Pesquisa e Select */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', flex: '1 1 250px', maxWidth: '350px' }}>
              <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
              <input 
                type="text" 
                placeholder="Buscar por nome, telefone ou CPF..." 
                style={{
                  width: '100%',
                  padding: '0.6rem 1rem 0.6rem 2.5rem',
                  borderRadius: 'var(--border-radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--color-background)',
                  outline: 'none',
                  fontSize: '0.9rem'
                }} 
              />
            </div>
            <select style={{
              padding: '0.6rem 1rem',
              borderRadius: 'var(--border-radius-sm)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              outline: 'none',
              cursor: 'pointer'
            }}>
              <option>Todos os clientes</option>
              <option>Ativos</option>
              <option>Inativos</option>
            </select>
          </div>

          {/* Botões de Ação */}
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button style={{
              padding: '0.6rem 1.25rem',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--border-radius-sm)',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--text-primary)',
              fontWeight: '500',
              fontSize: '0.9rem'
            }}>
              Filtros <span>▼</span>
            </button>
            <button style={{
              padding: '0.6rem 1.25rem',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              borderRadius: 'var(--border-radius-sm)',
              fontWeight: '600',
              fontSize: '0.9rem'
            }}>
              + Novo cliente
            </button>
          </div>
        </div>

        {/* Tabela de Clientes */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--color-background)' }}>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Nome</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Telefone</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Último atendimento</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }}>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <Link to={`/admin/clientes/${cliente.id}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ 
                        width: '36px', 
                        height: '36px', 
                        borderRadius: '50%', 
                        backgroundColor: 'var(--color-secondary)', 
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: '700',
                        fontSize: '0.9rem'
                      }}>
                        {getInitials(cliente.name)}
                      </div>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{cliente.name}</span>
                    </Link>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{cliente.phone}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{cliente.lastAppointment}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{ 
                      backgroundColor: 'var(--color-success-bg)', 
                      color: 'var(--color-success)', 
                      padding: '0.25rem 0.6rem', 
                      borderRadius: 'var(--border-radius-sm)', 
                      fontSize: '0.75rem', 
                      fontWeight: '600'
                    }}>
                      {cliente.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Rodapé da Tabela (Paginação) */}
        <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: '4px', color: 'var(--text-muted)' }}>&lt;</button>
            <button style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: '4px', fontWeight: '600' }}>1</button>
            <button style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: '4px', color: 'var(--text-primary)', backgroundColor: 'var(--color-surface)' }}>2</button>
            <button style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: '4px', color: 'var(--text-primary)', backgroundColor: 'var(--color-surface)' }}>3</button>
            <button style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: '4px', color: 'var(--text-muted)' }}>&gt;</button>
          </div>
        </div>

      </main>
    </div>
  );
}