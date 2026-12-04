import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../data/services/api.js';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.login({ email, password: senha });
      navigate('/admin', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível entrar. Verifique seu e-mail e sua senha.');
    } finally {
      setLoading(false);
    }
  };

  return <main className="login-page">
    <section className="login-panel" aria-labelledby="login-title">
      <Link className="login-brand" to="/" aria-label="Voltar ao site de Maria das Graças">
        <span className="admin-brand-mark" aria-hidden="true">MG</span>
        <span><strong>Maria das Graças</strong><small>Podologia</small></span>
      </Link>
      <div className="login-heading">
        <p className="admin-eyebrow">ÁREA PROFISSIONAL</p>
        <h1 id="login-title">Acesse sua conta</h1>
        <p>Entre para gerenciar sua agenda, seus clientes e atendimentos.</p>
      </div>
      <form onSubmit={handleLogin} className="login-form">
        <label htmlFor="login-email">E-mail</label>
        <input id="login-email" name="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={loading} />
        <label htmlFor="login-password">Senha</label>
        <input id="login-password" name="password" type="password" autoComplete="current-password" value={senha} onChange={(event) => setSenha(event.target.value)} required disabled={loading} />
        {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
        <button className="admin-button admin-button-primary login-submit" type="submit" disabled={loading} aria-busy={loading}>
          {loading ? <><span className="admin-spinner" aria-hidden="true" /> Entrando…</> : 'Entrar'}
        </button>
      </form>
      <Link className="login-back-link" to="/">← Voltar ao site</Link>
    </section>
    <aside className="login-aside" aria-label="Atendimento em podologia">
      <span className="login-aside-rule" />
      <p>Gestão do seu espaço de cuidado, em um só lugar.</p>
      <span>MARIA DAS GRAÇAS · PODÓLOGA</span>
    </aside>
  </main>;
}
