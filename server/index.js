import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import tasksRouter from './routes/tasks.js';
import habitsRouter from './routes/habits.js';
import goalsRouter from './routes/goals.js';
import projectsRouter from './routes/projects.js';
import lessonsRouter from './routes/lessons.js';
import journalRouter from './routes/journal.js';
import financeRouter from './routes/finance.js';
import mealRouter from './routes/meal.js';
import booksRouter from './routes/books.js';
import moviesRouter from './routes/movies.js';
import languageRouter from './routes/language.js';
import resolveRouter from './routes/resolve.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/tasks', tasksRouter);
app.use('/api/habits', habitsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/lessons', lessonsRouter);
app.use('/api/journal', journalRouter);
app.use('/api/finance', financeRouter);
app.use('/api/meal', mealRouter);
app.use('/api/books', booksRouter);
app.use('/api/movies', moviesRouter);
app.use('/api/language', languageRouter);
app.use('/api/resolve', resolveRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Life app server listening on http://0.0.0.0:${port}`);
});
