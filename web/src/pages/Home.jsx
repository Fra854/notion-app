import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import SwipeItem from '../components/SwipeItem';

const PRIORITIES = ['Low', 'Medium', 'High'];

function priorityClass(p) {
  if (!p) return '';
  return p.toLowerCase();
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function Home() {
  const [habits, setHabits] = useState(null);
  const [tasks, setTasks] = useState(null);
  const [projects, setProjects] = useState(null);
  const [lessons, setLessons] = useState(null);
  const [balance, setBalance] = useState(null);

  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDate, setNewTaskDate] = useState(todayISO());
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  async function load() {
    const [h, t, p, l, b] = await Promise.all([
      api.habits.list(),
      api.tasks.list('today'),
      api.projects.list('in-progress'),
      api.lessons.list(),
      api.finance.balanceHistory(),
    ]);
    setHabits(h);
    setTasks(t);
    setProjects(p);
    setLessons(l);
    setBalance(b);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 45000);
    return () => clearInterval(interval);
  }, []);

  async function toggleHabit(h) {
    const updated = await api.habits.toggle(h.id, !h.done, h.todayEntryId);
    setHabits((prev) =>
      prev.map((x) => (x.id === h.id ? { ...x, done: updated.done, todayEntryId: updated.id } : x))
    );
  }

  async function toggleTask(t) {
    await api.tasks.update(t.id, { done: !t.done });
    setTasks((prev) => prev.filter((x) => x.id !== t.id));
  }

  async function deleteTask(t) {
    setTasks((prev) => prev.filter((x) => x.id !== t.id));
    await api.tasks.remove(t.id);
  }

  async function deleteProject(p) {
    setProjects((prev) => prev.filter((x) => x.id !== p.id));
    await api.projects.remove(p.id);
  }

  async function createTask() {
    if (!newTaskName.trim()) return;
    await api.tasks.create({ name: newTaskName, date: newTaskDate, priority: newTaskPriority });
    setNewTaskName('');
    setNewTaskDate(todayISO());
    setNewTaskPriority('Medium');
    setNewTaskOpen(false);
    load();
  }

  async function createProject() {
    if (!newProjectName.trim()) return;
    await api.projects.create({ name: newProjectName });
    setNewProjectName('');
    setNewProjectOpen(false);
    load();
  }

  return (
    <div className="page">
      <h1>Oggi</h1>

      <h2>Habits di oggi</h2>
      {!habits ? (
        <div className="loading">Caricamento...</div>
      ) : habits.length === 0 ? (
        <div className="empty">Nessuna habit.</div>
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

      <h2>Task di oggi</h2>
      {!tasks ? (
        <div className="loading">Caricamento...</div>
      ) : tasks.length === 0 ? (
        <div className="empty">Nessuna task per oggi.</div>
      ) : (
        tasks.map((t) => (
          <SwipeItem key={t.id} onDelete={() => deleteTask(t)}>
            <div className="card row-between">
              <label className="row" style={{ flex: 1 }}>
                <input type="checkbox" checked={false} onChange={() => toggleTask(t)} />
                <span style={{ flex: 1 }}>{t.name}</span>
              </label>
              {t.priority && <span className={`pill ${priorityClass(t.priority)}`}>{t.priority}</span>}
            </div>
          </SwipeItem>
        ))
      )}

      {!newTaskOpen ? (
        <button className="btn secondary" onClick={() => setNewTaskOpen(true)}>+ Nuova task</button>
      ) : (
        <div className="card">
          <input
            type="text"
            placeholder="Nome task"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
          />
          <div style={{ height: 8 }} />
          <input type="date" value={newTaskDate} onChange={(e) => setNewTaskDate(e.target.value)} />
          <div style={{ height: 8 }} />
          <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={createTask}>Crea</button>
            <button className="btn secondary" onClick={() => setNewTaskOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Progetti in corso</h2>
      {!projects ? (
        <div className="loading">Caricamento...</div>
      ) : projects.length === 0 ? (
        <div className="empty">Nessun progetto in corso.</div>
      ) : (
        projects.map((p) => (
          <SwipeItem key={p.id} onDelete={() => deleteProject(p)}>
            <div className="card row-between">
              <span>{p.name}</span>
              {p.progress != null && <span className="pill">{Math.round(p.progress * 100)}%</span>}
            </div>
          </SwipeItem>
        ))
      )}

      {!newProjectOpen ? (
        <button className="btn secondary" onClick={() => setNewProjectOpen(true)}>+ Nuovo progetto</button>
      ) : (
        <div className="card">
          <input
            type="text"
            placeholder="Nome progetto"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
          />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={createProject}>Crea</button>
            <button className="btn secondary" onClick={() => setNewProjectOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Lezioni della settimana</h2>
      {!lessons ? (
        <div className="loading">Caricamento...</div>
      ) : lessons.length === 0 ? (
        <div className="empty">Nessuna lezione questa settimana.</div>
      ) : (
        lessons.map((l) => (
          <div key={l.id} className="card row-between">
            <span>{l.topic}</span>
            <span className="pill">{l.date?.slice(0, 10)}</span>
          </div>
        ))
      )}

      <h2>Saldo conti</h2>
      {!balance ? (
        <div className="loading">Caricamento...</div>
      ) : (
        <div className="card">
          <div style={{ marginBottom: 8, fontSize: 20, fontWeight: 600 }}>
            € {balance.totalCurrent?.toFixed(2)}
          </div>
          {balance.series?.length > 1 ? (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={balance.series}>
                <XAxis dataKey="date" hide />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip />
                <Line type="monotone" dataKey="balance" stroke="var(--accent)" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty">Non ci sono ancora abbastanza transazioni per il grafico.</div>
          )}
        </div>
      )}
    </div>
  );
}
