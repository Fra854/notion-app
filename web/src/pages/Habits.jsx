import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

export default function Habits() {
  const [habits, setHabits] = useState(null);
  const [monthEntries, setMonthEntries] = useState(null);
  const now = new Date();
  const [year] = useState(now.getFullYear());
  const [month] = useState(now.getMonth() + 1);

  async function load() {
    const [h, m] = await Promise.all([api.habits.list(), api.habits.month(year, month)]);
    setHabits(h);
    setMonthEntries(m);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleHabit(h) {
    const updated = await api.habits.toggle(h.id, !h.done, h.todayEntryId);
    setHabits((prev) =>
      prev.map((x) => (x.id === h.id ? { ...x, done: updated.done, todayEntryId: updated.id } : x))
    );
    load();
  }

  const stats = useMemo(() => {
    if (!habits || !monthEntries) return null;
    const daysInMonth = new Date(year, month, 0).getDate();
    return habits.map((h) => {
      const entries = monthEntries.filter((e) => e.habitIds.includes(h.id));
      const doneCount = entries.filter((e) => e.done).length;
      return { ...h, doneCount, daysInMonth, pct: Math.round((doneCount / daysInMonth) * 100) };
    });
  }, [habits, monthEntries, year, month]);

  return (
    <div className="page">
      <h1>Habits</h1>

      <h2>Oggi</h2>
      {!habits ? (
        <div className="loading">Caricamento...</div>
      ) : (
        <div className="card">
          {habits.map((h) => (
            <label key={h.id} className={`checkbox-row${h.done ? ' done' : ''}`}>
              <input type="checkbox" checked={h.done} onChange={() => toggleHabit(h)} />
              <span className="label">{h.name}</span>
            </label>
          ))}
        </div>
      )}

      <h2>Statistiche del mese</h2>
      {!stats ? (
        <div className="loading">Caricamento...</div>
      ) : (
        stats.map((s) => (
          <div key={s.id} className="card">
            <div className="row-between" style={{ marginBottom: 6 }}>
              <span>{s.name}</span>
              <span className="pill">{s.doneCount}/{s.daysInMonth} ({s.pct}%)</span>
            </div>
            <div style={{ height: 6, background: 'var(--border)', borderRadius: 4 }}>
              <div
                style={{
                  height: 6,
                  width: `${s.pct}%`,
                  background: 'var(--accent)',
                  borderRadius: 4,
                }}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}
