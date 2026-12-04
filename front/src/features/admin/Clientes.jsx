import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { clientesService } from '../../data/services/clientesService.js';
import { handleDialogKeyDown } from '../../components/accessibleDialog.js';

const initialForm = { name: '', phone: '', status: 'Ativa' };

export function ClienteForm({ cliente, onClose, onSaved }) {
  const [form, setForm] = useState(() => cliente ? {
    name: cliente.name ?? '',
    phone: cliente.phone ?? cliente.telefone ?? '',
    status: cliente.status ?? 'Ativa',
  } : initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const data = { ...form, name: form.name.trim(), phone: form.phone.trim() };
      if (!data.name || !data.phone) {
        setError('Preencha os campos obrigatórios.');
        return;
      }
      if (cliente) await clientesService.atualizar(cliente.id, data);
      else await clientesService.criar(data);
      await onSaved();
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível salvar o cliente.');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '0.7rem 0.8rem', borderRadius: 'var(--border-radius-sm)',
    border: '1px solid var(--border-color)', backgroundColor: 'var(--color-background)',
    color: 'var(--text-primary)', fontSize: '0.95rem',
  };

  return (
    <div role="presentation" onKeyDown={(event) => handleDialogKeyDown(event, onClose)} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} style={{ position: 'fixed', inset: 0, zIndex: 200, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <section role="dialog" aria-modal="true" aria-labelledby="cliente-form-title" style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-lg)', boxShadow: 'var(--shadow-md)', padding: '2rem' }}>
        <h2 id="cliente-form-title" style={{ color: 'var(--color-primary)', fontSize: '1.35rem', marginBottom: '1.5rem' }}>{cliente ? 'Editar cliente' : 'Novo cliente'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
            Nome completo *
            <input autoFocus required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} style={inputStyle} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
            Telefone *
            <input required type="tel" maxLength={30} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} style={inputStyle} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
            Status
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} style={inputStyle}>
              <option>Ativa</option><option>Inativa</option>
            </select>
          </label>
          {error && <p role="alert" style={{ color: 'var(--color-danger)', fontSize: '0.9rem' }}>{error}</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Cancelar</button>
            <button type="submit" disabled={saving} style={{ padding: '0.65rem 1.25rem', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600, opacity: saving ? 0.7 : 1 }}>{saving ? 'Salvando…' : 'Salvar cliente'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busca, setBusca] = useState('');
  const [statusFiltro, setStatusFiltro] = useState('Todos');
  const [clienteEmEdicao, setClienteEmEdicao] = useState(null);
  const [formAberto, setFormAberto] = useState(false);

  const carregarClientes = useCallback(async () => {
    setError('');
    try {
      setClientes(await clientesService.listar());
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível carregar os clientes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregarClientes(); }, [carregarClientes]);

  const clientesFiltrados = useMemo(() => clientes.filter((cliente) => {
    const nomeCorresponde = (cliente.name ?? '').toLocaleLowerCase('pt-BR').includes(busca.trim().toLocaleLowerCase('pt-BR'));
    const statusCorresponde = statusFiltro === 'Todos' || cliente.status === statusFiltro;
    return nomeCorresponde && statusCorresponde;
  }), [clientes, busca, statusFiltro]);

  const getInitials = (name = '') => {
    const names = name.trim().split(/\s+/).filter(Boolean);
    return names.length > 1 ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase() : (names[0] ?? '').slice(0, 2).toUpperCase();
  };

  const abrirNovo = () => { setClienteEmEdicao(null); setFormAberto(true); };
  const abrirEdicao = (cliente) => { setClienteEmEdicao(cliente); setFormAberto(true); };
  const salvarConcluido = async () => { setFormAberto(false); setClienteEmEdicao(null); await carregarClientes(); };

  const excluirCliente = async (cliente) => {
    if (!window.confirm(`Deseja excluir o cadastro de ${cliente.name}?`)) return;
    setError('');
    try {
      await clientesService.excluir(cliente.id);
      await carregarClientes();
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível excluir o cliente.');
    }
  };

  const actionButtonStyle = { padding: '0.45rem 0.7rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', color: 'var(--color-primary)', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', height: '100%' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Clientes</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Cadastre, pesquise e acompanhe seus clientes</p>
        </div>
        <button onClick={abrirNovo} style={{ padding: '0.6rem 1.25rem', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600, fontSize: '0.9rem' }}>+ Novo cliente</button>
      </header>

      <main style={{ backgroundColor: 'var(--color-surface)', borderRadius: 'var(--border-radius-md)', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <input aria-label="Buscar cliente por nome" type="search" value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar por nome..." style={{ flex: '1 1 260px', maxWidth: '400px', padding: '0.6rem 1rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--color-background)', fontSize: '0.9rem' }} />
          <select aria-label="Filtrar clientes por status" value={statusFiltro} onChange={(event) => setStatusFiltro(event.target.value)} style={{ padding: '0.6rem 1rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--color-surface)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
            <option value="Todos">Todos os clientes</option><option value="Ativa">Ativos</option><option value="Inativa">Inativos</option>
          </select>
        </div>

        {error && <p role="alert" style={{ margin: '1.25rem 1.5rem 0', padding: '0.8rem 1rem', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--border-radius-sm)' }}>{error}</p>}
        {loading ? <p role="status" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Carregando clientes…</p> : (
          <div className="admin-table-wrap" style={{ width: '100%' }}>
            <table className="admin-data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead><tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--color-background)' }}>
                {['Nome', 'Telefone', 'Último atendimento', 'Status', 'Ações'].map((heading) => <th key={heading} scope="col" style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{heading}</th>)}
              </tr></thead>
              <tbody>
                {clientesFiltrados.map((cliente) => (
                  <tr key={cliente.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td data-label="Cliente" style={{ padding: '1rem 1.5rem' }}><Link to={`/admin/clientes/${cliente.id}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><span aria-hidden="true" style={{ width: '36px', height: '36px', flex: '0 0 36px', borderRadius: '50%', backgroundColor: 'var(--color-secondary)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem' }}>{getInitials(cliente.name)}</span><span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cliente.name}</span></Link></td>
                    <td data-label="Telefone" style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{cliente.phone}</td>
                    <td data-label="Último atendimento" style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{cliente.lastAppointment || '—'}</td>
                    <td data-label="Status" style={{ padding: '1rem 1.5rem' }}><span style={{ backgroundColor: cliente.status === 'Inativa' ? 'var(--color-warning-bg)' : 'var(--color-success-bg)', color: cliente.status === 'Inativa' ? 'var(--color-warning)' : 'var(--color-success)', padding: '0.25rem 0.6rem', borderRadius: 'var(--border-radius-sm)', fontSize: '0.75rem', fontWeight: 600 }}>{cliente.status || 'Ativa'}</span></td>
                    <td data-label="Ações" style={{ padding: '1rem 1.5rem' }}><div style={{ display: 'flex', gap: '0.5rem' }}><button onClick={() => abrirEdicao(cliente)} style={actionButtonStyle}>Editar</button><button onClick={() => excluirCliente(cliente)} style={{ ...actionButtonStyle, color: 'var(--color-danger)' }}>Excluir</button></div></td>
                  </tr>
                ))}
                {!error && !clientesFiltrados.length && <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{clientes.length ? 'Nenhum cliente corresponde à busca e ao filtro.' : 'Nenhum cliente cadastrado.'}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </main>
      {formAberto && <ClienteForm cliente={clienteEmEdicao} onClose={() => setFormAberto(false)} onSaved={salvarConcluido} />}
    </div>
  );
}
