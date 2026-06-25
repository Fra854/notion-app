import express from 'express';
import { notion, DB, archivePage } from '../notion.js';
import * as P from '../lib/props.js';

const router = express.Router();

const PLATFORMS = [
  'Apple TV+', 'beIN Connect', 'bluTV', 'Disney+', 'Exxen', 'Gain', 'HBO Max',
  'Hulu', 'Mubi', 'Netflix', 'Prime Video', 'YouTube', 'Other',
];
const RATINGS = ['⭐️', '⭐️⭐️', '⭐️⭐️⭐️', '⭐️⭐️⭐️⭐️', '⭐️⭐️⭐️⭐️⭐️'];

function dbFor(kind) {
  return kind === 'series' ? DB.SERIES : DB.MOVIES;
}

function mapItem(page) {
  const props = page.properties;
  return {
    id: page.id,
    name: P.getTitle(props, 'Name'),
    status: P.getStatus(props, 'Status'),
    favorite: P.getCheckbox(props, 'Favorite'),
    archived: P.getCheckbox(props, 'Archive'),
    genreIds: P.getRelationIds(props, 'Genre'),
    platform: P.getSelect(props, 'Platform'),
    rating: P.getSelect(props, 'Rating'),
    dateWatched: P.getDate(props, 'Date Watched'),
    episodesWatched: P.getNumber(props, 'Episodes Watched'),
    totalEpisodes: P.getNumber(props, 'Total Episodes'),
  };
}

// GET /api/movies/options -> fixed select options
router.get('/options', (req, res) => {
  res.json({ platforms: PLATFORMS, ratings: RATINGS });
});

// GET /api/movies/genres -> genre relation options (shared by movies/series)
router.get('/genres', async (req, res) => {
  try {
    const result = await notion.databases.query({ database_id: DB.GENRE_MOVIES });
    res.json(result.results.map((p) => ({ id: p.id, name: P.getTitle(p.properties, 'Name') })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/movies?kind=movie|series
router.get('/', async (req, res) => {
  try {
    const { kind } = req.query;
    const result = await notion.databases.query({ database_id: dbFor(kind) });
    res.json(result.results.map(mapItem));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/movies?kind=movie|series { name }
router.post('/', async (req, res) => {
  try {
    const { kind } = req.query;
    const { name } = req.body;
    const page = await notion.pages.create({
      parent: { database_id: dbFor(kind) },
      properties: { ...P.title('Name', name), ...P.status('Status', 'Not started') },
    });
    res.json(mapItem(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/movies/:id?kind=movie|series { status?, favorite?, genreIds?, platform?, rating?, dateWatched?, episodesWatched?, totalEpisodes? }
router.patch('/:id', async (req, res) => {
  try {
    const { status, favorite, genreIds, platform, rating, dateWatched, episodesWatched, totalEpisodes } = req.body;
    const properties = {};
    if (status !== undefined) Object.assign(properties, P.status('Status', status));
    if (favorite !== undefined) Object.assign(properties, P.checkbox('Favorite', favorite));
    if (genreIds !== undefined) Object.assign(properties, P.relation('Genre', genreIds));
    if (platform !== undefined) Object.assign(properties, P.select('Platform', platform));
    if (rating !== undefined) Object.assign(properties, P.select('Rating', rating));
    if (dateWatched !== undefined) Object.assign(properties, P.date('Date Watched', dateWatched));
    if (episodesWatched !== undefined) Object.assign(properties, P.number('Episodes Watched', episodesWatched));
    if (totalEpisodes !== undefined) Object.assign(properties, P.number('Total Episodes', totalEpisodes));
    const page = await notion.pages.update({ page_id: req.params.id, properties });
    res.json(mapItem(page));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/movies/:id
router.delete('/:id', async (req, res) => {
  try {
    await archivePage(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
