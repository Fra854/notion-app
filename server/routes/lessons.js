import express from 'express';
import { notion, DB } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapLesson(page) {
  const props = page.properties;
  return {
    id: page.id,
    topic: P.getTitle(props, ' Topic'),
    date: P.getDate(props, 'Date'),
    reminder: P.getRichText(props, 'Reminder'),
    archived: P.getCheckbox(props, 'Archived'),
  };
}

// GET /api/lessons?scope=week
router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const filter = {
      and: [
        { property: 'Archived', checkbox: { equals: false } },
        { property: 'Date', date: { on_or_after: startOfWeek.toISOString().slice(0, 10) } },
        { property: 'Date', date: { on_or_before: endOfWeek.toISOString().slice(0, 10) } },
      ],
    };

    const result = await notion.databases.query({ database_id: DB.LESSONS, filter });
    res.json(result.results.map(mapLesson));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
