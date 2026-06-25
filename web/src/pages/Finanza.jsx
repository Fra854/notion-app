import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import SwipeItem from '../components/SwipeItem';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function Finanza() {
  const [accounts, setAccounts] = useState(null);
  const [balance, setBalance] = useState(null);
  const [entries, setEntries] = useState(null);

  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('EXPENSES');
  const [accountId, setAccountId] = useState('');

  const [newAccountOpen, setNewAccountOpen] = useState(false);
  const [accountName, setAccountName] = useState('');
  const [accountInitial, setAccountInitial] = useState('');

  async function load() {
    const [a, b, e] = await Promise.all([
      api.finance.accounts(),
      api.finance.balanceHistory(),
      api.finance.entries('month'),
    ]);
    setAccounts(a);
    setBalance(b);
    setEntries(e);
    if (a.length && !accountId) setAccountId(a[0].id);
  }

  useEffect(() => {
    load();
  }, []);

  async function addEntry() {
    if (!name.trim() || !amount) return;
    await api.finance.addEntry({ name, amount: Number(amount), type, date: todayISO(), accountId });
    setName('');
    setAmount('');
    setNewOpen(false);
    load();
  }

  async function updateInitial(a, value) {
    await api.finance.updateAccount(a.id, { initialAmount: Number(value) });
    load();
  }

  async function deleteAccount(a) {
    setAccounts((prev) => prev.filter((x) => x.id !== a.id));
    await api.finance.removeAccount(a.id);
  }

  async function createAccount() {
    if (!accountName.trim()) return;
    await api.finance.createAccount({ name: accountName, initialAmount: Number(accountInitial) || 0 });
    setAccountName('');
    setAccountInitial('');
    setNewAccountOpen(false);
    load();
  }

  return (
    <div className="page">
      <h1>Finanza</h1>

      <h2>Saldo totale</h2>
      {!balance ? (
        <div className="loading">Caricamento...</div>
      ) : (
        <div className="card">
          <div style={{ marginBottom: 8, fontSize: 22, fontWeight: 600 }}>
            € {balance.totalCurrent?.toFixed(2)}
          </div>
          {balance.series?.length > 1 ? (
            <ResponsiveContainer width="100%" height={180}>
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

      {!newOpen ? (
        <button className="btn" onClick={() => setNewOpen(true)}>+ Nuova entrata/uscita</button>
      ) : (
        <div className="card">
          <input type="text" placeholder="Descrizione" value={name} onChange={(e) => setName(e.target.value)} />
          <div style={{ height: 8 }} />
          <input
            type="text"
            inputMode="decimal"
            placeholder="Importo"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <div style={{ height: 8 }} />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="EXPENSES">Uscita</option>
            <option value="INCOMES">Entrata</option>
          </select>
          <div style={{ height: 8 }} />
          <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {accounts?.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={addEntry}>Salva</button>
            <button className="btn secondary" onClick={() => setNewOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Conti</h2>
      {!accounts ? (
        <div className="loading">Caricamento...</div>
      ) : (
        accounts.map((a) => (
          <SwipeItem key={a.id} onDelete={() => deleteAccount(a)}>
            <div className="card">
              <div className="row-between" style={{ marginBottom: 6 }}>
                <span>{a.name}</span>
                <span className="pill">€ {a.currentBalance?.toFixed(2)}</span>
              </div>
              <div className="row">
                <span className="empty" style={{ padding: 0, whiteSpace: 'nowrap' }}>Saldo iniziale</span>
                <input
                  type="text"
                  inputMode="decimal"
                  defaultValue={a.initialAmount}
                  onBlur={(e) => e.target.value !== String(a.initialAmount) && updateInitial(a, e.target.value)}
                />
              </div>
            </div>
          </SwipeItem>
        ))
      )}

      {!newAccountOpen ? (
        <button className="btn secondary" onClick={() => setNewAccountOpen(true)}>+ Nuovo conto</button>
      ) : (
        <div className="card">
          <input
            type="text"
            placeholder="Nome conto"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
          />
          <div style={{ height: 8 }} />
          <input
            type="text"
            inputMode="decimal"
            placeholder="Saldo iniziale"
            value={accountInitial}
            onChange={(e) => setAccountInitial(e.target.value)}
          />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn" onClick={createAccount}>Crea</button>
            <button className="btn secondary" onClick={() => setNewAccountOpen(false)}>Annulla</button>
          </div>
        </div>
      )}

      <h2>Movimenti del mese</h2>
      {!entries ? (
        <div className="loading">Caricamento...</div>
      ) : entries.length === 0 ? (
        <div className="empty">Nessun movimento questo mese.</div>
      ) : (
        entries.map((e) => (
          <div key={e.id} className="card row-between">
            <span>{e.name}</span>
            <span className={`pill ${e.type === 'EXPENSES' ? 'high' : 'low'}`}>
              {e.type === 'EXPENSES' ? '-' : '+'}€ {Math.abs(e.amount || 0).toFixed(2)}
            </span>
          </div>
        ))
      )}
    </div>
  );
}
