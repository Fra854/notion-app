import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapEntry(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    date: P.getDate(props, 'Date'),
    favourite: P.getCheckbox(props, 'Favourite'),
  };
}

// GET /api/journal?scope=today|week|all
router.get('/', async (req, res) => {
  try {
    const { scope } = req.query;
    let filter;
    if (scope === 'today') {
      filter = { property: 'Date', date: { equals: new Date().toISOString().slice(0, 10) } };
    } else if (scope === 'week') {
      const now = new Date();
      const start = new Date(now);
      start.setDate(now.getDate() - 6);
      filter = { property: 'Date', date: { on_or_after: start.toISOString().slice(0, 10) } };
    }

    const result = await notion.databases.query({
      database_id: DB.JOURNAL_ENTRIES,
      ...(filter ? { filter } : {}),
      sorts: [{ property: 'Date', direction: 'descending' }],
    });
    res.json(result.results.map(mapEntry));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/journal/:id -> entry + page content (blocks)
router.get('/:id', async (req, res) => {
  try {
    const page = await notion.pages.retrieve({ page_id: req.params.id });
    const blocks = await notion.blocks.children.list({ block_id: req.params.id, page_size: 100 });
    const text = blocks.results
      .map((b) => b[b.type]?.rich_text?.map((t) => t.plain_text).join('') || '')
      .join('\n');
    res.json({ ...mapEntry(page), content: text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/journal { name, date, content, favourite? }
router.post('/', async (req, res) => {
  try {
    const { name, date, content, favourite } = req.body;
    const page = await notion.pages.create({
      parent: { database_id: DB.JOURNAL_ENTRIES },
      properties: {
        ...P.title('Name', name || `Entry - ${date}`),
        ...P.date('Date', date),
        ...P.checkbox('Favourite', !!favourite),
      },
      children: content
        ? [{ object: 'block', paragraph: { rich_text: [{ text: { content } }] } }]
        : [],
    });
    res.json(mapEntry(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/journal/:id { content?, favourite?, name? }
router.patch('/:id', async (req, res) => {
  try {
    const { content, favourite, name } = req.body;
    const properties = {};
    if (favourite !== undefined) Object.assign(properties, P.checkbox('Favourite', favourite));
    if (name !== undefined) Object.assign(properties, P.title('Name', name));
    if (Object.keys(properties).length) {
      await notion.pages.update({ page_id: req.params.id, properties });
    }
    if (content !== undefined) {
      const existing = await notion.blocks.children.list({ block_id: req.params.id, page_size: 100 });
      for (const block of existing.results) {
        await notion.blocks.delete({ block_id: block.id });
      }
      await notion.blocks.children.append({
        block_id: req.params.id,
        children: [{ object: 'block', paragraph: { rich_text: [{ text: { content } }] } }],
      });
    }
    const page = await notion.pages.retrieve({ page_id: req.params.id });
    res.json(mapEntry(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/journal/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
