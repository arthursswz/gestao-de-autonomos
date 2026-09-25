import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export function Clientes() {
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('Todos');

  const clientes = [
    { id: 1, nome: 'Maria Silva', telefone: '(98) 98845-1234', condicao: 'Diabética / Unha Encravada', ultimoServico: 'Podologia Clínica', ultimaData: '22/09/2026', totalVisitas: 12 },
    { id: 2, nome: 'Juliana Santos', telefone: '(98) 98112-9988', condicao: 'Sem restrições', ultimoServico: 'Manicure Clássica', ultimaData: '18/09/2026', totalVisitas: 5 },
    { id: 3, nome: 'Carla Mendes', telefone: '(98) 98722-3344', condicao: 'Calosidade severa', ultimoServico: 'Desbastamento de Calos', ultimaData: '14/09/2026', totalVisitas: 8 },
    { id: 4, nome: 'Francisca Ferreira', telefone: '(98) 98901-5566', condicao: 'Diabética', ultimoServico: 'Podogeriatria', ultimaData: '10/09/2026', totalVisitas: 19 },
    { id: 5, nome: 'Fernanda Lima', telefone: '(98) 98433-7711', condicao: 'Sensibilidade dérmica', ultimoServico: 'Spa dos Pés', ultimaData: '02/09/2026', totalVisitas: 3 }
  ];

  const clientesFiltrados = clientes.filter(c => {
    const matchBusca = c.nome.toLowerCase().includes(busca.toLowerCase()) || c.telefone.includes(busca);
    const matchFiltro = filtroTipo === 'Todos' 
      ? true 
      : filtroTipo === 'Diabéticos' 
        ? c.condicao.toLowerCase().includes('diabétic')
        : c.ultimoServico.toLowerCase().includes('podologia');
    return matchBusca && matchFiltro;
  });

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Base de Clientes & Fichas Clínicas
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Controle de histórico e prontuários de atendimento (UC02 / UC06)
          </p>
        </div>
        <button style={{
          padding: '0.65rem 1.25rem',
          backgroundColor: 'var(--color-primary)',
          color: '#ffffff',
          borderRadius: 'var(--border-radius-sm)',
          fontSize: '0.875rem',
          fontWeight: '600',
          boxShadow: 'var(--shadow-sm)'
        }}>
          Novo Cadastro
        </button>
      </header>

      {/* Barra de Filtros e Busca */}
      <section className="card-interactive" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Buscar por nome ou telefone..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{
            flex: '1 1 300px',
            padding: '0.65rem 1rem',
            borderRadius: 'var(--border-radius-sm)',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--color-background)',
            fontSize: '0.9rem',
            outline: 'none'
          }}
        />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['Todos', 'Diabéticos', 'Podologia'].map((tipo) => (
            <button
              key={tipo}
              onClick={() => setFiltroTipo(tipo)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--border-radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: filtroTipo === tipo ? 'var(--color-primary)' : 'var(--color-surface)',
                color: filtroTipo === tipo ? '#ffffff' : 'var(--text-secondary)',
                fontSize: '0.85rem',
                fontWeight: '500'
              }}
            >
              {tipo}
            </button>
          ))}
        </div>
      </section>

      {/* Tabela de Clientes */}
      <div className="card-interactive" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-background)', borderBottom: '1px solid var(--border-color)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.85rem 1.25rem' }}>Cliente</th>
                <th style={{ padding: '0.85rem 1.25rem' }}>Telefone</th>
                <th style={{ padding: '0.85rem 1.25rem' }}>Condição Clínica / Observação</th>
                <th style={{ padding: '0.85rem 1.25rem' }}>Último Atendimento</th>
                <th style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.map((cliente) => (
                <tr key={cliente.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
                  <td style={{ padding: '1rem 1.25rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                    <Link to={`/admin/clientes/${cliente.id}`} style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
                      {cliente.nome}
                    </Link>
                  </td>
                  <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>{cliente.telefone}</td>
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      backgroundColor: cliente.condicao.includes('Diabétic') ? 'var(--color-danger-bg)' : 'var(--color-secondary)',
                      color: cliente.condicao.includes('Diabétic') ? 'var(--color-danger)' : 'var(--text-secondary)'
                    }}>
                      {cliente.condicao}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>
                    <div>{cliente.ultimoServico}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cliente.ultimaData}</div>
                  </td>
                  <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                    <Link
                      to={`/admin/clientes/${cliente.id}`}
                      style={{
                        padding: '0.4rem 0.8rem',
                        backgroundColor: 'var(--color-secondary)',
                        color: 'var(--color-primary)',
                        borderRadius: 'var(--border-radius-sm)',
                        fontSize: '0.8rem',
                        fontWeight: '600'
                      }}
                    >
                      Abrir Ficha
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}