import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

function mapRecipe(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    type: P.getSelect(props, 'Type'),
    difficulty: P.getSelect(props, 'Difficulty'),
    rate: P.getSelect(props, 'Rate'),
    favorite: P.getCheckbox(props, 'Favorites '),
    prepTime: P.getRichText(props, 'Prep Time'),
    cookingTime: P.getRichText(props, 'Cooking/Chilling Time'),
    servings: P.getNumber(props, 'Servings'),
    link: P.getRichText(props, 'Link'),
  };
}

router.get('/', async (req, res) => {
  try {
    const result = await notion.databases.query({ database_id: DB.RECIPE });
    res.json(result.results.map(mapRecipe));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/meal/:id -> recipe + page content (blocks)
router.get('/:id', async (req, res) => {
  try {
    const page = await notion.pages.retrieve({ page_id: req.params.id });
    const blocks = await notion.blocks.children.list({ block_id: req.params.id, page_size: 100 });
    const text = blocks.results
      .map((b) => b[b.type]?.rich_text?.map((t) => t.plain_text).join('') || '')
      .join('\n');
    res.json({ ...mapRecipe(page), content: text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/meal/:id/content { content }
router.patch('/:id/content', async (req, res) => {
  try {
    const { content } = req.body;
    const existing = await notion.blocks.children.list({ block_id: req.params.id, page_size: 100 });
    for (const block of existing.results) {
      await notion.blocks.delete({ block_id: block.id });
    }
    await notion.blocks.children.append({
      block_id: req.params.id,
      children: [{ object: 'block', paragraph: { rich_text: [{ text: { content: content || '' } }] } }],
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, type, difficulty, servings, prepTime, link } = req.body;
    const properties = { ...P.title('Name', name) };
    if (type) Object.assign(properties, P.select('Type', type));
    if (difficulty) Object.assign(properties, P.select('Difficulty', difficulty));
    if (servings) Object.assign(properties, P.number('Servings', servings));
    if (prepTime) Object.assign(properties, P.richText('Prep Time', prepTime));
    if (link) Object.assign(properties, P.richText('Link', link));

    const page = await notion.pages.create({ parent: { database_id: DB.RECIPE }, properties });
    res.json(mapRecipe(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { name, favorite, rate, difficulty } = req.body;
    const properties = {};
    if (name !== undefined) Object.assign(properties, P.title('Name', name));
    if (favorite !== undefined) Object.assign(properties, P.checkbox('Favorites ', favorite));
    if (rate !== undefined) Object.assign(properties, P.select('Rate', rate));
    if (difficulty !== undefined) Object.assign(properties, P.select('Difficulty', difficulty));
    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapRecipe(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/meal/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
