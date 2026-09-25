import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';

export function ClienteDetalhe() {
  const { id } = useParams();
  const [abaAtiva, setAbaAtiva] = useState('prontuario');

  const cliente = {
    nome: 'Maria Silva',
    telefone: '(98) 98845-1234',
    dataNascimento: '12/03/1972 (54 anos)',
    profissao: 'Professora aposentada',
    primeiraConsulta: '14/01/2025',
    diabetes: 'Sim (Tipo 2, sob medicação)',
    alergias: 'Sem relatos',
    sensibilidade: 'Alta no hálux esquerdo',
    observacoesClinicas: 'Tendência a onicocriptose (unha encravada) bilateral no hálux. Exige corte reto anatômico e assepsia redobrada.'
  };

  const historicoProcedimentos = [
    { id: 1, data: '22/09/2026', servico: 'Desbastamento de Calosidade', valor: 'R$ 90,00', pagamento: 'Pix (Direto)', notas: 'Região do calcâneo desbastada com sucesso. Hidratação oclusiva aplicada.' },
    { id: 2, data: '18/08/2026', servico: 'Tratamento de Unha Encravada (Onicocriptose)', valor: 'R$ 110,00', pagamento: 'Cartão (Repasse Salão)', notas: 'Espícula desobstruída sem intercorrências hemorrágicas.' },
    { id: 3, data: '10/07/2026', servico: 'Podologia Geral Preventiva', valor: 'R$ 80,00', pagamento: 'Dinheiro', notas: 'Corte anatômico e lixamento plantar.' }
  ];

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem', width: '100%' }}>
      {/* Navegação Retrô */}
      <div>
        <Link to="/admin/clientes" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: '600' }}>
          ← Voltar para listagem de clientes
        </Link>
      </div>

      {/* Cartão de Identificação Superior */}
      <section className="card-interactive" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>{cliente.nome}</h1>
            <span style={{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>
              Diabética
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Telefone: {cliente.telefone} | Paciente desde {cliente.primeiraConsulta}
          </p>
        </div>
        <button style={{
          padding: '0.6rem 1.25rem',
          backgroundColor: 'var(--color-primary)',
          color: '#ffffff',
          borderRadius: 'var(--border-radius-sm)',
          fontSize: '0.85rem',
          fontWeight: '600'
        }}>
          Registrar Novo Atendimento
        </button>
      </section>

      {/* Seleção de Abas Técnicas */}
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)' }}>
        <button
          onClick={() => setAbaAtiva('prontuario')}
          style={{
            padding: '0.75rem 0.5rem',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: abaAtiva === 'prontuario' ? 'var(--color-primary)' : 'var(--text-muted)',
            borderBottom: abaAtiva === 'prontuario' ? '2px solid var(--color-primary)' : '2px solid transparent'
          }}
        >
          Ficha Clínica & Anamnese
        </button>
        <button
          onClick={() => setAbaAtiva('historico')}
          style={{
            padding: '0.75rem 0.5rem',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: abaAtiva === 'historico' ? 'var(--color-primary)' : 'var(--text-muted)',
            borderBottom: abaAtiva === 'historico' ? '2px solid var(--color-primary)' : '2px solid transparent'
          }}
        >
          Histórico de Atendimentos (UC06)
        </button>
      </div>

      {/* Conteúdo Aba: Prontuário Clínico */}
      {abaAtiva === 'prontuario' && (
        <section className="card-interactive" style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Condição Diabética</span>
            <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '0.2rem' }}>{cliente.diabetes}</p>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sensibilidade e Dor</span>
            <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '0.2rem' }}>{cliente.sensibilidade}</p>
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Alergias Conhecidas</span>
            <p style={{ fontWeight: '600', color: 'var(--text-primary)', marginTop: '0.2rem' }}>{cliente.alergias}</p>
          </div>
          <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Recomendações e Observações Técnicas</span>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.35rem', lineHeight: '1.6' }}>{cliente.observacoesClinicas}</p>
          </div>
        </section>
      )}

      {/* Conteúdo Aba: Histórico de Procedimentos */}
      {abaAtiva === 'historico' && (
        <section className="card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {historicoProcedimentos.map((proc) => (
            <div key={proc.id} style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>{proc.servico}</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{proc.data}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{proc.notas}</div>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                <span>Cobrado: <strong>{proc.valor}</strong></span>
                <span style={{ color: 'var(--text-muted)' }}>|</span>
                <span>Pagamento: <strong>{proc.pagamento}</strong></span>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}