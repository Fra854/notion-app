import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import SwipeItem from '../components/SwipeItem';
import { EditIcon } from '../components/icons';

export default function Language() {
  const [words, setWords] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [languageNames, setLanguageNames] = useState({});
  const [tagOptions, setTagOptions] = useState([]);
  const [filterLanguage, setFilterLanguage] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [newOpen, setNewOpen] = useState(false);
  const [word, setWord] = useState('');
  const [definition, setDefinition] = useState('');

  async function load() {
    const [list, langs, opts] = await Promise.all([
      api.language.list(),
      api.language.languages(),
      api.language.options(),
    ]);
    setWords(list);
    setLanguages(langs);
    setLanguageNames(Object.fromEntries(langs.map((l) => [l.id, l.name])));
    setTagOptions(opts.tags);
  }

  useEffect(() => {
    load();
  }, []);

  const filteredWords = useMemo(() => {
    if (!words) return null;
    if (!filterLanguage) return words;
    return words.filter((w) => w.languageId === filterLanguage);
  }, [words, filterLanguage]);

  async function create() {
    if (!word.trim()) return;
    await api.language.create({ word, definition });
    setWord('');
    setDefinition('');
    setNewOpen(false);
    load();
  }

  async function deleteWord(w) {
    setWords((prev) => prev.filter((x) => x.id !== w.id));
    await api.language.remove(w.id);
  }

  async function saveEdits(w, data) {
    await api.language.update(w.id, data);
    setEditingId(null);
    load();
  }

  return (
    <div className="page">
      <h1>Lingue</h1>

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>+ Nuova parola/frase</button>
      ) : (
        <div className="card">
          <input type="text" placeholder="Parola o frase" value={word} onChange={(e) => setWord(e.target.value)} />
          <div style={{ height: 8 }} />
          <input
            type="text"
            placeholder="Significato"
            value={definition}
            onChange={(e) => setDefinition(e.target.value)}
          />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={create}>Salva</button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Parole e frasi</h2>

      {languages.length > 0 && (
        <select value={filterLanguage} onChange={(e) => setFilterLanguage(e.target.value)} style={{ marginBottom: 10 }}>
          <option value="">Tutte le lingue</option>
          {languages.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      )}

      {!filteredWords ? (
        <div className="loading">Caricamento...</div>
      ) : filteredWords.length === 0 ? (
        <div className="empty">Nessuna voce.</div>
      ) : (
        filteredWords.map((w) => (
          <SwipeItem key={w.id} onDelete={() => deleteWord(w)}>
            <div className="card">
              <div className="row-between">
                <div style={{ flex: 1 }}>{w.word}</div>
                <button
                  className="btn secondary"
                  onClick={() => setEditingId(editingId === w.id ? null : w.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <EditIcon /> Modifica
                </button>
              </div>

              {editingId === w.id ? (
                <WordEditForm word={w} languages={languages} tagOptions={tagOptions} onSave={saveEdits} onCancel={() => setEditingId(null)} />
              ) : (
                <>
                  {w.definition && <div className="empty" style={{ padding: 0 }}>{w.definition}</div>}
                  {w.pronunciation && <div className="empty" style={{ padding: 0 }}>🔊 {w.pronunciation}</div>}
                  <div className="row" style={{ marginTop: 6, flexWrap: 'wrap', gap: 6 }}>
                    {w.languageId && <span className="pill">{languageNames[w.languageId] || '...'}</span>}
                    {w.tags?.map((t) => (
                      <span key={t} className="pill">{t}</span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </SwipeItem>
        ))
      )}
    </div>
  );
}

function WordEditForm({ word, languages, tagOptions, onSave, onCancel }) {
  const [definition, setDefinition] = useState(word.definition || '');
  const [example, setExample] = useState(word.example || '');
  const [pronunciation, setPronunciation] = useState(word.pronunciation || '');
  const [languageId, setLanguageId] = useState(word.languageId || '');
  const [tags, setTags] = useState(word.tags || []);

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  return (
    <div style={{ marginTop: 8 }}>
      <input type="text" placeholder="Significato" value={definition} onChange={(e) => setDefinition(e.target.value)} />
      <div style={{ height: 8 }} />
      <input type="text" placeholder="Frase di esempio" value={example} onChange={(e) => setExample(e.target.value)} />
      <div style={{ height: 8 }} />
      <input type="text" placeholder="Pronuncia" value={pronunciation} onChange={(e) => setPronunciation(e.target.value)} />
      <div style={{ height: 8 }} />
      <select value={languageId} onChange={(e) => setLanguageId(e.target.value)}>
        <option value="">Lingua...</option>
        {languages.map((l) => (
          <option key={l.id} value={l.id}>{l.name}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {tagOptions.map((t) => (
          <span
            key={t}
            className={`pill${tags.includes(t) ? ' high' : ''}`}
            style={{ cursor: 'pointer' }}
            onClick={() => toggleTag(t)}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => onSave(word, { definition, example, pronunciation, languageId, tags })}>
          Salva
        </button>
        <button className="btn secondary" onClick={onCancel}>Annulla</button>
      </div>
    </div>
  );
}
