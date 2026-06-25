import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import SwipeItem from '../components/SwipeItem';

export default function Meal() {
  const [recipes, setRecipes] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');

  const [openId, setOpenId] = useState(null);
  const [openContent, setOpenContent] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setRecipes(await api.meal.list());
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleFavorite(r) {
    await api.meal.update(r.id, { favorite: !r.favorite });
    setRecipes((prev) => prev.map((x) => (x.id === r.id ? { ...x, favorite: !x.favorite } : x)));
  }

  async function deleteRecipe(r) {
    setRecipes((prev) => prev.filter((x) => x.id !== r.id));
    await api.meal.remove(r.id);
  }

  async function create() {
    if (!name.trim()) return;
    await api.meal.create({ name });
    setName('');
    setNewOpen(false);
    load();
  }

  async function openRecipe(id) {
    setOpenId(id);
    const data = await api.meal.get(id);
    setOpenContent(data.content || '');
  }

  async function saveContent() {
    setSaving(true);
    await api.meal.updateContent(openId, openContent);
    setSaving(false);
    setOpenId(null);
  }

  return (
    <div className="page">
      <h1>Meal</h1>

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>+ Nuova ricetta</button>
      ) : (
        <div className="card">
          <input type="text" placeholder="Nome ricetta" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={create}>Crea</button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Ricette</h2>
      {!recipes ? (
        <div className="loading">Caricamento...</div>
      ) : recipes.length === 0 ? (
        <div className="empty">Nessuna ricetta.</div>
      ) : (
        recipes.map((r) => (
          <SwipeItem key={r.id} onDelete={() => deleteRecipe(r)}>
            <div className="card">
              {openId === r.id ? (
                <>
                  <div style={{ fontWeight: 600, marginBottom: 8 }}>{r.name}</div>
                  <textarea
                    rows={6}
                    placeholder="Ingredienti, procedimento..."
                    value={openContent}
                    onChange={(e) => setOpenContent(e.target.value)}
                  />
                  <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn" disabled={saving} onClick={saveContent}>Salva</button>
                    <button className="btn secondary" onClick={() => setOpenId(null)}>Chiudi</button>
                  </div>
                </>
              ) : (
                <div className="row-between" onClick={() => openRecipe(r.id)} style={{ cursor: 'pointer' }}>
                  <div>
                    <div>{r.name}</div>
                    <div className="empty" style={{ padding: 0 }}>
                      {[r.type, r.difficulty, r.prepTime].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <button
                    className="btn secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(r);
                    }}
                  >
                    {r.favorite ? '★' : '☆'}
                  </button>
                </div>
              )}
            </div>
          </SwipeItem>
        ))
      )}
    </div>
  );
}
