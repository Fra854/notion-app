import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapAccount(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Account'),
    currentBalance: P.getFormula(props, 'Current Balance'),
    initialAmount: P.getNumber(props, 'Initial Amount'),
  };
}

function mapEntry(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    amount: P.getNumber(props, 'Amount'),
    date: P.getDate(props, 'Date'),
    type: P.getSelect(props, 'Type'),
    notes: P.getRichText(props, 'Notes'),
    accountId: P.getRelationIds(props, 'Accounts')[0] || null,
  };
}

// GET /api/finance/accounts -> current balances
router.get('/accounts', async (req, res) => {
  try {
    const result = await notion.databases.query({ database_id: DB.ACCOUNT });
    res.json(result.results.map(mapAccount));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/finance/accounts { name, initialAmount? }
router.post('/accounts', async (req, res) => {
  try {
    const { name, initialAmount } = req.body;
    const properties = { ...P.title('Account', name) };
    if (initialAmount !== undefined) Object.assign(properties, P.number('Initial Amount', initialAmount));
    const page = await notion.pages.create({ parent: { database_id: DB.ACCOUNT }, properties });
    res.json(mapAccount(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/finance/accounts/:id
router.delete('/accounts/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/finance/accounts/:id { initialAmount }
router.patch('/accounts/:id', async (req, res) => {
  try {
    const { initialAmount } = req.body;
    const properties = {};
    if (initialAmount !== undefined) Object.assign(properties, P.number('Initial Amount', initialAmount));
    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapAccount(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/finance/entries?scope=month -> income/expense entries
router.get('/entries', async (req, res) => {
  try {
    const { scope } = req.query;
    let filter;
    if (scope === 'month') {
      const now = new Date();
      const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      filter = { property: 'Date', date: { on_or_after: start } };
    }
    const result = await notion.databases.query({
      database_id: DB.INCOME_EXPENSE,
      ...(filter ? { filter } : {}),
      sorts: [{ property: 'Date', direction: 'descending' }],
    });
    res.json(result.results.map(mapEntry));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/finance/entries { name, amount, type, date, accountId, notes }
router.post('/entries', async (req, res) => {
  try {
    const { name, amount, type, date, accountId, notes } = req.body;
    const properties = {
      ...P.title('Name', name),
      ...P.number('Amount', amount),
      ...P.select('Type', type),
      ...P.date('Date', date),
    };
    if (accountId) Object.assign(properties, P.relation('Accounts', [accountId]));
    if (notes) Object.assign(properties, P.richText('Notes', notes));

    const page = await notion.pages.create({
      parent: { database_id: DB.INCOME_EXPENSE },
      properties,
    });
    res.json(mapEntry(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/finance/balance-history -> running total over time from income/expense entries
router.get('/balance-history', async (req, res) => {
  try {
    const accountsResult = await notion.databases.query({ database_id: DB.ACCOUNT });
    const accounts = accountsResult.results.map(mapAccount);
    const totalInitial = accounts.reduce((sum, a) => sum + (a.initialAmount || 0), 0);
    const totalCurrent = accounts.reduce((sum, a) => sum + (a.currentBalance || 0), 0);

    const entriesResult = await notion.databases.query({
      database_id: DB.INCOME_EXPENSE,
      sorts: [{ property: 'Date', direction: 'ascending' }],
    });
    const entries = entriesResult.results.map(mapEntry).filter((e) => e.date);

    let running = totalInitial;
    const series = entries.map((e) => {
      const signed = e.type === 'EXPENSES' ? -Math.abs(e.amount || 0) : Math.abs(e.amount || 0);
      running += signed;
      return { date: e.date, balance: running };
    });

    res.json({ totalCurrent, totalInitial, series });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
