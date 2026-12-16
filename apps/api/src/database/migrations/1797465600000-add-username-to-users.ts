import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUsernameToUsers1797465600000 implements MigrationInterface {
  // TypeORM records this name; keep it stable once the migration has run.
  name = 'AddUsernameToUsers1797465600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "unaccent"`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "username" character varying(30)`,
    );
    // Existing users get one from their name ("Ana Silva" -> "ana_silva").
    // Repeated ones also get the start of the id.
    await queryRunner.query(`
      WITH slugs AS (
        SELECT "id", btrim(left(
          regexp_replace(lower(unaccent("name")), '[^a-z0-9]+', '_', 'g'), 21
        ), '_') AS slug
        FROM "users"
      ), bases AS (
        SELECT "id", CASE WHEN length(slug) < 3 THEN 'user' ELSE slug END AS base
        FROM slugs
      ), ranked AS (
        SELECT "id", base,
          row_number() OVER (PARTITION BY base ORDER BY "id") AS position
        FROM bases
      )
      UPDATE "users" SET "username" = CASE
        WHEN position = 1 THEN base
        ELSE base || '_' || left(ranked."id"::text, 8)
      END
      FROM ranked WHERE ranked."id" = "users"."id"
    `);
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "username" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "users_username_key" UNIQUE ("username")`,
    );
  }

  // Keeps the extension, which may have been there before.
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "username"`);
  }
}
