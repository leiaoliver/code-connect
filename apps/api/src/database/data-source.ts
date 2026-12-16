import { DataSource } from 'typeorm';
import { databaseOptions } from './database-options.js';

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('DATABASE_URL is not set');
}

/** For the TypeORM CLI only; the app connects through `AppModule`. */
export default new DataSource(databaseOptions(url));
