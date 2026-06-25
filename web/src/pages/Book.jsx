import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import SwipeItem from '../components/SwipeItem';
import { EditIcon } from '../components/icons';

const STATUSES = ['Want to buy', 'Want to Read', 'Reading', 'Completed'];

export default function Book() {
  const [books, setBooks] = useState(null);
  const [genres, setGenres] = useState([]);
  const [genreNames, setGenreNames] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [filterGenre, setFilterGenre] = useState('');

  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');

  async function load() {
    const [list, genreOptions] = await Promise.all([api.books.list(), api.books.genres()]);
    setBooks(list);
    setGenres(genreOptions);
    setGenreNames(Object.fromEntries(genreOptions.map((g) => [g.id, g.name])));
  }

  useEffect(() => {
    load();
  }, []);

  const filteredBooks = useMemo(() => {
    if (!books) return null;
    if (!filterGenre) return books;
    return books.filter((b) => b.genreIds.includes(filterGenre));
  }, [books, filterGenre]);

  async function stepCurrentPage(b, delta) {
    const next = Math.max(0, (b.currentPage || 0) + delta);
    setBooks((prev) => prev.map((x) => (x.id === b.id ? { ...x, currentPage: next } : x)));
    const updated = await api.books.update(b.id, { currentPage: next });
    setBooks((prev) => prev.map((x) => (x.id === b.id ? { ...x, progress: updated.progress } : x)));
  }

  async function saveEdits(b, status, totalPages, genreIds, author) {
    await api.books.update(b.id, { status, totalPages: Number(totalPages), genreIds, author });
    setEditingId(null);
    load();
  }

  async function deleteBook(b) {
    setBooks((prev) => prev.filter((x) => x.id !== b.id));
    await api.books.remove(b.id);
  }

  async function create() {
    if (!name.trim()) return;
    await api.books.create({ name, author });
    setName('');
    setAuthor('');
    setNewOpen(false);
    load();
  }

  return (
    <div className="page">
      <h1>Libri</h1>

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>+ Nuovo libro</button>
      ) : (
        <div className="card">
          <input type="text" placeholder="Titolo" value={name} onChange={(e) => setName(e.target.value)} />
          <div style={{ height: 8 }} />
          <input type="text" placeholder="Autore" value={author} onChange={(e) => setAuthor(e.target.value)} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={create}>Crea</button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Libreria</h2>

      {genres.length > 0 && (
        <select value={filterGenre} onChange={(e) => setFilterGenre(e.target.value)} style={{ marginBottom: 10 }}>
          <option value="">Tutti i generi</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      )}

      {!filteredBooks ? (
        <div className="loading">Caricamento...</div>
      ) : filteredBooks.length === 0 ? (
        <div className="empty">Nessun libro.</div>
      ) : (
        filteredBooks.map((b) => (
          <SwipeItem key={b.id} onDelete={() => deleteBook(b)}>
            <div className="card">
              <div className="row-between" style={{ marginBottom: 6 }}>
                <div>
                  <div>{b.name}</div>
                  {b.author && <div className="empty" style={{ padding: 0 }}>{b.author}</div>}
                </div>
                <button
                  className="btn secondary"
                  onClick={() => setEditingId(editingId === b.id ? null : b.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <EditIcon /> Modifica
                </button>
              </div>

              {editingId === b.id ? (
                <BookEditForm book={b} genres={genres} onSave={saveEdits} onCancel={() => setEditingId(null)} />
              ) : (
                <>
                  {b.genreIds.length > 0 && (
                    <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                      {b.genreIds.map((gid) => (
                        <span key={gid} className="pill">{genreNames[gid] || '...'}</span>
                      ))}
                    </div>
                  )}
                  <div className="row-between" style={{ marginBottom: 8 }}>
                    <span className="pill">{b.status}</span>
                    {b.progress != null && <span className="pill">{Math.round(b.progress * 100)}%</span>}
                  </div>
                </>
              )}

              <div className="row" style={{ justifyContent: 'center', gap: 16 }}>
                <button className="btn secondary stepper-btn" onClick={() => stepCurrentPage(b, -1)}>‹</button>
                <span style={{ minWidth: 70, textAlign: 'center' }}>
                  {b.currentPage ?? 0} <span className="empty" style={{ display: 'inline', padding: 0 }}>/ {b.totalPages ?? '?'}</span>
                </span>
                <button className="btn secondary stepper-btn" onClick={() => stepCurrentPage(b, 1)}>›</button>
              </div>
            </div>
          </SwipeItem>
        ))
      )}
    </div>
  );
}

function BookEditForm({ book, genres, onSave, onCancel }) {
  const [status, setStatus] = useState(book.status || 'Want to Read');
  const [totalPages, setTotalPages] = useState(book.totalPages ?? '');
  const [author, setAuthor] = useState(book.author || '');
  const [genreIds, setGenreIds] = useState(book.genreIds || []);

  function toggleGenre(id) {
    setGenreIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div style={{ marginBottom: 8 }}>
      <input type="text" placeholder="Autore" value={author} onChange={(e) => setAuthor(e.target.value)} />
      <div style={{ height: 8 }} />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <input
        type="text"
        inputMode="numeric"
        placeholder="Pagine totali"
        value={totalPages}
        onChange={(e) => setTotalPages(e.target.value)}
      />
      <div style={{ height: 8 }} />
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {genres.map((g) => (
          <span
            key={g.id}
            className={`pill${genreIds.includes(g.id) ? ' high' : ''}`}
            style={{ cursor: 'pointer' }}
            onClick={() => toggleGenre(g.id)}
          >
            {g.name}
          </span>
        ))}
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => onSave(book, status, totalPages, genreIds, author)}>Salva</button>
        <button className="btn secondary" onClick={onCancel}>Annulla</button>
      </div>
    </div>
  );
}
