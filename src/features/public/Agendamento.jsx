import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export function Agendamento() {
  const [passo, setPasso] = useState(1);
  
  // Estado para armazenar as escolhas da cliente
  const [reserva, setReserva] = useState({
    servico: null,
    data: '',
    horario: '',
    nome: '',
    telefone: '',
    observacoes: ''
  });

  // --- DADOS MOCKADOS ---
  const servicos = [
    { id: 1, nome: 'Manicure Clássica', preco: 'R$ 50,00', duracao: '45 min', icone: '💅' },
    { id: 2, nome: 'Podologia Avançada', preco: 'R$ 90,00', duracao: '60 min', icone: '🦶' },
    { id: 3, nome: 'Spa dos Pés', preco: 'R$ 120,00', duracao: '60 min', icone: '✨' },
    { id: 4, nome: 'Pedicure', preco: 'R$ 60,00', duracao: '45 min', icone: '🌸' },
  ];

  const dias = ['27/05 (Qua)', '28/05 (Qui)', '29/05 (Sex)', '30/05 (Sáb)'];
  const horarios = ['09:00', '10:30', '14:00', '15:30', '17:00'];

  // Funções de navegação entre os passos
  const avancar = () => setPasso(atual => atual + 1);
  const voltar = () => setPasso(atual => atual - 1);

  // Atualizar dados do formulário
  const handleChange = (e) => {
    const { name, value } = e.target;
    setReserva(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div style={{ 
      minHeight: 'calc(100vh - 80px)', 
      backgroundColor: 'var(--color-background)', 
      display: 'flex', 
      justifyContent: 'center', 
      padding: '2rem 1rem' 
    }}>
      <div style={{ 
        width: '100%', 
        maxWidth: '600px', 
        backgroundColor: 'var(--color-surface)', 
        borderRadius: 'var(--border-radius-lg)', 
        boxShadow: 'var(--shadow-md)', 
        border: '1px solid var(--border-color)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        
        {/* Cabeçalho do Wizard */}
        <div style={{ padding: '1.5rem 2rem', backgroundColor: 'var(--color-primary)', color: 'white', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Agendar Horário</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', fontSize: '0.85rem', opacity: 0.9 }}>
            <span style={{ fontWeight: passo === 1 ? '700' : '400' }}>1. Serviço</span> &gt;
            <span style={{ fontWeight: passo === 2 ? '700' : '400' }}>2. Data</span> &gt;
            <span style={{ fontWeight: passo === 3 ? '700' : '400' }}>3. Dados</span> &gt;
            <span style={{ fontWeight: passo >= 4 ? '700' : '400' }}>4. Confirmar</span>
          </div>
        </div>

        {/* Conteúdo Dinâmico com base no Passo Atual */}
        <div style={{ padding: '2rem', flex: 1 }}>
          
          {/* PASSO 1: Escolha do Serviço */}
          {passo === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', textAlign: 'center' }}>Qual serviço deseja realizar?</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {servicos.map(srv => (
                  <div 
                    key={srv.id}
                    onClick={() => setReserva({ ...reserva, servico: srv })}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--border-radius-md)',
                      border: reserva.servico?.id === srv.id ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                      backgroundColor: reserva.servico?.id === srv.id ? 'var(--color-background)' : 'var(--color-surface)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ fontSize: '2rem' }}>{srv.icone}</div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-primary)' }}>{srv.nome}</h4>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>⏱️ {srv.duracao}</span>
                    </div>
                    <div style={{ fontWeight: '700', color: 'var(--color-primary)' }}>{srv.preco}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PASSO 2: Escolha de Data e Hora */}
          {passo === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', textAlign: 'center' }}>Escolha o melhor momento</h3>
              
              <div>
                <span style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>1. Selecione o dia:</span>
                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                  {dias.map(dia => (
                    <button
                      key={dia}
                      onClick={() => setReserva({ ...reserva, data: dia, horario: '' })}
                      style={{
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--border-radius-sm)',
                        border: reserva.data === dia ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                        backgroundColor: reserva.data === dia ? 'var(--color-primary)' : 'var(--color-surface)',
                        color: reserva.data === dia ? 'white' : 'var(--text-primary)',
                        fontWeight: '600',
                        fontSize: '0.85rem',
                        whiteSpace: 'nowrap',
                        cursor: 'pointer'
                      }}
                    >
                      {dia}
                    </button>
                  ))}
                </div>
              </div>

              {reserva.data && (
                <div>
                  <span style={{ display: 'block', marginBottom: '0.75rem', fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>2. Horários disponíveis para {reserva.data}:</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {horarios.map(hora => (
                      <button
                        key={hora}
                        onClick={() => setReserva({ ...reserva, horario: hora })}
                        style={{
                          padding: '0.6rem 1.25rem',
                          borderRadius: 'var(--border-radius-sm)',
                          border: reserva.horario === hora ? '2px solid var(--color-primary)' : '1px solid var(--border-color)',
                          backgroundColor: reserva.horario === hora ? 'var(--color-background)' : 'var(--color-surface)',
                          color: reserva.horario === hora ? 'var(--color-primary)' : 'var(--text-primary)',
                          fontWeight: '600',
                          fontSize: '0.9rem',
                          cursor: 'pointer'
                        }}
                      >
                        {hora}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PASSO 3: Dados Pessoais */}
          {passo === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', textAlign: 'center' }}>Quase lá! Preencha os seus dados.</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Nome completo *</label>
                  <input type="text" name="nome" value={reserva.nome} onChange={handleChange} placeholder="Como gosta de ser chamada?" style={{ padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', outline: 'none' }} />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Telefone / WhatsApp *</label>
                  <input type="tel" name="telefone" value={reserva.telefone} onChange={handleChange} placeholder="(00) 00000-0000" style={{ padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', outline: 'none' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Alguma observação?</label>
                  <textarea name="observacoes" value={reserva.observacoes} onChange={handleChange} placeholder="Ex: Sou diabética, unha inflamada, etc..." rows="3" style={{ padding: '0.75rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', outline: 'none', resize: 'none' }}></textarea>
                </div>
              </div>
            </div>
          )}

          {/* PASSO 4: Resumo e Confirmação */}
          {passo === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', textAlign: 'center' }}>Resumo do Agendamento</h3>
              
              <div style={{ backgroundColor: 'var(--color-background)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Serviço</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{reserva.servico?.nome}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Data e Hora</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{reserva.data} às {reserva.horario}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Profissional</span>
                  <strong style={{ color: 'var(--text-primary)' }}>Ana Souza</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem' }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>Total a pagar</span>
                  <strong style={{ color: 'var(--color-primary)' }}>{reserva.servico?.preco}</strong>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>O pagamento será realizado no local no dia do atendimento.</p>
            </div>
          )}
          
          {/* PASSO 5: Sucesso Final */}
          {passo === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center', textAlign: 'center', padding: '2rem 0' }}>
              <div style={{ width: '80px', height: '80px', backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>✓</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>Agendamento Confirmado!</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>Olá <strong>{reserva.nome}</strong>, o seu horário para <strong>{reserva.servico?.nome}</strong> está marcado para <strong>{reserva.data} às {reserva.horario}</strong>.</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Enviámos uma mensagem de confirmação para o seu WhatsApp.</p>
              <Link to="/" style={{ marginTop: '1rem', padding: '0.8rem 2rem', border: '1px solid var(--color-primary)', color: 'var(--color-primary)', borderRadius: 'var(--border-radius-sm)', fontWeight: '600', textDecoration: 'none' }}>
                Voltar ao Início
              </Link>
            </div>
          )}

        </div>

        {/* Rodapé do Wizard (Botões de Controlo) */}
        {passo < 5 && (
          <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', backgroundColor: 'var(--color-background)' }}>
            
            {passo > 1 ? (
              <button onClick={voltar} style={{ padding: '0.75rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Voltar</button>
            ) : (
              <Link to="/" style={{ padding: '0.75rem 1.5rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Cancelar</Link>
            )}

            {passo < 4 ? (
              <button 
                onClick={avancar} 
                disabled={(passo === 1 && !reserva.servico) || (passo === 2 && (!reserva.data || !reserva.horario)) || (passo === 3 && (!reserva.nome || !reserva.telefone))}
                style={{ 
                  padding: '0.75rem 2rem', 
                  backgroundColor: 'var(--color-primary)', 
                  color: 'white', 
                  borderRadius: 'var(--border-radius-sm)', 
                  fontWeight: '600',
                  opacity: ((passo === 1 && !reserva.servico) || (passo === 2 && (!reserva.data || !reserva.horario)) || (passo === 3 && (!reserva.nome || !reserva.telefone))) ? 0.5 : 1,
                  cursor: ((passo === 1 && !reserva.servico) || (passo === 2 && (!reserva.data || !reserva.horario)) || (passo === 3 && (!reserva.nome || !reserva.telefone))) ? 'not-allowed' : 'pointer'
                }}
              >
                Próximo
              </button>
            ) : (
              <button 
                onClick={avancar} 
                style={{ padding: '0.75rem 2rem', backgroundColor: 'var(--color-success)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: '600' }}
              >
                Confirmar Agendamento
              </button>
            )}

          </div>
        )}
      </div>
    </div>
  );
}