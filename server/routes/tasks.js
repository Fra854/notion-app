import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapTask(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    done: P.getCheckbox(props, 'status'),
    date: P.getDate(props, 'Date'),
    priority: P.getSelect(props, 'Priority'),
    description: P.getRichText(props, 'Description'),
    projectIds: P.getRelationIds(props, 'Projects'),
    goalIds: P.getRelationIds(props, 'Goals'),
  };
}

// GET /api/tasks?scope=today|all
router.get('/', async (req, res) => {
  try {
    const { scope } = req.query;
    const filter =
      scope === 'today'
        ? {
            and: [
              { property: 'status', checkbox: { equals: false } },
              { property: 'Date', date: { equals: new Date().toISOString().slice(0, 10) } },
            ],
          }
        : { property: 'status', checkbox: { equals: false } };

    const result = await notion.databases.query({ database_id: DB.TASK, filter });
    res.json(result.results.map(mapTask));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/tasks/:id  { done?, name?, date?, priority?, description? }
router.patch('/:id', async (req, res) => {
  try {
    const { done, name, date, priority, description } = req.body;
    const properties = {};
    if (done !== undefined) Object.assign(properties, P.checkbox('status', done));
    if (name !== undefined) Object.assign(properties, P.title('Name', name));
    if (date !== undefined) Object.assign(properties, P.date('Date', date));
    if (priority !== undefined) Object.assign(properties, P.select('Priority', priority));
    if (description !== undefined) Object.assign(properties, P.richText('Description', description));

    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapTask(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/tasks  { name, date?, priority?, description? }
router.post('/', async (req, res) => {
  try {
    const { name, date, priority, description } = req.body;
    const properties = {
      ...P.title('Name', name),
      ...P.checkbox('status', false),
    };
    if (date) Object.assign(properties, P.date('Date', date));
    if (priority) Object.assign(properties, P.select('Priority', priority));
    if (description) Object.assign(properties, P.richText('Description', description));

    const page = await notion.pages.create({
      parent: { database_id: DB.TASK },
      properties,
    });
    res.json(mapTask(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
