import express from 'express';
import { notion } from '../notion.js';

const router = express.Router();

function findTitle(properties) {
  for (const key of Object.keys(properties)) {
    if (properties[key].type === 'title') {
      return properties[key].title.map((t) => t.plain_text).join('');
    }
  }
  return '';
}

// GET /api/resolve?ids=id1,id2,id3 -> [{ id, name }]
router.get('/', async (req, res) => {
  try {
    const ids = (req.query.ids || '').split(',').filter(Boolean);
    const results = await Promise.all(
      ids.map(async (id) => {
        try {
          const page = await notion.pages.retrieve({ page_id: id });
          return { id, name: findTitle(page.properties) };
        } catch {
          return { id, name: null };
        }
      })
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
