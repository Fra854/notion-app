import { Client } from '@notionhq/client';
import dotenv from 'dotenv';

dotenv.config();

export const notion = new Client({
  auth: process.env.NOTION_TOKEN,
  notionVersion: '2022-06-28',
});

export const DB = {
  TASK: process.env.DB_TASK,
  HABITS: process.env.DB_HABITS,
  HABIT_TRACKER: '305d5e4f4b6880a6b655cb2ef9cdb5ce',
  GOALS: process.env.DB_GOALS,
  PROJECTS: process.env.DB_PROJECTS,
  LESSONS: process.env.DB_LESSONS,
  JOURNAL_ENTRIES: process.env.DB_JOURNAL_ENTRIES,
  ACCOUNT: process.env.DB_ACCOUNT,
  INCOME_EXPENSE: process.env.DB_INCOME_EXPENSE,
  TRANSACTIONS: process.env.DB_TRANSACTIONS,
  RECIPE: process.env.DB_RECIPE,
  BOOKS: process.env.DB_BOOKS,
  MOVIES: process.env.DB_MOVIES,
  SERIES: process.env.DB_SERIES,
  WORDS: process.env.DB_WORDS,
  GENRE_BOOKS: process.env.DB_GENRE_BOOKS,
  GENRE_MOVIES: process.env.DB_GENRE_MOVIES,
  LANGUAGES: process.env.DB_LANGUAGES,
};

export async function archivePage(pageId) {
  return notion.pages.update({ page_id: pageId, archived: true });
}
