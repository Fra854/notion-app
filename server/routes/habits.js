import express from 'express';
import { notion, DB } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function mapHabit(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    description: P.getRichText(props, 'description'),
    icon: P.getRichText(props, 'icon '),
  };
}

function mapTrackerEntry(page) {
  const props = page.properties;
  return {
    id: page.id,
    date: P.getDate(props, 'Data'),
    done: P.getCheckbox(props, 'Done'),
    habitIds: P.getRelationIds(props, 'Habits'),
  };
}

// GET /api/habits  -> list all habits with today's done status
router.get('/', async (req, res) => {
  try {
    const habitsResult = await notion.databases.query({ database_id: DB.HABITS });
    const habits = habitsResult.results.map(mapHabit);

    const today = todayISO();
    const trackerResult = await notion.databases.query({
      database_id: DB.HABIT_TRACKER,
      filter: { property: 'Data', date: { equals: today } },
    });
    const entries = trackerResult.results.map(mapTrackerEntry);

    const habitsWithStatus = habits.map((h) => {
      const entry = entries.find((e) => e.habitIds.includes(h.id));
      return { ...h, todayEntryId: entry?.id || null, done: entry?.done || false };
    });

    res.json(habitsWithStatus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/habits/month?year=2026&month=6 -> tracker entries for the month
router.get('/month', async (req, res) => {
  try {
    const year = Number(req.query.year) || new Date().getFullYear();
    const month = Number(req.query.month) || new Date().getMonth() + 1;
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).getDate();
    const end = `${year}-${String(month).padStart(2, '0')}-${String(endDate).padStart(2, '0')}`;

    const result = await notion.databases.query({
      database_id: DB.HABIT_TRACKER,
      filter: {
        and: [
          { property: 'Data', date: { on_or_after: start } },
          { property: 'Data', date: { on_or_before: end } },
        ],
      },
    });
    res.json(result.results.map(mapTrackerEntry));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/habits/:id/toggle  { done, entryId? } -> create or update today's tracker entry
router.post('/:id/toggle', async (req, res) => {
  try {
    const { done, entryId } = req.body;
    const habitId = req.params.id;

    if (entryId) {
      const page = await notion.pages.update({
        page_id: entryId,
        properties: { ...P.checkbox('Done', done) },
      });
      return res.json(mapTrackerEntry(page));
    }

    const habitPage = await notion.pages.retrieve({ page_id: habitId });
    const habitName = P.getTitle(habitPage.properties, 'Name');

    const page = await notion.pages.create({
      parent: { database_id: DB.HABIT_TRACKER },
      properties: {
        ...P.title('Name', `${habitName} - ${todayISO()}`),
        ...P.date('Data', todayISO()),
        ...P.checkbox('Done', done),
        ...P.relation('Habits', [habitId]),
      },
    });
    res.json(mapTrackerEntry(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
