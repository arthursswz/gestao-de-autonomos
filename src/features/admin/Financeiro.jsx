import React, { useState } from 'react';

export function Financeiro() {
  const [periodo, setPeriodo] = useState('Mes');
  const [modalAberto, setModalAberto] = useState(false);
  const [novoPagamento, setNovoPagamento] = useState({
    cliente: '',
    servico: 'Podologia Geral',
    valor: '',
    canal: 'Pix Direto',
    status: 'Recebido'
  });

  // Dados dinâmicos por período
  const dadosPorPeriodo = {
    Hoje: {
      faturamento: 'R$ 430,00',
      recebido: 'R$ 250,00',
      repasse: 'R$ 180,00',
      custos: 'R$ 45,00',
      pontosSvg: 'M 10,38 L 30,22 L 55,28 L 75,10 L 95,15',
      labels: ['08h', '10h', '12h', '15h', '18h'],
      totalPeriodo: 'R$ 430,00'
    },
    Mes: {
      faturamento: 'R$ 4.250,00',
      recebido: 'R$ 2.850,00',
      repasse: 'R$ 1.400,00',
      custos: 'R$ 380,00',
      pontosSvg: 'M 10,35 Q 30,12 50,26 T 75,15 T 95,8',
      labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
      totalPeriodo: 'R$ 4.250,00'
    },
    Ano: {
      faturamento: 'R$ 48.900,00',
      recebido: 'R$ 33.700,00',
      repasse: 'R$ 15.200,00',
      custos: 'R$ 4.600,00',
      pontosSvg: 'M 10,36 Q 25,30 45,18 T 70,12 T 95,5',
      labels: ['Jan-Mar', 'Abr-Jun', 'Jul-Set', 'Out-Dez'],
      totalPeriodo: 'R$ 48.900,00'
    }
  };

  const [transacoes, setTransacoes] = useState([
    { id: 1, data: '25/09/2026', cliente: 'Maria Silva', servico: 'Tratamento Unha Encravada', valor: 'R$ 110,00', canal: 'Cartão (Salão)', status: 'Pendente Repasse' },
    { id: 2, data: '25/09/2026', cliente: 'Carla Mendes', servico: 'Desbastamento de Calos', valor: 'R$ 90,00', canal: 'Pix Direto', status: 'Recebido' },
    { id: 3, data: '24/09/2026', cliente: 'Juliana Santos', servico: 'Manicure Clássica', valor: 'R$ 50,00', canal: 'Dinheiro', status: 'Recebido' },
    { id: 4, data: '24/09/2026', cliente: 'Francisca Ferreira', servico: 'Podogeriatria Preventiva', valor: 'R$ 120,00', canal: 'Cartão (Salão)', status: 'Pendente Repasse' }
  ]);

  const ativo = dadosPorPeriodo[periodo];

  const handleSalvarRecebimento = (e) => {
    e.preventDefault();
    if (!novoPagamento.cliente || !novoPagamento.valor) return;

    const novo = {
      id: Date.now(),
      data: '25/09/2026',
      cliente: novoPagamento.cliente,
      servico: novoPagamento.servico,
      valor: `R$ ${parseFloat(novoPagamento.valor).toFixed(2).replace('.', ',')}`,
      canal: novoPagamento.canal,
      status: novoPagamento.canal.includes('Cartão') ? 'Pendente Repasse' : 'Recebido'
    };

    setTransacoes([novo, ...transacoes]);
    setModalAberto(false);
    setNovoPagamento({ cliente: '', servico: 'Podologia Geral', valor: '', canal: 'Pix Direto', status: 'Recebido' });
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      
      {/* Cabeçalho Responsivo */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Fluxo Financeiro & Repasses
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Acompanhamento de faturamento, conciliação de cartões e custos (UC07 / UC08)
          </p>
        </div>

        {/* Alternador de Período */}
        <div style={{ display: 'flex', backgroundColor: 'var(--color-surface)', padding: '0.3rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)' }}>
          {['Hoje', 'Mes', 'Ano'].map((item) => (
            <button
              key={item}
              onClick={() => setPeriodo(item)}
              style={{
                padding: '0.5rem 1.1rem',
                borderRadius: '4px',
                fontSize: '0.85rem',
                fontWeight: '600',
                backgroundColor: periodo === item ? 'var(--color-primary)' : 'transparent',
                color: periodo === item ? '#ffffff' : 'var(--text-secondary)',
                transition: 'all 0.2s ease'
              }}
            >
              {item === 'Mes' ? 'Mês Atual' : item === 'Ano' ? 'Anual' : item}
            </button>
          ))}
        </div>
      </header>

      {/* Cards com Transição Suave nos Números */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Faturamento Bruto', valor: ativo.faturamento, info: `Consolidado no período (${periodo})` },
          { label: 'Recebido Direto (Pix/Espécie)', valor: ativo.recebido, info: 'Disponível em conta própria' },
          { label: 'Pendente Salão (Cartão)', valor: ativo.repasse, info: 'Aguardando repasse Dom Concept' },
          { label: 'Custos com Insumos', valor: ativo.custos, info: 'Lixas, luvas, bisturis, autoclave' }
        ].map((card, i) => (
          <div key={i} className="card-interactive" style={{ padding: '1.35rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {card.label}
            </span>
            <div key={card.valor} className="animate-scale" style={{ fontSize: '1.65rem', fontWeight: '700', color: 'var(--text-primary)', margin: '0.4rem 0' }}>
              {card.valor}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{card.info}</span>
          </div>
        ))}
      </section>

      {/* Gráfico de Linhas SVG Puro Dinâmico */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        <div className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Curva de Evolução do Faturamento
              </span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Tendência de entradas de {periodo === 'Mes' ? 'deste mês' : periodo === 'Ano' ? 'deste ano' : 'hoje'}
              </p>
            </div>
            <strong style={{ fontSize: '0.95rem', color: 'var(--color-primary)' }}>{ativo.totalPeriodo}</strong>
          </div>

          <div style={{ width: '100%', height: '190px', marginTop: '0.5rem' }}>
            <svg viewBox="0 0 100 45" width="100%" height="100%" preserveAspectRatio="none">
              <line x1="0" y1="10" x2="100" y2="10" stroke="var(--border-color)" strokeWidth="0.3" strokeDasharray="1,1" />
              <line x1="0" y1="22" x2="100" y2="22" stroke="var(--border-color)" strokeWidth="0.3" strokeDasharray="1,1" />
              <line x1="0" y1="34" x2="100" y2="34" stroke="var(--border-color)" strokeWidth="0.3" strokeDasharray="1,1" />

              {/* Traçado da Linha Dinâmica */}
              <path
                d={ativo.pontosSvg}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="1.4"
                strokeLinecap="round"
                style={{ transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.4rem' }}>
              {ativo.labels.map((lb, idx) => (
                <span key={idx}>{lb}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Distribuição por Meio de Pagamento */}
        <div className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Canais de Entrada & Dependência do Salão
            </span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Separação entre recebimento em conta própria vs. repasse Dom Concept
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: '500' }}>Pix Direto</span>
                <strong>58%</strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--color-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '58%', height: '100%', backgroundColor: 'var(--color-primary)' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: '500' }}>Cartão Débito/Crédito (Dom Concept)</span>
                <strong>32%</strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--color-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '32%', height: '100%', backgroundColor: 'var(--color-warning)' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                <span style={{ fontWeight: '500' }}>Dinheiro em Espécie</span>
                <strong>10%</strong>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--color-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: '10%', height: '100%', backgroundColor: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Conciliação do salão ocorre a cada 15 dias corridos.
          </div>
        </div>
      </section>

      {/* Tabela de Transações Recentes + Botão de Ação */}
      <section className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              Registro de Pagamentos (UC07)
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Histórico individual por atendimento e canal</span>
          </div>
          <button
            onClick={() => setModalAberto(true)}
            style={{
              padding: '0.6rem 1.25rem',
              backgroundColor: 'var(--color-primary)',
              color: '#ffffff',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.85rem',
              fontWeight: '600',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            Registrar Recebimento
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '650px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <th style={{ padding: '0.65rem 0.5rem' }}>Data</th>
                <th style={{ padding: '0.65rem 0.5rem' }}>Cliente</th>
                <th style={{ padding: '0.65rem 0.5rem' }}>Procedimento</th>
                <th style={{ padding: '0.65rem 0.5rem' }}>Canal</th>
                <th style={{ padding: '0.65rem 0.5rem' }}>Valor</th>
                <th style={{ padding: '0.65rem 0.5rem', textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {transacoes.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.875rem' }}>
                  <td style={{ padding: '0.9rem 0.5rem', color: 'var(--text-muted)' }}>{item.data}</td>
                  <td style={{ padding: '0.9rem 0.5rem', fontWeight: '600', color: 'var(--text-primary)' }}>{item.cliente}</td>
                  <td style={{ padding: '0.9rem 0.5rem', color: 'var(--text-secondary)' }}>{item.servico}</td>
                  <td style={{ padding: '0.9rem 0.5rem', color: 'var(--text-secondary)' }}>{item.canal}</td>
                  <td style={{ padding: '0.9rem 0.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>{item.valor}</td>
                  <td style={{ padding: '0.9rem 0.5rem', textAlign: 'right' }}>
                    <span style={{
                      backgroundColor: item.status === 'Recebido' ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                      color: item.status === 'Recebido' ? 'var(--color-success)' : 'var(--color-warning)',
                      padding: '0.25rem 0.6rem',
                      borderRadius: 'var(--border-radius-sm)',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Registrar Recebimento (UC07) */}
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
          <div className="card-interactive animate-scale" style={{ width: '100%', maxWidth: '480px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', backgroundColor: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-primary)' }}>Novo Recebimento</h3>
              <button onClick={() => setModalAberto(false)} style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>✕</button>
            </div>

            <form onSubmit={handleSalvarRecebimento} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Nome da Cliente *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex.: Carla Mendes"
                  value={novoPagamento.cliente}
                  onChange={(e) => setNovoPagamento({ ...novoPagamento, cliente: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Procedimento Realizado</label>
                <select
                  value={novoPagamento.servico}
                  onChange={(e) => setNovoPagamento({ ...novoPagamento, servico: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none', backgroundColor: '#ffffff' }}
                >
                  <option value="Podologia Clínica">Podologia Clínica</option>
                  <option value="Tratamento Unha Encravada">Tratamento Unha Encravada</option>
                  <option value="Desbastamento de Calos">Desbastamento de Calos</option>
                  <option value="Manicure Clássica">Manicure Clássica</option>
                  <option value="Spa dos Pés">Spa dos Pés</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Valor Cobrado (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="90.00"
                    value={novoPagamento.valor}
                    onChange={(e) => setNovoPagamento({ ...novoPagamento, valor: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Forma de Cobrança</label>
                  <select
                    value={novoPagamento.canal}
                    onChange={(e) => setNovoPagamento({ ...novoPagamento, canal: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none', backgroundColor: '#ffffff' }}
                  >
                    <option value="Pix Direto">Pix Direto</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Cartão (Salão)">Cartão (Via Salão)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  style={{ padding: '0.65rem 1.25rem', borderRadius: '4px', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontWeight: '600' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{ padding: '0.65rem 1.25rem', backgroundColor: 'var(--color-primary)', color: '#ffffff', borderRadius: '4px', fontWeight: '600' }}
                >
                  Confirmar Recebimento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}