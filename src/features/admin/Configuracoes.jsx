import React, { useState } from 'react';

export function Configuracoes() {
  const [temaAtivo, setTemaAtivo] = useState('bordeaux'); // 'bordeaux' | 'clinico'
  const [abaConfig, setAbaConfig] = useState('horarios'); // 'horarios' | 'perfil' | 'aparencia'

  // Dados do Negócio (UC01)
  const [perfil, setPerfil] = useState({
    nomeProfissional: 'Ana Souza',
    registroTecnico: 'ABPp 14.892-MA',
    salaoParceiro: 'Dom Concept Cabeleireiros',
    porcentagemRepasse: '20', // porcentagem retida pelo salão
    telefone: '(98) 98845-0011',
    intervaloEntreConsultas: '15'
  });

  // Grade Semanal de Atendimento (UC04)
  const [diasSemana, setDiasSemana] = useState([
    { dia: 'Segunda-feira', ativo: true, inicio: '08:00', fim: '18:00', almocoInicio: '12:00', almocoFim: '13:00' },
    { dia: 'Terça-feira', ativo: true, inicio: '08:00', fim: '18:00', almocoInicio: '12:00', almocoFim: '13:00' },
    { dia: 'Quarta-feira', ativo: true, inicio: '08:00', fim: '18:00', almocoInicio: '12:00', almocoFim: '13:00' },
    { dia: 'Quinta-feira', ativo: true, inicio: '08:00', fim: '18:00', almocoInicio: '12:00', almocoFim: '13:00' },
    { dia: 'Sexta-feira', ativo: true, inicio: '08:00', fim: '19:00', almocoInicio: '12:00', almocoFim: '13:00' },
    { dia: 'Sábado', ativo: true, inicio: '08:00', fim: '14:00', almocoInicio: '--', almocoFim: '--' },
    { dia: 'Domingo', ativo: false, inicio: '--', fim: '--', almocoInicio: '--', almocoFim: '--' }
  ]);

  const [salvoFeedback, setSalvoFeedback] = useState(false);

  // Aplicação das variáveis de tema no :root
  const aplicarTema = (tipo) => {
    setTemaAtivo(tipo);
    const root = document.documentElement;
    if (tipo === 'clinico') {
      root.style.setProperty('--color-primary', '#1e4d3f');
      root.style.setProperty('--color-primary-hover', '#16382e');
      root.style.setProperty('--color-primary-light', 'rgba(30, 77, 63, 0.08)');
      root.style.setProperty('--color-secondary', '#e8f0ec');
      root.style.setProperty('--color-secondary-dark', '#d0e0d7');
      root.style.setProperty('--color-background', '#f5f8f6');
    } else {
      root.style.setProperty('--color-primary', '#5c1a1b');
      root.style.setProperty('--color-primary-hover', '#471314');
      root.style.setProperty('--color-primary-light', 'rgba(92, 26, 27, 0.08)');
      root.style.setProperty('--color-secondary', '#f4ece4');
      root.style.setProperty('--color-secondary-dark', '#e8ded4');
      root.style.setProperty('--color-background', '#faf8f5');
    }
  };

  const handleToggleDia = (index) => {
    const novos = [...diasSemana];
    novos[index].ativo = !novos[index].ativo;
    setDiasSemana(novos);
  };

  const handleHorarioChange = (index, campo, valor) => {
    const novos = [...diasSemana];
    novos[index][campo] = valor;
    setDiasSemana(novos);
  };

  const salvarConfiguracoes = (e) => {
    e.preventDefault();
    setSalvoFeedback(true);
    setTimeout(() => setSalvoFeedback(false), 3000);
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      
      {/* Cabeçalho */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Configurações do Estabelecimento
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Definições de expediente, dados do negócio e parâmetros visuais (UC01 / UC04)
          </p>
        </div>

        <button
          onClick={salvarConfiguracoes}
          style={{
            padding: '0.65rem 1.35rem',
            backgroundColor: 'var(--color-primary)',
            color: '#ffffff',
            borderRadius: 'var(--border-radius-sm)',
            fontSize: '0.875rem',
            fontWeight: '600',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {salvoFeedback ? 'Alterações Gravadas' : 'Salvar Alterações'}
        </button>
      </header>

      {/* Abas Superiores */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)' }}>
        {[
          { id: 'horarios', label: 'Horários de Atendimento (UC04)' },
          { id: 'perfil', label: 'Dados do Negócio & Parceria (UC01)' },
          { id: 'aparencia', label: 'Aparência & Temas' }
        ].map((aba) => (
          <button
            key={aba.id}
            onClick={() => setAbaConfig(aba.id)}
            style={{
              padding: '0.75rem 0.5rem',
              fontSize: '0.9rem',
              fontWeight: '600',
              color: abaConfig === aba.id ? 'var(--color-primary)' : 'var(--text-muted)',
              borderBottom: abaConfig === aba.id ? '2px solid var(--color-primary)' : '2px solid transparent'
            }}
          >
            {aba.label}
          </button>
        ))}
      </div>

      {/* ABA 1: Horários de Atendimento (UC04) */}
      {abaConfig === 'horarios' && (
        <section className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              Grade Semanal de Disponibilidade
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Os horários definidos aqui controlam as opções liberadas para agendamento e bloqueiam horas vagas.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {diasSemana.map((item, idx) => (
              <div
                key={item.dia}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '160px 100px 1fr 1fr',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.85rem 1rem',
                  backgroundColor: item.ativo ? 'var(--color-surface)' : 'var(--color-background)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius-sm)',
                  opacity: item.ativo ? 1 : 0.6
                }}
              >
                <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item.dia}</strong>

                <button
                  type="button"
                  onClick={() => handleToggleDia(idx)}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    backgroundColor: item.ativo ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                    color: item.ativo ? 'var(--color-success)' : 'var(--color-danger)',
                    border: '1px solid currentColor'
                  }}
                >
                  {item.ativo ? 'Disponível' : 'Fechado'}
                </button>

                {item.ativo ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Turno:</span>
                    <input
                      type="text"
                      value={item.inicio}
                      onChange={(e) => handleHorarioChange(idx, 'inicio', e.target.value)}
                      style={{ width: '65px', padding: '0.25rem 0.4rem', border: '1px solid var(--border-color)', borderRadius: '4px', textAlign: 'center' }}
                    />
                    <span>às</span>
                    <input
                      type="text"
                      value={item.fim}
                      onChange={(e) => handleHorarioChange(idx, 'fim', e.target.value)}
                      style={{ width: '65px', padding: '0.25rem 0.4rem', border: '1px solid var(--border-color)', borderRadius: '4px', textAlign: 'center' }}
                    />
                  </div>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sem atendimentos programados</span>
                )}

                {item.ativo && item.almocoInicio !== '--' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Almoço:</span>
                    <input
                      type="text"
                      value={item.almocoInicio}
                      onChange={(e) => handleHorarioChange(idx, 'almocoInicio', e.target.value)}
                      style={{ width: '65px', padding: '0.25rem 0.4rem', border: '1px solid var(--border-color)', borderRadius: '4px', textAlign: 'center' }}
                    />
                    <span>às</span>
                    <input
                      type="text"
                      value={item.almocoFim}
                      onChange={(e) => handleHorarioChange(idx, 'almocoFim', e.target.value)}
                      style={{ width: '65px', padding: '0.25rem 0.4rem', border: '1px solid var(--border-color)', borderRadius: '4px', textAlign: 'center' }}
                    />
                  </div>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>-</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ABA 2: Perfil do Negócio e Dom Concept (UC01) */}
      {abaConfig === 'perfil' && (
        <section className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              Dados Profissionais & Salão Parceiro
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Identificação técnica e regras de conciliação financeira com o estabelecimento anfitrião.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Nome da Profissional Responsável</label>
              <input
                type="text"
                value={perfil.nomeProfissional}
                onChange={(e) => setPerfil({ ...perfil, nomeProfissional: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Registro / Certificado de Podologia</label>
              <input
                type="text"
                value={perfil.registroTecnico}
                onChange={(e) => setPerfil({ ...perfil, registroTecnico: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Salão Parceiro / Endereço de Atendimento</label>
              <input
                type="text"
                value={perfil.salaoParceiro}
                onChange={(e) => setPerfil({ ...perfil, salaoParceiro: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Taxa Retida pelo Salão em Cartão (%)</label>
              <input
                type="number"
                value={perfil.porcentagemRepasse}
                onChange={(e) => setPerfil({ ...perfil, porcentagemRepasse: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Intervalo Técnico entre Consultas (Minutos)</label>
              <select
                value={perfil.intervaloEntreConsultas}
                onChange={(e) => setPerfil({ ...perfil, intervaloEntreConsultas: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: '#ffffff' }}
              >
                <option value="0">Sem intervalo (consecutivo)</option>
                <option value="10">10 minutos (higienização básica)</option>
                <option value="15">15 minutos (troca de instrumentos e assepsia)</option>
                <option value="30">30 minutos (autoclave e desinfecção profunda)</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {/* ABA 3: Aparência & Troca de Tema */}
      {abaConfig === 'aparencia' && (
        <section className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              Paleta e Identidade Visual do Sistema
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Selecione o esquema de cores que melhor se adapta à luminosidade da sua cabine de atendimento.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
            
            {/* Opção Tema 1: Vinho Bordeaux */}
            <div
              onClick={() => aplicarTema('bordeaux')}
              style={{
                border: temaAtivo === 'bordeaux' ? '2px solid #5c1a1b' : '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-md)',
                padding: '1.25rem',
                cursor: 'pointer',
                backgroundColor: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                boxShadow: temaAtivo === 'bordeaux' ? 'var(--shadow-md)' : 'none'
              }}
            >
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#5c1a1b' }} />
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#f4ece4', border: '1px solid #d5c8be' }} />
                <strong style={{ fontSize: '0.95rem', color: '#1f2421', marginLeft: '0.25rem' }}>Bordeaux & Off-White</strong>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                Estética tradicional e elegante, com alto contraste nas barras e foco no acolhimento estético.
              </p>
              {temaAtivo === 'bordeaux' && (
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#5c1a1b' }}>● Tema Ativo</span>
              )}
            </div>

            {/* Opção Tema 2: Clínico Cirúrgico */}
            <div
              onClick={() => aplicarTema('clinico')}
              style={{
                border: temaAtivo === 'clinico' ? '2px solid #1e4d3f' : '1px solid var(--border-color)',
                borderRadius: 'var(--border-radius-md)',
                padding: '1.25rem',
                cursor: 'pointer',
                backgroundColor: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                boxShadow: temaAtivo === 'clinico' ? 'var(--shadow-md)' : 'none'
              }}
            >
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#1e4d3f' }} />
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#e8f0ec', border: '1px solid #c0d4ca' }} />
                <strong style={{ fontSize: '0.95rem', color: '#1f2421', marginLeft: '0.25rem' }}>Verde Clínico & Menta</strong>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                Visual voltado à área biomédica e saúde, com tons neutros suaves para reduzir cansaço visual.
              </p>
              {temaAtivo === 'clinico' && (
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#1e4d3f' }}>● Tema Ativo</span>
              )}
            </div>

          </div>
        </section>
      )}

    </div>
  );
}
