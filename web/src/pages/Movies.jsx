import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import SwipeItem from '../components/SwipeItem';
import { EditIcon } from '../components/icons';

const STATUSES = ['Next', 'Not started', 'Watching', 'Watched'];

function Section({ kind, title, genres, genreNames, options }) {
  const [items, setItems] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [filterGenre, setFilterGenre] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');

  async function load() {
    setItems(await api.movies.list(kind));
  }

  useEffect(() => {
    load();
  }, []);

  const filteredItems = useMemo(() => {
    if (!items) return null;
    if (!filterGenre) return items;
    return items.filter((i) => i.genreIds.includes(filterGenre));
  }, [items, filterGenre]);

  async function toggleFavorite(item) {
    await api.movies.update(item.id, kind, { favorite: !item.favorite });
    setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, favorite: !x.favorite } : x)));
  }

  async function saveEdits(item, data) {
    await api.movies.update(item.id, kind, data);
    setEditingId(null);
    load();
  }

  async function create() {
    if (!name.trim()) return;
    await api.movies.create(kind, { name });
    setName('');
    setNewOpen(false);
    load();
  }

  async function deleteItem(item) {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    await api.movies.remove(item.id);
  }

  return (
    <>
      <h2>{title}</h2>

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>+ Aggiungi</button>
      ) : (
        <div className="card">
          <input type="text" placeholder="Titolo" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={create}>Crea</button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      {genres.length > 0 && (
        <select value={filterGenre} onChange={(e) => setFilterGenre(e.target.value)} style={{ marginBottom: 10 }}>
          <option value="">Tutti i generi</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      )}

      {!filteredItems ? (
        <div className="loading">Caricamento...</div>
      ) : filteredItems.length === 0 ? (
        <div className="empty">Nessun elemento.</div>
      ) : (
        filteredItems.map((item) => (
          <SwipeItem key={item.id} onDelete={() => deleteItem(item)}>
            <div className="card">
              <div className="row-between" style={{ marginBottom: 8 }}>
                <span>{item.name}</span>
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn secondary" onClick={() => toggleFavorite(item)}>
                    {item.favorite ? '★' : '☆'}
                  </button>
                  <button
                    className="btn secondary"
                    onClick={() => setEditingId(editingId === item.id ? null : item.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <EditIcon />
                  </button>
                </div>
              </div>

              {editingId === item.id ? (
                <ItemEditForm
                  item={item}
                  kind={kind}
                  genres={genres}
                  options={options}
                  onSave={saveEdits}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <>
                  {item.genreIds.length > 0 && (
                    <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                      {item.genreIds.map((gid) => (
                        <span key={gid} className="pill">{genreNames[gid] || '...'}</span>
                      ))}
                    </div>
                  )}
                  <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                    <span className="pill">{item.status}</span>
                    {item.platform && <span className="pill">{item.platform}</span>}
                    {item.rating && <span className="pill">{item.rating}</span>}
                    {kind === 'series' && item.totalEpisodes != null && (
                      <span className="pill">{item.episodesWatched ?? 0}/{item.totalEpisodes} ep</span>
                    )}
                  </div>
                </>
              )}
            </div>
          </SwipeItem>
        ))
      )}
    </>
  );
}

function ItemEditForm({ item, kind, genres, options, onSave, onCancel }) {
  const [status, setStatus] = useState(item.status || 'Not started');
  const [platform, setPlatform] = useState(item.platform || '');
  const [rating, setRating] = useState(item.rating || '');
  const [genreIds, setGenreIds] = useState(item.genreIds || []);
  const [episodesWatched, setEpisodesWatched] = useState(item.episodesWatched ?? '');
  const [totalEpisodes, setTotalEpisodes] = useState(item.totalEpisodes ?? '');

  function toggleGenre(id) {
    setGenreIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function save() {
    const data = { status, platform, rating, genreIds };
    if (kind === 'series') {
      data.episodesWatched = Number(episodesWatched) || 0;
      data.totalEpisodes = Number(totalEpisodes) || 0;
    }
    onSave(item, data);
  }

  return (
    <div style={{ marginBottom: 8 }}>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
        <option value="">Piattaforma...</option>
        {options.platforms.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <select value={rating} onChange={(e) => setRating(e.target.value)}>
        <option value="">Voto...</option>
        {options.ratings.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      {kind === 'series' && (
        <>
          <div style={{ height: 8 }} />
          <div className="row">
            <input
              type="text"
              inputMode="numeric"
              placeholder="Episodi visti"
              value={episodesWatched}
              onChange={(e) => setEpisodesWatched(e.target.value)}
            />
            <input
              type="text"
              inputMode="numeric"
              placeholder="Episodi totali"
              value={totalEpisodes}
              onChange={(e) => setTotalEpisodes(e.target.value)}
            />
          </div>
        </>
      )}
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
        <button className="btn" onClick={save}>Salva</button>
        <button className="btn secondary" onClick={onCancel}>Annulla</button>
      </div>
    </div>
  );
}

export default function Movies() {
  const [genres, setGenres] = useState([]);
  const [genreNames, setGenreNames] = useState({});
  const [options, setOptions] = useState({ platforms: [], ratings: [] });

  useEffect(() => {
    (async () => {
      const [genreList, opts] = await Promise.all([api.movies.genres(), api.movies.options()]);
      setGenres(genreList);
      setGenreNames(Object.fromEntries(genreList.map((g) => [g.id, g.name])));
      setOptions(opts);
    })();
  }, []);

  return (
    <div className="page">
      <h1>Film &amp; Serie</h1>
      <Section kind="movie" title="Film" genres={genres} genreNames={genreNames} options={options} />
      <Section kind="series" title="Serie" genres={genres} genreNames={genreNames} options={options} />
    </div>
  );
}
