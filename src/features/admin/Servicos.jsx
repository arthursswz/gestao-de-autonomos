import React, { useState } from 'react';

export function Servicos() {
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');
  const [modalAberto, setModalAberto] = useState(false);

  const [listaServicos, setListaServicos] = useState([
    {
      id: 1,
      nome: 'Tratamento de Unha Encravada (Onicocriptose)',
      categoria: 'Podologia',
      duracao: '60 min',
      preco: 'R$ 110,00',
      custoMaterial: 'R$ 18,00',
      descricao: 'Desobstrução de espícula, assepsia cirúrgica e curativo oclusivo antibacteriano.'
    },
    {
      id: 2,
      nome: 'Desbastamento de Calosidades Plantares',
      categoria: 'Podologia',
      duracao: '45 min',
      preco: 'R$ 90,00',
      custoMaterial: 'R$ 12,00',
      descricao: 'Remoção mecânica de hiperqueratose no calcâneo e antepé com bisturi estéril.'
    },
    {
      id: 3,
      nome: 'Podogeriatria Preventiva (Pé Diabético)',
      categoria: 'Podologia',
      duracao: '60 min',
      preco: 'R$ 120,00',
      custoMaterial: 'R$ 15,00',
      descricao: 'Corte anatómico reto, desbaste profilático e hidratação com baixa fricção.'
    },
    {
      id: 4,
      nome: 'Manicure Clássica',
      categoria: 'Manicure',
      duracao: '45 min',
      preco: 'R$ 50,00',
      custoMaterial: 'R$ 6,00',
      descricao: 'Higienização, cutilagem técnica e esmaltação convencional com esterilização completa.'
    },
    {
      id: 5,
      nome: 'Spa dos Pés com Esfoliação Oclusiva',
      categoria: 'Podologia',
      duracao: '60 min',
      preco: 'R$ 130,00',
      custoMaterial: 'R$ 22,00',
      descricao: 'Imersão antisséptica, esfoliação com ureia e massagem relaxante descompressiva.'
    }
  ]);

  const [novoServico, setNovoServico] = useState({
    nome: '',
    categoria: 'Podologia',
    duracao: '60 min',
    preco: '',
    custoMaterial: '',
    descricao: ''
  });

  const servicosFiltrados = listaServicos.filter((item) => {
    if (filtroCategoria === 'Todos') return true;
    return item.categoria === filtroCategoria;
  });

  const handleSalvarServico = (e) => {
    e.preventDefault();
    if (!novoServico.nome || !novoServico.preco) return;

    const item = {
      id: Date.now(),
      nome: novoServico.nome,
      categoria: novoServico.categoria,
      duracao: novoServico.duracao,
      preco: `R$ ${parseFloat(novoServico.preco).toFixed(2).replace('.', ',')}`,
      custoMaterial: `R$ ${parseFloat(novoServico.custoMaterial || 0).toFixed(2).replace('.', ',')}`,
      descricao: novoServico.descricao || 'Procedimento padronizado sem notas complementares.'
    };

    setListaServicos([item, ...listaServicos]);
    setModalAberto(false);
    setNovoServico({
      nome: '',
      categoria: 'Podologia',
      duracao: '60 min',
      preco: '',
      custoMaterial: '',
      descricao: ''
    });
  };

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      
      {/* Cabeçalho da Página */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '700', color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>
            Catálogo de Serviços & Procedimentos
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Registo de protocolos clínicos, tempo de atendimento e precificação (UC01 / UC03)
          </p>
        </div>

        <button
          onClick={() => setModalAberto(true)}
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
          + Novo Procedimento
        </button>
      </header>

      {/* Filtros por Segmento */}
      <section className="card-interactive" style={{ padding: '0.85rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>
          Filtrar por especialidade:
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['Todos', 'Podologia', 'Manicure'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFiltroCategoria(cat)}
              style={{
                padding: '0.45rem 1rem',
                borderRadius: 'var(--border-radius-sm)',
                border: '1px solid var(--border-color)',
                backgroundColor: filtroCategoria === cat ? 'var(--color-primary)' : 'var(--color-surface)',
                color: filtroCategoria === cat ? '#ffffff' : 'var(--text-secondary)',
                fontSize: '0.85rem',
                fontWeight: '600'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Grelha de Cartões Técnicos dos Serviços */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {servicosFiltrados.map((srv) => (
          <div
            key={srv.id}
            className="card-interactive"
            style={{
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1.25rem',
              borderLeft: srv.categoria === 'Podologia' ? '4px solid var(--color-primary)' : '4px solid var(--border-color)'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '4px',
                  backgroundColor: srv.categoria === 'Podologia' ? 'var(--color-primary-light)' : 'var(--color-secondary)',
                  color: srv.categoria === 'Podologia' ? 'var(--color-primary)' : 'var(--text-primary)'
                }}>
                  {srv.categoria}
                </span>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>
                  Tempo: {srv.duracao}
                </span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '0.35rem' }}>
                {srv.nome}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem', lineHeight: '1.5' }}>
                {srv.descricao}
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Valor Cobrado</span>
                <strong style={{ fontSize: '1.2rem', color: 'var(--color-primary)' }}>{srv.preco}</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Insumos/Mat.</span>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>{srv.custoMaterial}</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Modal de Registo de Procedimento (UC01) */}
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
          <div className="card-interactive animate-scale" style={{ width: '100%', maxWidth: '480px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', backgroundColor: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--text-primary)' }}>Registar Procedimento</h3>
              <button onClick={() => setModalAberto(false)} style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>✕</button>
            </div>

            <form onSubmit={handleSalvarServico} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Título do Procedimento *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex.: Tratamento de Granuloma"
                  value={novoServico.nome}
                  onChange={(e) => setNovoServico({ ...novoServico, nome: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Área de Atuação</label>
                  <select
                    value={novoServico.categoria}
                    onChange={(e) => setNovoServico({ ...novoServico, categoria: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none', backgroundColor: '#ffffff' }}
                  >
                    <option value="Podologia">Podologia</option>
                    <option value="Manicure">Manicure</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Duração Média</label>
                  <select
                    value={novoServico.duracao}
                    onChange={(e) => setNovoServico({ ...novoServico, duracao: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none', backgroundColor: '#ffffff' }}
                  >
                    <option value="30 min">30 min</option>
                    <option value="45 min">45 min</option>
                    <option value="60 min">60 min</option>
                    <option value="90 min">90 min</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Preço de Tabela (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="100.00"
                    value={novoServico.preco}
                    onChange={(e) => setNovoServico({ ...novoServico, preco: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Custo Material (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="15.00"
                    value={novoServico.custoMaterial}
                    onChange={(e) => setNovoServico({ ...novoServico, custoMaterial: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Descrição e Cuidados Pré/Pós</label>
                <textarea
                  rows="2"
                  placeholder="Orientações e detalhes do protocolo técnico"
                  value={novoServico.descricao}
                  onChange={(e) => setNovoServico({ ...novoServico, descricao: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid var(--border-color)', outline: 'none', resize: 'none' }}
                />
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
                  Salvar Procedimento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}