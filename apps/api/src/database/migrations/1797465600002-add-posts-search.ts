import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Full text search over posts, ignoring accents. Each text is indexed twice:
 * stemmed in Portuguese, so "testes" finds "teste", and as written, so the
 * start of a word finds it even where stemming would cut it differently.
 */
export class AddPostsSearch1797465600002 implements MigrationInterface {
  // TypeORM records this name; keep it stable once the migration has run.
  name = 'AddPostsSearch1797465600002';

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const [config, dictionary] of [
      ['portuguese', 'portuguese_stem'],
      ['simple', 'simple'],
    ]) {
      await queryRunner.query(
        `CREATE TEXT SEARCH CONFIGURATION "${config}_unaccent" (COPY = pg_catalog."${config}")`,
      );
      await queryRunner.query(`
        ALTER TEXT SEARCH CONFIGURATION "${config}_unaccent"
        ALTER MAPPING FOR asciiword, word, numword WITH unaccent, ${dictionary}
      `);
    }
    // An index needs an immutable function, and array_to_string() is only
    // stable; over text[] it always gives the same result.
    // Punctuation becomes a space, or "Node.js" would be indexed as a host name.
    await queryRunner.query(`
      CREATE FUNCTION "post_search_vector"(title text, description text, tags text[])
      RETURNS tsvector LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
        SELECT to_tsvector('public.portuguese_unaccent', content)
          || to_tsvector('public.simple_unaccent', content)
        FROM regexp_replace(
          concat_ws(' ', title, description, array_to_string(tags, ' ')),
          '[^[:alnum:]]+', ' ', 'g'
        ) AS content
      $$
    `);
    await queryRunner.query(`
      CREATE INDEX "posts_search_idx" ON "posts"
      USING GIN ("post_search_vector"("title", "description", "tags"))
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "posts_search_idx"`);
    await queryRunner.query(
      `DROP FUNCTION "post_search_vector"(text, text, text[])`,
    );
    await queryRunner.query(`DROP TEXT SEARCH CONFIGURATION "simple_unaccent"`);
    await queryRunner.query(
      `DROP TEXT SEARCH CONFIGURATION "portuguese_unaccent"`,
    );
  }
}
