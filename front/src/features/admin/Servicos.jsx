import React, { useCallback, useEffect, useState } from 'react';
import { servicosService } from '../../data/services/index.js';
import { handleDialogKeyDown } from '../../components/accessibleDialog.js';

const inputStyle = { width: '100%', padding: '0.7rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)', background: 'var(--color-background)', color: 'var(--text-primary)' };
const blank = { name: '', description: '', category: '', durationMinutes: '', price: '' };

export function Servicos() {
  const [servicos, setServicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try { setServicos(await servicosService.listarAdmin()); }
    catch (requestError) { setError(requestError.message || 'Não foi possível carregar os serviços.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const open = (service = null) => {
    setEditing(service);
    setFormOpen(true);
    setForm(service ? { name: service.name, description: service.description || '', category: service.category || '', durationMinutes: String(service.durationMinutes), price: String(service.price) } : blank);
  };
  const save = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const body = { ...form, durationMinutes: Number(form.durationMinutes), price: String(form.price) };
      if (editing) await servicosService.atualizar(editing.id, body);
      else await servicosService.criar(body);
      setFormOpen(false); setEditing(null); await load();
    } catch (requestError) { setError(requestError.message || 'Não foi possível salvar o serviço.'); }
    finally { setSaving(false); }
  };
  const toggle = async (service) => {
    try { await servicosService.definirAtivo(service.id, !service.active); await load(); }
    catch (requestError) { setError(requestError.message || 'Não foi possível alterar o status.'); }
  };

  return <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}><div><h1 style={{ fontSize: '1.75rem', color: 'var(--text-primary)' }}>Serviços</h1><p style={{ color: 'var(--text-secondary)' }}>Cadastre preços, duração e descrição dos atendimentos.</p></div><button onClick={() => open()} style={{ padding: '0.7rem 1.1rem', background: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)', fontWeight: 600 }}>+ Novo serviço</button></header>
    {error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{error}</p>}
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
      {loading ? <p role="status">Carregando serviços…</p> : servicos.map((service) => <article key={service.id} style={{ padding: '1.25rem', background: 'var(--color-surface)', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-md)', opacity: service.active ? 1 : 0.7 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}><div><h2 style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{service.name}</h2><small style={{ color: 'var(--text-secondary)' }}>{service.category || 'Sem categoria'} · {service.durationMinutes} min</small></div><span>{service.active ? 'Ativo' : 'Inativo'}</span></div><p style={{ margin: '0.8rem 0', color: 'var(--text-secondary)', minHeight: '2.5rem' }}>{service.description || 'Sem descrição.'}</p><strong style={{ color: 'var(--color-primary)' }}>{service.preco}</strong><div style={{ display: 'flex', gap: '0.7rem', marginTop: '1rem' }}><button onClick={() => open(service)} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Editar</button><button onClick={() => toggle(service)} style={{ color: service.active ? 'var(--color-danger)' : 'var(--color-success)', fontWeight: 600 }}>{service.active ? 'Desativar' : 'Ativar'}</button></div></article>)}
      {!loading && !servicos.length && <p>Nenhum serviço cadastrado.</p>}
    </section>
    {formOpen && <div role="presentation" onKeyDown={(event) => handleDialogKeyDown(event, () => setFormOpen(false))} onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,.4)', display: 'grid', placeItems: 'center', padding: '1rem' }}><section role="dialog" aria-modal="true" aria-labelledby="service-form-title" style={{ width: '100%', maxWidth: 520, padding: '1.5rem', background: 'var(--color-surface)', borderRadius: 'var(--border-radius-md)' }}><h2 id="service-form-title" style={{ marginBottom: '1rem' }}>{editing ? 'Editar serviço' : 'Novo serviço'}</h2><form onSubmit={save} style={{ display: 'grid', gap: '0.8rem' }}>{[['name','Nome'],['description','Descrição'],['category','Categoria'],['durationMinutes','Duração (minutos)'],['price','Preço']].map(([key,label]) => <label key={key}>{label}{key === 'description' ? <textarea required value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} style={inputStyle} rows="3" /> : <input autoFocus={key === 'name'} required value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} type={key === 'durationMinutes' ? 'number' : key === 'price' ? 'number' : 'text'} min={key === 'durationMinutes' ? 1 : key === 'price' ? 0 : undefined} step={key === 'price' ? '0.01' : undefined} style={inputStyle} />}</label>)}{error && <p role="alert" style={{ color: 'var(--color-danger)' }}>{error}</p>}<div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}><button type="button" onClick={() => setFormOpen(false)}>Fechar</button><button disabled={saving} type="submit" style={{ padding: '0.65rem 1rem', background: 'var(--color-primary)', color: 'white', borderRadius: 'var(--border-radius-sm)' }}>{saving ? 'Salvando…' : 'Salvar'}</button></div></form></section></div>}
  </div>;
}
