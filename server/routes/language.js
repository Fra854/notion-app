import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

const TAGS = ['Common', 'Greetings'];

function mapWord(page) {
  const props = page.properties;
  return {
    id: page.id,
    word: P.getTitle(props, 'Word / Phrase'),
    definition: P.getRichText(props, 'Definition'),
    example: P.getRichText(props, 'Example Sentence'),
    pronunciation: P.getRichText(props, 'Pronounciation'),
    languageId: P.getRelationIds(props, 'Languages')[0] || null,
    tags: P.getMultiSelect(props, 'Tags'),
  };
}

// GET /api/language/options -> fixed tag options
router.get('/options', (req, res) => {
  res.json({ tags: TAGS });
});

// GET /api/language/languages -> available language options
router.get('/languages', async (req, res) => {
  try {
    const result = await notion.databases.query({ database_id: DB.LANGUAGES });
    res.json(result.results.map((p) => ({ id: p.id, name: P.getTitle(p.properties, 'Name') })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const result = await notion.databases.query({ database_id: DB.WORDS });
    res.json(result.results.map(mapWord));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { word, definition, example, pronunciation, languageId, tags } = req.body;
    const properties = { ...P.title('Word / Phrase', word) };
    if (definition) Object.assign(properties, P.richText('Definition', definition));
    if (example) Object.assign(properties, P.richText('Example Sentence', example));
    if (pronunciation) Object.assign(properties, P.richText('Pronounciation', pronunciation));
    if (languageId) Object.assign(properties, P.relation('Languages', [languageId]));
    if (tags) Object.assign(properties, P.multiSelect('Tags', tags));
    const page = await notion.pages.create({ parent: { database_id: DB.WORDS }, properties });
    res.json(mapWord(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { word, definition, example, pronunciation, languageId, tags } = req.body;
    const properties = {};
    if (word !== undefined) Object.assign(properties, P.title('Word / Phrase', word));
    if (definition !== undefined) Object.assign(properties, P.richText('Definition', definition));
    if (example !== undefined) Object.assign(properties, P.richText('Example Sentence', example));
    if (pronunciation !== undefined) Object.assign(properties, P.richText('Pronounciation', pronunciation));
    if (languageId !== undefined) Object.assign(properties, P.relation('Languages', languageId ? [languageId] : []));
    if (tags !== undefined) Object.assign(properties, P.multiSelect('Tags', tags));
    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapWord(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/language/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
