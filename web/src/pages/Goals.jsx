import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import SwipeItem from '../components/SwipeItem';
import { EditIcon } from '../components/icons';

const STATUSES = ['Not started', 'In progress', 'Done'];
const GROUPS = ['Body', 'Mind', 'Accountability', 'Spirit'];
const YEARS = ['2023', '2024', '2025', '2026'];

export default function Goals() {
  const [goals, setGoals] = useState(null);
  const [projectNames, setProjectNames] = useState({});
  const [taskNames, setTaskNames] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [group, setGroup] = useState('Body');

  async function load() {
    const list = await api.goals.list();
    setGoals(list);

    const projectIds = [...new Set(list.flatMap((g) => g.projectIds))];
    const taskIds = [...new Set(list.flatMap((g) => g.taskIds))];
    if (projectIds.length) {
      const resolved = await api.resolve(projectIds);
      setProjectNames(Object.fromEntries(resolved.map((r) => [r.id, r.name])));
    }
    if (taskIds.length) {
      const resolved = await api.resolve(taskIds);
      setTaskNames(Object.fromEntries(resolved.map((r) => [r.id, r.name])));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveEdits(g, status, group, year) {
    await api.goals.update(g.id, { status, group, year });
    setEditingId(null);
    load();
  }

  async function deleteGoal(g) {
    setGoals((prev) => prev.filter((x) => x.id !== g.id));
    await api.goals.remove(g.id);
  }

  async function createGoal() {
    if (!name.trim()) return;
    await api.goals.create({ name, group });
    setName('');
    setNewOpen(false);
    load();
  }

  return (
    <div className="page">
      <h1>Goals</h1>

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>+ Nuovo goal</button>
      ) : (
        <div className="card">
          <input type="text" placeholder="Nome obiettivo" value={name} onChange={(e) => setName(e.target.value)} />
          <div style={{ height: 8 }} />
          <select value={group} onChange={(e) => setGroup(e.target.value)}>
            {GROUPS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={createGoal}>Crea</button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      {!goals ? (
        <div className="loading">Caricamento...</div>
      ) : goals.length === 0 ? (
        <div className="empty">Nessun obiettivo attivo.</div>
      ) : (
        goals.map((g) => (
          <SwipeItem key={g.id} onDelete={() => deleteGoal(g)}>
            <div className="card">
              <div className="row-between" style={{ marginBottom: 8 }}>
                <span>{g.name}</span>
                <button
                  className="btn secondary"
                  onClick={() => setEditingId(editingId === g.id ? null : g.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <EditIcon /> Modifica
                </button>
              </div>

              {g.projectIds.length > 0 && (
                <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                  {g.projectIds.map((pid) => (
                    <span key={pid} className="pill">📁 {projectNames[pid] || '...'}</span>
                  ))}
                </div>
              )}
              {g.taskIds.length > 0 && (
                <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                  {g.taskIds.map((tid) => (
                    <span key={tid} className="pill">✅ {taskNames[tid] || '...'}</span>
                  ))}
                </div>
              )}

              {editingId === g.id ? (
                <GoalEditForm goal={g} onSave={saveEdits} onCancel={() => setEditingId(null)} />
              ) : (
                <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                  <span className="pill">{g.status}</span>
                  {g.group && <span className="pill">{g.group}</span>}
                  {g.year && <span className="pill">{g.year}</span>}
                </div>
              )}
            </div>
          </SwipeItem>
        ))
      )}
    </div>
  );
}

function GoalEditForm({ goal, onSave, onCancel }) {
  const [status, setStatus] = useState(goal.status || 'Not started');
  const [group, setGroup] = useState(goal.group || 'Body');
  const [year, setYear] = useState(goal.year || '');

  return (
    <div style={{ marginBottom: 8 }}>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <select value={group} onChange={(e) => setGroup(e.target.value)}>
        {GROUPS.map((g) => (
          <option key={g} value={g}>{g}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <select value={year} onChange={(e) => setYear(e.target.value)}>
        <option value="">Anno...</option>
        {YEARS.map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => onSave(goal, status, group, year)}>Salva</button>
        <button className="btn secondary" onClick={onCancel}>Annulla</button>
      </div>
    </div>
  );
}
