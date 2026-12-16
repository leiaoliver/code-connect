import { Client } from 'pg';
import { TEST_DATABASE_URL } from './database-url.js';

/** Gives each e2e run an empty database; the app creates the tables. */
export default async function setup(): Promise<void> {
  const url = new URL(TEST_DATABASE_URL);
  const database = url.pathname.slice(1);
  url.pathname = '/postgres';

  const client = new Client({ connectionString: url.href });
  try {
    await client.connect();
  } catch (cause) {
    throw new Error('PostgreSQL is not reachable. Run `pnpm db:up` first.', {
      cause,
    });
  }
  try {
    await client.query(`DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);
    await client.query(`CREATE DATABASE "${database}"`);
  } finally {
    await client.end();
  }
}
