import React, { useState } from 'react';

export function Agenda() {
  const [visualizacao, setVisualizacao] = useState('Dia'); // 'Dia', 'Semana', 'Mes'
  const [modalAberto, setModalAberto] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');

  // Formulário de novo agendamento
  const [novoAgendamento, setNovoAgendamento] = useState({
    cliente: '',
    servico: 'Podologia Clínica',
    categoria: 'Podologia',
    dia: '2026-09-26',
    hora: '10:00',
    duracao: '60 min'
  });

  // Lista simulada de horários cadastrados
  const [agendamentos, setAgendamentos] = useState([
    { id: 1, dia: '2026-09-26', hora: '08:00', duracao: '60 min', cliente: 'Maria Silva', servico: 'Manicure Clássica', categoria: 'Manicure', status: 'Confirmado' },
    { id: 2, dia: '2026-09-26', hora: '09:30', duracao: '60 min', cliente: 'Juliana Santos', servico: 'Podologia Clínica', categoria: 'Podologia', status: 'Em andamento' },
    { id: 3, dia: '2026-09-26', hora: '11:00', duracao: '60 min', cliente: 'Ana Costa', servico: 'Manicure Clássica', categoria: 'Manicure', status: 'Confirmado' },
    { id: 4, dia: '2026-09-26', hora: '14:00', duracao: '60 min', cliente: 'Carla Mendes', servico: 'Desbastamento de Calos', categoria: 'Podologia', status: 'Confirmado' },
    { id: 5, dia: '2026-09-27', hora: '09:00', duracao: '60 min', cliente: 'Francisca Ferreira', servico: 'Podogeriatria Preventiva', categoria: 'Podologia', status: 'Confirmado' },
    { id: 6, dia: '2026-09-28', hora: '15:00', duracao: '60 min', cliente: 'Fernanda Lima', servico: 'Spa dos Pés', categoria: 'Podologia', status: 'Confirmado' }
  ]);

  const horasGrade = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
  const diasSemana = [
    { label: 'Seg 21/09', data: '2026-09-21' },
    { label: 'Ter 22/09', data: '2026-09-22' },
    { label: 'Qua 23/09', data: '2026-09-23' },
    { label: 'Qui 24/09', data: '2026-09-24' },
    { label: 'Sex 25/09', data: '2026-09-25' },
    { label: 'Sáb 26/09', data: '2026-09-26' }
  ];

  const corStatus = (status, categoria) => {
    if (categoria === 'Manicure') {
      return { bg: '#fee2e2', border: 'var(--color-primary)', text: 'var(--color-primary)' };
    }
    return { bg: '#eaf5ee', border: 'var(--color-success)', text: 'var(--color-success)' };
  };

  const handleSalvarAgendamento = (e) => {
    e.preventDefault();
    setMensagemErro('');

    // Verificação de conflito de horário (UC11)
    const conflito = agendamentos.some(
      (a) => a.dia === novoAgendamento.dia && a.hora === novoAgendamento.hora
    );

    if (conflito) {
      setMensagemErro(`Conflito de agenda: o horário das ${novoAgendamento.hora} já possui atendimento marcado!`);
      return;
    }

    const item = {
      id: Date.now(),
      ...novoAgendamento,
      status: 'Confirmado'
    };

    setAgendamentos([...agendamentos, item]);
    setModalAberto(false);
    setNovoAgendamento({
      cliente: '',
      servico: 'Podologia Clínica',
      categoria: 'Podologia',
      dia: '2026-09-26',
      hora: '10:00',
      duracao: '60 min'
    });
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}>
      
      {/* Cabeçalho */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Agenda Operacional
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Visualização e gestão de horários de atendimento (UC03 / UC05)
          </p>
        </div>

        <button
          onClick={() => { setMensagemErro(''); setModalAberto(true); }}
          style={{
            padding: '0.65rem 1.25rem',
            backgroundColor: 'var(--color-primary)',
            color: '#ffffff',
            borderRadius: 'var(--border-radius-sm)',
            fontSize: '0.875rem',
            fontWeight: '600',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          + Novo Agendamento
        </button>
      </header>

      {/* Barra de Ferramentas da Agenda */}
      <section className="card-interactive" style={{ padding: '0.75rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button style={{ padding: '0.35rem 0.65rem', border: '1px solid var(--border-color)', borderRadius: '4px', fontSize: '0.85rem' }}>&lt;</button>
          <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
            {visualizacao === 'Dia' ? '26 de Setembro de 2026 (Sábado)' : visualizacao === 'Semana' ? 'Semana de 21 a 26 de Setembro de 2026' : 'Setembro de 2026'}
          </strong>
          <button style={{ padding: '0.35rem 0.65rem', border: '1px solid var(--border-color)', borderRadius: '4px', fontSize: '0.85rem' }}>&gt;</button>
        </div>

        {/* Alternador de Visualização (Dia, Semana, Mês) */}
        <div style={{ display: 'flex', backgroundColor: 'var(--color-background)', padding: '0.25rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)' }}>
          {['Dia', 'Semana', 'Mes'].map((modo) => (
            <button
              key={modo}
              onClick={() => setVisualizacao(modo)}
              style={{
                padding: '0.45rem 1rem',
                borderRadius: '4px',
                fontSize: '0.85rem',
                fontWeight: '600',
                backgroundColor: visualizacao === modo ? 'var(--color-primary)' : 'transparent',
                color: visualizacao === modo ? '#ffffff' : 'var(--text-secondary)'
              }}
            >
              {modo === 'Mes' ? 'Mês' : modo}
            </button>
          ))}
        </div>
      </section>

      {/* Conteúdo da Agenda de Acordo com a Visualização */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 260px', gap: '1.25rem', alignItems: 'start' }}>
        
        {/* Grade Principal */}
        <div className="card-interactive" style={{ padding: '1.25rem', overflowX: 'auto', minHeight: '520px' }}>
          
          {/* MODO 1: VISUALIZAÇÃO DIA */}
          {visualizacao === 'Dia' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {horasGrade.map((hora) => {
                const agendadosNestaHora = agendamentos.filter(
                  (a) => a.dia === '2026-09-26' && a.hora.startsWith(hora.substring(0, 2))
                );

                return (
                  <div key={hora} style={{ display: 'flex', minHeight: '62px', borderBottom: '1px solid var(--border-color)', alignItems: 'center' }}>
                    <div style={{ width: '65px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                      {hora}
                    </div>
                    <div style={{ flex: 1, display: 'flex', gap: '0.75rem', padding: '0.25rem 0' }}>
                      {agendadosNestaHora.length > 0 ? (
                        agendadosNestaHora.map((item) => {
                          const estilo = corStatus(item.status, item.categoria);
                          return (
                            <div
                              key={item.id}
                              style={{
                                flex: 1,
                                padding: '0.55rem 0.85rem',
                                backgroundColor: estilo.bg,
                                borderLeft: `4px solid ${estilo.border}`,
                                borderRadius: '4px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <div>
                                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: estilo.text }}>
                                  {item.hora} - {item.duracao}
                                </span>
                                <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)' }}>{item.cliente}</h4>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.servico}</span>
                              </div>
                              <span style={{ fontSize: '0.75rem', fontWeight: '600', padding: '0.2rem 0.5rem', backgroundColor: '#ffffff', borderRadius: '4px' }}>
                                {item.status}
                              </span>
                            </div>
                          );
                        })
                      ) : (
                        <div style={{ height: '100%', width: '100%', border: '1px dashed transparent' }} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* MODO 2: VISUALIZAÇÃO SEMANA */}
          {visualizacao === 'Semana' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(130px, 1fr))', gap: '0.5rem' }}>
              {diasSemana.map((dia) => {
                const agendadosDia = agendamentos.filter((a) => a.dia === dia.data);
                return (
                  <div key={dia.data} style={{ border: '1px solid var(--border-color)', borderRadius: '6px', minHeight: '440px', backgroundColor: 'var(--color-surface)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '0.6rem', textAlign: 'center', backgroundColor: 'var(--color-background)', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                      {dia.label}
                    </div>
                    <div style={{ padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                      {agendadosDia.map((item) => {
                        const estilo = corStatus(item.status, item.categoria);
                        return (
                          <div
                            key={item.id}
                            style={{
                              padding: '0.45rem',
                              backgroundColor: estilo.bg,
                              borderLeft: `3px solid ${estilo.border}`,
                              borderRadius: '4px',
                              fontSize: '0.75rem'
                            }}
                          >
                            <strong>{item.hora}</strong> - {item.cliente}
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>{item.servico}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* MODO 3: VISUALIZAÇÃO MÊS */}
          {visualizacao === 'Mes' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.35rem' }}>
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
                <div key={d} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', padding: '0.4rem' }}>
                  {d}
                </div>
              ))}
              {Array.from({ length: 30 }).map((_, idx) => {
                const diaNum = idx + 1;
                const temAgendamento = diaNum === 26 || diaNum === 27 || diaNum === 28;
                return (
                  <div
                    key={idx}
                    style={{
                      height: '75px',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '0.35rem',
                      backgroundColor: diaNum === 26 ? 'var(--color-secondary)' : '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span style={{ fontSize: '0.75rem', fontWeight: diaNum === 26 ? '700' : '500', color: 'var(--text-primary)' }}>
                      {diaNum}
                    </span>
                    {temAgendamento && (
                      <span style={{ fontSize: '0.65rem', backgroundColor: 'var(--color-primary)', color: '#ffffff', padding: '0.1rem 0.3rem', borderRadius: '3px', textAlign: 'center' }}>
                        {diaNum === 26 ? '4 clientes' : '1 cliente'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Painel Lateral: Legenda e Métricas Rápidas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card-interactive" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
              Legenda de Categorias
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '12px', height: '12px', backgroundColor: '#eaf5ee', border: '1px solid var(--color-success)', borderRadius: '2px' }} />
                <span>Podologia Clínica (Verde)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '12px', height: '12px', backgroundColor: '#fee2e2', border: '1px solid var(--color-primary)', borderRadius: '2px' }} />
                <span>Manicure & Estética (Vinho)</span>
              </div>
            </div>
          </div>

          <div className="card-interactive" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Horários de Hoje
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              4 horários preenchidos.<br />
              Próximo vago: <strong>12:00 às 14:00</strong>.
            </p>
          </div>
        </div>

      </div>

      {/* Modal Novo Agendamento (UC03 / UC11) */}
      {modalAberto && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card-interactive animate-scale" style={{ width: '100%', maxWidth: '460px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', backgroundColor: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)' }}>Novo Agendamento</h3>
              <button onClick={() => setModalAberto(false)} style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>✕</button>
            </div>

            {mensagemErro && (
              <div style={{ padding: '0.65rem', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', border: '1px solid #fecaca', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600' }}>
                {mensagemErro}
              </div>
            )}

            <form onSubmit={handleSalvarAgendamento} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Nome da Cliente *</label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo"
                  value={novoAgendamento.cliente}
                  onChange={(e) => setNovoAgendamento({ ...novoAgendamento, cliente: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Procedimento</label>
                <select
                  value={novoAgendamento.servico}
                  onChange={(e) => {
                    const serv = e.target.value;
                    const cat = serv.includes('Manicure') ? 'Manicure' : 'Podologia';
                    setNovoAgendamento({ ...novoAgendamento, servico: serv, categoria: cat });
                  }}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none', backgroundColor: '#ffffff' }}
                >
                  <option value="Podologia Clínica">Podologia Clínica (60 min)</option>
                  <option value="Tratamento Unha Encravada">Tratamento de Unha Encravada (60 min)</option>
                  <option value="Desbastamento de Calos">Desbastamento de Calos (45 min)</option>
                  <option value="Manicure Clássica">Manicure Clássica (45 min)</option>
                  <option value="Spa dos Pés">Spa dos Pés (60 min)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Data</label>
                  <input
                    type="date"
                    required
                    value={novoAgendamento.dia}
                    onChange={(e) => setNovoAgendamento({ ...novoAgendamento, dia: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Horário</label>
                  <select
                    value={novoAgendamento.hora}
                    onChange={(e) => setNovoAgendamento({ ...novoAgendamento, hora: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none', backgroundColor: '#ffffff' }}
                  >
                    {horasGrade.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  style={{ padding: '0.6rem 1rem', borderRadius: '4px', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontWeight: '600' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{ padding: '0.6rem 1.25rem', backgroundColor: 'var(--color-primary)', color: '#ffffff', borderRadius: '4px', fontWeight: '600' }}
                >
                  Confirmar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}