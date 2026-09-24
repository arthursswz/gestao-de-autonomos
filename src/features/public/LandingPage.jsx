import React from 'react';
import { Link } from 'react-router-dom';

export function LandingPage() {
  const servicos = [
    { icone: '💅', titulo: 'Manicure Clássica', descricao: 'Cuidado completo para as suas mãos, com hidratação e esmaltação perfeita.', preco: 'A partir de R$ 50' },
    { icone: '🦶', titulo: 'Podologia Avançada', descricao: 'Tratamento especializado para calos, unhas encravadas e saúde dos pés.', preco: 'A partir de R$ 90' },
    { icone: '✨', titulo: 'Spa dos Pés', descricao: 'Relaxamento profundo com esfoliação, massagem e hidratação intensiva.', preco: 'A partir de R$ 120' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      
      {/* Secção Hero (Destaque Principal) */}
      <section style={{ 
        backgroundColor: 'var(--color-secondary)',
        padding: '6rem 2rem',
        display: 'flex',
        justifyContent: 'center',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
          <span style={{ color: 'var(--color-primary)', fontWeight: '600', letterSpacing: '2px', textTransform: 'uppercase', fontSize: '0.85rem' }}>
            Especialista em Cuidado e Bem-estar
          </span>
          <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1.1', letterSpacing: '-1px' }}>
            Unhas perfeitas e pés saudáveis <span style={{ color: 'var(--color-primary)' }}>todos os dias.</span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: '1.6', maxWidth: '600px', marginBottom: '1rem' }}>
            Mais do que estética, oferecemos saúde. Descubra a diferença de um atendimento profissional de podologia e manicure focado em si.
          </p>
          <Link to="/agendamento" style={{
            padding: '1rem 2.5rem',
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            borderRadius: 'var(--border-radius-lg)',
            fontWeight: '600',
            fontSize: '1.1rem',
            transition: 'transform 0.2s, box-shadow 0.2s',
            boxShadow: '0 8px 16px rgba(92, 26, 27, 0.25)',
            textDecoration: 'none'
          }}>
            Agendar o meu momento
          </Link>
        </div>
      </section>

      {/* Secção Sobre Mim */}
      <section id="sobre" style={{ padding: '5rem 2rem', backgroundColor: 'var(--color-background)', display: 'flex', justifyContent: 'center' }}>
        <div style={{ maxWidth: '1000px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4rem' }}>
          <div style={{ 
            flex: '1 1 350px', 
            height: '450px', 
            backgroundColor: '#e6dfd8', 
            borderRadius: 'var(--border-radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontSize: '1.2rem',
            position: 'relative'
          }}>
            {/* Espaço reservado para a foto da profissional */}
            <span>[ Fotografia da Profissional ]</span>
            <div style={{ position: 'absolute', bottom: '-20px', right: '-20px', backgroundColor: 'var(--color-surface)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-md)' }}>
              <p style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-primary)' }}>+5 anos</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>de experiência</p>
            </div>
          </div>
          
          <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>Prazer, sou a Ana Souza.</h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
              Sou apaixonada por elevar a autoestima das minhas clientes através do cuidado com as mãos e os pés. Como podóloga certificada, acredito que a saúde dos seus pés é a base para o seu bem-estar diário.
            </p>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
              Trabalho num ambiente rigorosamente higienizado, utilizando materiais esterilizados em autoclave e técnicas modernas para garantir não só a beleza, mas a sua total segurança.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-primary)', fontWeight: '500' }}>
                <span style={{ color: 'var(--color-success)' }}>✓</span> Materiais 100% esterilizados
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-primary)', fontWeight: '500' }}>
                <span style={{ color: 'var(--color-success)' }}>✓</span> Especialização em unhas encravadas
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-primary)', fontWeight: '500' }}>
                <span style={{ color: 'var(--color-success)' }}>✓</span> Atendimento personalizado
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Secção Serviços */}
      <section id="servicos" style={{ padding: '6rem 2rem', backgroundColor: 'var(--color-surface)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '600px', marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '1rem' }}>Os nossos serviços</h2>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            Escolha o tratamento ideal para si. Oferecemos procedimentos estéticos e terapêuticos de alta qualidade.
          </p>
        </div>
        
        <div style={{ maxWidth: '1200px', width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {servicos.map((servico, index) => (
            <div key={index} style={{
              padding: '2.5rem 2rem',
              backgroundColor: 'var(--color-background)',
              borderRadius: 'var(--border-radius-lg)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              transition: 'transform 0.3s',
              cursor: 'default'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{servico.icone}</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)' }}>{servico.titulo}</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.6', flex: 1 }}>{servico.descricao}</p>
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontWeight: '600', color: 'var(--color-primary)' }}>
                {servico.preco}
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}