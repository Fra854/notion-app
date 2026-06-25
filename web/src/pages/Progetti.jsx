import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import SwipeItem from '../components/SwipeItem';
import { EditIcon } from '../components/icons';

const STATUSES = ['Not started', 'Planned', 'In progress', 'Done'];
const PRIORITIES = ['Low', 'medium', 'High'];

export default function Progetti() {
  const [projects, setProjects] = useState(null);
  const [allGoals, setAllGoals] = useState([]);
  const [goalNames, setGoalNames] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [tasksByProject, setTasksByProject] = useState({});
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');

  async function load() {
    const [list, goals] = await Promise.all([api.projects.list(), api.goals.list()]);
    setProjects(list);
    setAllGoals(goals);

    const goalIds = [...new Set([...list.flatMap((p) => p.goalIds), ...goals.map((g) => g.id)])];
    if (goalIds.length) {
      const resolved = await api.resolve(goalIds);
      setGoalNames(Object.fromEntries(resolved.map((r) => [r.id, r.name])));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveEdits(p, data) {
    await api.projects.update(p.id, data);
    setEditingId(null);
    load();
  }

  async function deleteProject(p) {
    setProjects((prev) => prev.filter((x) => x.id !== p.id));
    await api.projects.remove(p.id);
  }

  async function createProject() {
    if (!name.trim()) return;
    await api.projects.create({ name });
    setName('');
    setNewOpen(false);
    load();
  }

  async function toggleExpand(p) {
    if (expandedId === p.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(p.id);
    if (!tasksByProject[p.id]) {
      const tasks = await api.projects.tasks(p.id);
      setTasksByProject((prev) => ({ ...prev, [p.id]: tasks }));
    }
  }

  async function toggleTaskDone(projectId, task) {
    await api.tasks.update(task.id, { done: !task.done });
    setTasksByProject((prev) => ({
      ...prev,
      [projectId]: prev[projectId].map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)),
    }));
  }

  return (
    <div className="page">
      <h1>Progetti</h1>

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>
          + Nuovo progetto
        </button>
      ) : (
        <div className="card">
          <input type="text" placeholder="Nome progetto" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={createProject}>Crea</button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Tutti i progetti</h2>
      {!projects ? (
        <div className="loading">Caricamento...</div>
      ) : projects.length === 0 ? (
        <div className="empty">Nessun progetto.</div>
      ) : (
        projects.map((p) => (
          <SwipeItem key={p.id} onDelete={() => deleteProject(p)}>
            <div className="card">
              <div className="row-between" style={{ marginBottom: 8 }}>
                <span onClick={() => toggleExpand(p)} style={{ cursor: 'pointer' }}>{p.name}</span>
                <button
                  className="btn secondary"
                  onClick={() => setEditingId(editingId === p.id ? null : p.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <EditIcon /> Modifica
                </button>
              </div>

              {editingId === p.id ? (
                <ProjectEditForm project={p} allGoals={allGoals} onSave={saveEdits} onCancel={() => setEditingId(null)} />
              ) : (
                <>
                  {p.goalIds.length > 0 && (
                    <div className="row" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
                      {p.goalIds.map((gid) => (
                        <span key={gid} className="pill">🎯 {goalNames[gid] || '...'}</span>
                      ))}
                    </div>
                  )}
                  <div className="row-between">
                    <div className="row" style={{ gap: 6 }}>
                      <span className="pill">{p.status}</span>
                      {p.priority && <span className="pill">{p.priority}</span>}
                    </div>
                    <div className="row" style={{ gap: 6 }}>
                      {p.startDate && <span className="pill">{p.startDate.slice(0, 10)}</span>}
                      {p.progress != null && <span className="pill">{Math.round(p.progress * 100)}%</span>}
                    </div>
                  </div>
                </>
              )}

              {expandedId === p.id && (
                <div style={{ marginTop: 10, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                  {!tasksByProject[p.id] ? (
                    <div className="loading">Caricamento task...</div>
                  ) : tasksByProject[p.id].length === 0 ? (
                    <div className="empty">Nessuna task collegata.</div>
                  ) : (
                    tasksByProject[p.id].map((t) => (
                      <label key={t.id} className={`checkbox-row${t.done ? ' done' : ''}`}>
                        <input type="checkbox" checked={t.done} onChange={() => toggleTaskDone(p.id, t)} />
                        <span className="label">{t.name}</span>
                      </label>
                    ))
                  )}
                </div>
              )}
            </div>
          </SwipeItem>
        ))
      )}
    </div>
  );
}

function ProjectEditForm({ project, allGoals, onSave, onCancel }) {
  const [status, setStatus] = useState(project.status || 'Not started');
  const [priority, setPriority] = useState(project.priority || 'medium');
  const [startDate, setStartDate] = useState(project.startDate?.slice(0, 10) || '');
  const [goalIds, setGoalIds] = useState(project.goalIds || []);

  function toggleGoal(id) {
    setGoalIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div style={{ marginBottom: 8 }}>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>
      <div style={{ height: 8 }} />
      <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      <div style={{ height: 8 }} />
      <div className="empty" style={{ padding: 0, marginBottom: 6 }}>Goal collegati</div>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
        {allGoals.length === 0 ? (
          <span className="empty" style={{ padding: 0 }}>Nessun goal attivo disponibile.</span>
        ) : (
          allGoals.map((g) => (
            <span
              key={g.id}
              className={`pill${goalIds.includes(g.id) ? ' high' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => toggleGoal(g.id)}
            >
              {g.name}
            </span>
          ))
        )}
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => onSave(project, { status, priority, startDate, goalIds })}>Salva</button>
        <button className="btn secondary" onClick={onCancel}>Annulla</button>
      </div>
    </div>
  );
}
