import React from 'react';
import { Link } from 'react-router-dom';
import { servicos } from '../../data/mock/servicos.js';
import { FOTO_ATENDIMENTO, FOTO_DESTAQUE, FOTO_MARIA, IMAGENS_SERVICOS, INSTAGRAM_URL, VIDEO_ATENDIMENTO } from './landingConfig.js';

const descricoes = {
  'Manicure Clássica': 'Cuidado das unhas das mãos, com acabamento clássico.',
  'Spa dos Pés': 'Uma sessão dedicada ao cuidado e conforto dos pés.',
  'Limpeza de Unhas': 'Limpeza e cuidado das unhas com atenção aos detalhes.',
  'Tratamento de Calos': 'Cuidado direcionado às calosidades dos pés.',
  'Pedicure Completa': 'Cuidado completo das unhas e dos pés.',
  'Hidratação dos Pés': 'Hidratação para manter a pele dos pés cuidada.',
};

function textoCorreto(texto) {
  return texto
    .replaceAll('Ã¡', 'á').replaceAll('Ã£', 'ã').replaceAll('Ã©', 'é')
    .replaceAll('Ãª', 'ê').replaceAll('Ã­', 'í').replaceAll('Ã³', 'ó')
    .replaceAll('Ãµ', 'õ').replaceAll('Ãº', 'ú').replaceAll('Ã§', 'ç');
}

export function LandingPage() {
  const servicosAtivos = servicos.filter((servico) => servico.status === 'Ativo' && servico.id !== 6);

  return (
    <div className="landing-page">
      <section className="hero section-wrap">
        <div className="hero-copy">
          <span className="eyebrow">Cuidado especializado para os seus pés</span>
          <h1>Saúde dos pés, com cuidado em cada detalhe.</h1>
          <p>Atendimento podológico e cuidados para as mãos e os pés, com atenção às necessidades de cada pessoa.</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/agendamento">Agendar atendimento</Link>
            <a className="text-link" href="#servicos">Conhecer serviços <span aria-hidden="true">→</span></a>
          </div>
          <div className="hero-note"><span className="note-rule" /> Cuidado individual, do primeiro contato ao atendimento.</div>
        </div>
        <div className="hero-photo-wrap hero-media-wrap">
          <video className="hero-video" controls playsInline preload="none" poster={FOTO_DESTAQUE} aria-label="Vídeo de Maria das Graças realizando um atendimento">
            <source src={VIDEO_ATENDIMENTO} type="video/mp4" />
            Seu navegador não consegue reproduzir este vídeo.
          </video>
          <div className="photo-caption"><span>Saúde e bem-estar</span><span>Atendimento cuidadoso</span></div>
        </div>
      </section>

      <section className="services-section" id="servicos">
        <div className="section-wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Cuidado para você</span><h2>Serviços</h2></div>
            <p>Conheça os atendimentos disponíveis e escolha o cuidado que faz sentido para você.</p>
          </div>
          <div className="service-list">
            {servicosAtivos.map((servico, index) => (
              <article className="service-item" key={servico.id}>
                <span className="service-index">0{index + 1}</span>
                {IMAGENS_SERVICOS[servico.id] ? (
                  <img className="service-thumb" src={IMAGENS_SERVICOS[servico.id]} alt={`Imagem ilustrativa de ${textoCorreto(servico.nome)}`} loading="lazy" />
                ) : (
                  <div className="service-thumb service-thumb-placeholder" role="img" aria-label={`Espaço reservado para foto de ${textoCorreto(servico.nome)}`}>Foto do serviço</div>
                )}
                <div><h3>{textoCorreto(servico.nome)}</h3><p>{descricoes[textoCorreto(servico.nome)] || 'Atendimento individualizado de acordo com o serviço escolhido.'}</p></div>
                <Link to="/agendamento" aria-label={`Agendar ${textoCorreto(servico.nome)}`} className="service-link">Agendar <span aria-hidden="true">↗</span></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section" id="sobre">
        <div className="section-wrap about-grid">
          <div className="about-photo-wrap"><img src={FOTO_MARIA} alt="Maria das Graças" loading="lazy" /></div>
          <div className="about-copy"><span className="eyebrow">Cuidado que começa pela saúde</span><h2>Sobre Mim</h2><p>Sou Maria das Graças, podóloga e apaixonada pelo cuidado com a saúde e o bem-estar dos pés. Busco oferecer um atendimento humanizado, com carinho, dedicação e responsabilidade.</p><p>Atualmente, também sou universitária de Enfermagem, buscando aprender cada vez mais e aprimorar meus conhecimentos na podologia.</p><p>Realizo meus atendimentos no Dom Concept, sempre prezando pelo cuidado, conforto e bem-estar de cada cliente.</p><Link className="text-link" to="/agendamento">Encontre seu horário <span aria-hidden="true">→</span></Link></div>
        </div>
      </section>

      <section className="visit-section" id="localizacao">
        <div className="section-wrap visit-inner">
          <div className="visit-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></div>
          <div className="visit-copy"><span className="eyebrow">Local de atendimento</span><h2>Dom Concept</h2><p>Dom Concept – Avenida dos Holandeses, São Luís – MA.</p></div>
          <div className="visit-actions">
            <a className="text-link" href="https://maps.app.goo.gl/ThU7VjJXsgMFzsxx6" target="_blank" rel="noopener noreferrer">Abrir no Google Maps <span aria-hidden="true">↗</span></a>
            {INSTAGRAM_URL && <a className="instagram-link" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle className="instagram-dot" cx="17.5" cy="6.5" r=".8"/></svg>Conheça meu trabalho no Instagram</a>}
          </div>
        </div>
      </section>

      <section className="care-strip" aria-label="Como funciona o atendimento">
        <div className="section-wrap care-grid">
          <div><span className="care-number">01</span><h3>Escolha seu cuidado</h3><p>Consulte os serviços disponíveis.</p></div>
          <div><span className="care-number">02</span><h3>Encontre um horário</h3><p>Veja as opções para agendar.</p></div>
          <div><span className="care-number">03</span><h3>Cuide dos seus pés</h3><p>Um passo de cada vez, com atenção.</p></div>
        </div>
      </section>

      <section className="booking-cta" id="contato"><div className="section-wrap booking-inner"><div><span className="eyebrow">Seu próximo passo</span><h2>Reserve um momento para cuidar de você.</h2></div><Link className="button button-light" to="/agendamento">Agendar atendimento <span aria-hidden="true">→</span></Link></div></section>
    </div>
  );
}
