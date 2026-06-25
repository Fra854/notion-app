import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapBook(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    author: P.getRichText(props, 'Author'),
    status: P.getStatus(props, 'Status'),
    currentPage: P.getNumber(props, 'Current page'),
    totalPages: P.getNumber(props, 'Total pages'),
    progress: P.getFormula(props, 'Progress'),
    genreIds: P.getRelationIds(props, 'Genre'),
  };
}

// GET /api/books/genres -> available genre options
router.get('/genres', async (req, res) => {
  try {
    const result = await notion.databases.query({ database_id: DB.GENRE_BOOKS });
    res.json(result.results.map((p) => ({ id: p.id, name: P.getTitle(p.properties, 'Name') })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const result = await notion.databases.query({ database_id: DB.BOOKS });
    res.json(result.results.map(mapBook));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, author, totalPages, status } = req.body;
    const properties = { ...P.title('Name', name) };
    if (author) Object.assign(properties, P.richText('Author', author));
    if (totalPages) Object.assign(properties, P.number('Total pages', totalPages));
    Object.assign(properties, P.status('Status', status || 'Want to Read'));
    const page = await notion.pages.create({ parent: { database_id: DB.BOOKS }, properties });
    res.json(mapBook(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { currentPage, totalPages, status, name, author, genreIds } = req.body;
    const properties = {};
    if (currentPage !== undefined) Object.assign(properties, P.number('Current page', currentPage));
    if (totalPages !== undefined) Object.assign(properties, P.number('Total pages', totalPages));
    if (status !== undefined) Object.assign(properties, P.status('Status', status));
    if (name !== undefined) Object.assign(properties, P.title('Name', name));
    if (author !== undefined) Object.assign(properties, P.richText('Author', author));
    if (genreIds !== undefined) Object.assign(properties, P.relation('Genre', genreIds));
    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapBook(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/books/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
