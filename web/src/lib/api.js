const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  tasks: {
    list: (scope) => request(`/tasks${scope ? `?scope=${scope}` : ''}`),
    update: (id, data) => request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    create: (data) => request('/tasks', { method: 'POST', body: JSON.stringify(data) }),
    remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  },
  habits: {
    list: () => request('/habits'),
    month: (year, month) => request(`/habits/month?year=${year}&month=${month}`),
    toggle: (id, done, entryId) =>
      request(`/habits/${id}/toggle`, { method: 'POST', body: JSON.stringify({ done, entryId }) }),
  },
  goals: {
    list: () => request('/goals'),
    create: (data) => request('/goals', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/goals/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    remove: (id) => request(`/goals/${id}`, { method: 'DELETE' }),
  },
  projects: {
    list: (scope) => request(`/projects${scope ? `?scope=${scope}` : ''}`),
    update: (id, data) => request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    create: (data) => request('/projects', { method: 'POST', body: JSON.stringify(data) }),
    remove: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
    tasks: (id) => request(`/projects/${id}/tasks`),
  },
  resolve: (ids) => (ids.length ? request(`/resolve?ids=${ids.join(',')}`) : Promise.resolve([])),
  lessons: {
    list: () => request('/lessons'),
  },
  journal: {
    list: (scope) => request(`/journal${scope ? `?scope=${scope}` : ''}`),
    get: (id) => request(`/journal/${id}`),
    create: (data) => request('/journal', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/journal/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    remove: (id) => request(`/journal/${id}`, { method: 'DELETE' }),
  },
  finance: {
    accounts: () => request('/finance/accounts'),
    createAccount: (data) => request('/finance/accounts', { method: 'POST', body: JSON.stringify(data) }),
    updateAccount: (id, data) => request(`/finance/accounts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    removeAccount: (id) => request(`/finance/accounts/${id}`, { method: 'DELETE' }),
    balanceHistory: () => request('/finance/balance-history'),
    entries: (scope) => request(`/finance/entries${scope ? `?scope=${scope}` : ''}`),
    addEntry: (data) => request('/finance/entries', { method: 'POST', body: JSON.stringify(data) }),
  },
  meal: {
    list: () => request('/meal'),
    get: (id) => request(`/meal/${id}`),
    create: (data) => request('/meal', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/meal/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    updateContent: (id, content) =>
      request(`/meal/${id}/content`, { method: 'PATCH', body: JSON.stringify({ content }) }),
    remove: (id) => request(`/meal/${id}`, { method: 'DELETE' }),
  },
  books: {
    list: () => request('/books'),
    genres: () => request('/books/genres'),
    create: (data) => request('/books', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/books/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    remove: (id) => request(`/books/${id}`, { method: 'DELETE' }),
  },
  movies: {
    list: (kind) => request(`/movies?kind=${kind}`),
    genres: () => request('/movies/genres'),
    options: () => request('/movies/options'),
    create: (kind, data) => request(`/movies?kind=${kind}`, { method: 'POST', body: JSON.stringify(data) }),
    update: (id, kind, data) => request(`/movies/${id}?kind=${kind}`, { method: 'PATCH', body: JSON.stringify(data) }),
    remove: (id) => request(`/movies/${id}`, { method: 'DELETE' }),
  },
  language: {
    list: () => request('/language'),
    languages: () => request('/language/languages'),
    options: () => request('/language/options'),
    create: (data) => request('/language', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/language/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    remove: (id) => request(`/language/${id}`, { method: 'DELETE' }),
  },
};
