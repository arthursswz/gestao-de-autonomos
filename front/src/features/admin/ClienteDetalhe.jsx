import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';

export function ClienteDetalhe() {
  const { id } = useParams();
  
  // Estado para controlar a aba ativa
  const [abaAtiva, setAbaAtiva] = useState('informacoes');

  // --- DADOS MOCKADOS ---
  const cliente = {
    nome: 'Maria Silva',
    telefone: '(11) 98765-4321',
    status: 'Ativa',
    dataNascimento: '12/03/1985',
    endereco: 'Rua das Flores, 123 - São Paulo/SP',
    preferencias: 'Prefere não informar',
    observacoes: 'Cliente frequente. Gosta de atendimento no período da manhã.'
  };

  const ultimosAtendimentos = [
    { id: 1, data: '20/05/2026', servico: 'Manicure Clássica', profissional: 'Ana Souza', status: 'Concluído' },
    { id: 2, data: '25/04/2026', servico: 'Spa dos Pés', profissional: 'Ana Souza', status: 'Concluído' },
    { id: 3, data: '08/03/2026', servico: 'Manicure Clássica', profissional: 'Ana Souza', status: 'Concluído' },
    { id: 4, data: '02/02/2026', servico: 'Limpeza de Unhas', profissional: 'Ana Souza', status: 'Concluído' },
  ];

  // Estilo para as abas de navegação
  const getTabStyle = (abaId) => ({
    padding: '0.75rem 1rem',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.9rem',
    color: abaAtiva === abaId ? 'var(--color-primary)' : 'var(--text-secondary)',
    borderBottom: abaAtiva === abaId ? '2px solid var(--color-primary)' : '2px solid transparent',
    transition: 'all 0.2s'
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
      
      {/* Botão Voltar */}
      <div>
        <Link to="/admin/clientes" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontWeight: '500', fontSize: '0.9rem' }}>
          <span>&larr;</span> Voltar
        </Link>
      </div>

      {/* Card Principal de Informações */}
      <div style={{ 
        backgroundColor: 'var(--color-surface)', 
        borderRadius: 'var(--border-radius-md)', 
        boxShadow: 'var(--shadow-sm)', 
        border: '1px solid var(--border-color)',
        overflow: 'hidden'
      }}>
        
        {/* Cabeçalho do Cliente */}
        <div style={{ padding: '2rem 2rem 0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ 
              width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#e9d5d5', color: 'var(--color-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: '700'
            }}>
              MS
            </div>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{cliente.nome}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>📞 {cliente.telefone}</span>
                <span style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', padding: '0.2rem 0.6rem', borderRadius: 'var(--border-radius-sm)', fontSize: '0.75rem', fontWeight: '600' }}>
                  {cliente.status}
                </span>
              </div>
            </div>
          </div>
          
          <button style={{ padding: '0.6rem 1.5rem', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: '600', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            ✏️ Editar
          </button>
        </div>

        {/* Abas (Tabs) */}
        <div style={{ display: 'flex', gap: '1rem', padding: '0 2rem', borderBottom: '1px solid var(--border-color)', marginTop: '2rem', overflowX: 'auto' }}>
          <div style={getTabStyle('informacoes')} onClick={() => setAbaAtiva('informacoes')}>Informações</div>
          <div style={getTabStyle('historico_agendamentos')} onClick={() => setAbaAtiva('historico_agendamentos')}>Histórico de agendamentos</div>
          <div style={getTabStyle('historico_atendimentos')} onClick={() => setAbaAtiva('historico_atendimentos')}>Histórico de atendimentos</div>
          <div style={getTabStyle('observacoes')} onClick={() => setAbaAtiva('observacoes')}>Observações</div>
        </div>

        {/* Conteúdo da Aba Ativa (Informações) */}
        {abaAtiva === 'informacoes' && (
          <div style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Informações do cliente</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Nome</span>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{cliente.nome}</p>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Preferências</span>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{cliente.preferencias}</p>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Telefone</span>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{cliente.telefone}</p>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Observações</span>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{cliente.observacoes}</p>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Data de nascimento</span>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{cliente.dataNascimento}</p>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Endereço</span>
                <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{cliente.endereco}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabela de Últimos Atendimentos */}
      <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)' }}>Últimos atendimentos</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-background)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Data</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Serviço</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Profissional</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {ultimosAtendimentos.map((atendimento) => (
                <tr key={atendimento.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-primary)', fontWeight: '500', fontSize: '0.9rem' }}>{atendimento.data}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{atendimento.servico}</td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{atendimento.profissional}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', padding: '0.2rem 0.6rem', borderRadius: 'var(--border-radius-sm)', fontSize: '0.75rem', fontWeight: '600' }}>
                      {atendimento.status}
                    </span>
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