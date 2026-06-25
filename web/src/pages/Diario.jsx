import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import SwipeItem from '../components/SwipeItem';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function Diario() {
  const [entries, setEntries] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [openContent, setOpenContent] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const [newText, setNewText] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setEntries(await api.journal.list('week'));
  }

  useEffect(() => {
    load();
  }, []);

  async function openEntry(id) {
    setOpenId(id);
    const data = await api.journal.get(id);
    setOpenContent(data.content || '');
  }

  async function saveEntry() {
    setSaving(true);
    await api.journal.update(openId, { content: openContent });
    setSaving(false);
    setOpenId(null);
  }

  async function deleteEntry(e) {
    setEntries((prev) => prev.filter((x) => x.id !== e.id));
    await api.journal.remove(e.id);
  }

  async function createEntry() {
    setSaving(true);
    await api.journal.create({ date: todayISO(), content: newText });
    setSaving(false);
    setNewOpen(false);
    setNewText('');
    load();
  }

  return (
    <div className="page">
      <h1>Diario</h1>

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>
          + Nuova voce di oggi
        </button>
      ) : (
        <div className="card">
          <textarea
            rows={6}
            placeholder="Scrivi qui..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
          />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" disabled={saving} onClick={createEntry}>
              Salva
            </button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>
              Annulla
            </button>
          </div>
        </div>
      )}

      <h2>Ultimi 7 giorni</h2>
      {!entries ? (
        <div className="loading">Caricamento...</div>
      ) : entries.length === 0 ? (
        <div className="empty">Nessuna voce.</div>
      ) : (
        entries.map((e) => (
          <SwipeItem key={e.id} onDelete={() => deleteEntry(e)}>
            <div className="card">
              {openId === e.id ? (
                <>
                  <textarea rows={6} value={openContent} onChange={(ev) => setOpenContent(ev.target.value)} />
                  <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn" disabled={saving} onClick={saveEntry}>
                      Salva
                    </button>
                    <button className="btn secondary" onClick={() => setOpenId(null)}>
                      Chiudi
                    </button>
                  </div>
                </>
              ) : (
                <div className="row-between" onClick={() => openEntry(e.id)} style={{ cursor: 'pointer' }}>
                  <span>{e.name}</span>
                  <span className="pill">{e.date?.slice(0, 10)}</span>
                </div>
              )}
            </div>
          </SwipeItem>
        ))
      )}
    </div>
  );
}
