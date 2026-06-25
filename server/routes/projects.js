import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapProject(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    status: P.getStatus(props, 'Status'),
    priority: P.getSelect(props, 'Priority'),
    startDate: P.getDate(props, 'Start date'),
    progress: P.getRollup(props, 'Progress'),
    archived: P.getCheckbox(props, 'Archive'),
    taskIds: P.getRelationIds(props, 'Task'),
    goalIds: P.getRelationIds(props, 'goals'),
  };
}

// GET /api/projects?scope=in-progress|all
router.get('/', async (req, res) => {
  try {
    const { scope } = req.query;
    const filter =
      scope === 'in-progress'
        ? {
            and: [
              { property: 'Archive', checkbox: { equals: false } },
              { property: 'Status', status: { equals: 'In progress' } },
            ],
          }
        : { property: 'Archive', checkbox: { equals: false } };

    const result = await notion.databases.query({ database_id: DB.PROJECTS, filter });
    res.json(result.results.map(mapProject));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/:id/tasks -> tasks linked to this project
router.get('/:id/tasks', async (req, res) => {
  try {
    const result = await notion.databases.query({
      database_id: DB.TASK,
      filter: { property: 'Projects', relation: { contains: req.params.id } },
    });
    const tasks = result.results.map((page) => ({
      id: page.id,
      name: P.getTitle(page.properties, 'Name'),
      done: P.getCheckbox(page.properties, 'status'),
    }));
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/projects/:id { name?, status?, priority?, startDate?, goalIds? }
router.patch('/:id', async (req, res) => {
  try {
    const { name, status, priority, startDate, goalIds } = req.body;
    const properties = {};
    if (name !== undefined) Object.assign(properties, P.title('Name', name));
    if (status !== undefined) Object.assign(properties, P.status('Status', status));
    if (priority !== undefined) Object.assign(properties, P.select('Priority', priority));
    if (startDate !== undefined) Object.assign(properties, P.date('Start date', startDate));
    if (goalIds !== undefined) Object.assign(properties, P.relation('goals', goalIds));
    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapProject(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects { name, priority?, startDate? }
router.post('/', async (req, res) => {
  try {
    const { name, priority, startDate } = req.body;
    const properties = {
      ...P.title('Name', name),
      ...P.status('Status', 'Not started'),
    };
    if (priority) Object.assign(properties, P.select('Priority', priority));
    if (startDate) Object.assign(properties, P.date('Start date', startDate));
    const page = await notion.pages.create({ parent: { database_id: DB.PROJECTS }, properties });
    res.json(mapProject(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/projects/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
