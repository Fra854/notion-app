import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapGoal(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    status: P.getStatus(props, 'Status'),
    group: P.getSelect(props, 'group'),
    year: P.getSelect(props, 'Year'),
    archived: P.getCheckbox(props, 'Archivies'),
    projectIds: P.getRelationIds(props, 'Projects'),
    taskIds: P.getRelationIds(props, 'Task'),
  };
}

// GET /api/goals -> active (not Done, not archived)
router.get('/', async (req, res) => {
  try {
    const result = await notion.databases.query({
      database_id: DB.GOALS,
      filter: {
        and: [
          { property: 'Archivies', checkbox: { equals: false } },
          { property: 'Status', status: { does_not_equal: 'Done' } },
        ],
      },
    });
    res.json(result.results.map(mapGoal));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/goals { name, group? }
router.post('/', async (req, res) => {
  try {
    const { name, group } = req.body;
    const properties = {
      ...P.title('Name', name),
      ...P.status('Status', 'Not started'),
    };
    if (group) Object.assign(properties, P.select('group', group));
    const page = await notion.pages.create({ parent: { database_id: DB.GOALS }, properties });
    res.json(mapGoal(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/goals/:id { name?, status?, group?, year? }
router.patch('/:id', async (req, res) => {
  try {
    const { name, status, group, year } = req.body;
    const properties = {};
    if (name !== undefined) Object.assign(properties, P.title('Name', name));
    if (status !== undefined) Object.assign(properties, P.status('Status', status));
    if (group !== undefined) Object.assign(properties, P.select('group', group));
    if (year !== undefined) Object.assign(properties, P.select('Year', year));
    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapGoal(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/goals/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
