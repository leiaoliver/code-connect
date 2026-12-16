import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePosts1797465600001 implements MigrationInterface {
  // TypeORM records this name; keep it stable once the migration has run.
  name = 'CreatePosts1797465600001';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "posts" (
        "id" uuid NOT NULL,
        "author_id" uuid NOT NULL,
        "title" character varying(120) NOT NULL,
        "description" text NOT NULL,
        "tags" text array NOT NULL,
        "thumbnail_file" text,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "posts_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "posts_author_id_fkey" FOREIGN KEY ("author_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "posts_created_at_idx" ON "posts" ("created_at", "id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "posts_author_id_idx" ON "posts" ("author_id")`,
    );
    await queryRunner.query(`
      CREATE TABLE "post_likes" (
        "post_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "post_likes_pkey" PRIMARY KEY ("post_id", "user_id"),
        CONSTRAINT "post_likes_post_id_fkey" FOREIGN KEY ("post_id")
          REFERENCES "posts" ("id") ON DELETE CASCADE,
        CONSTRAINT "post_likes_user_id_fkey" FOREIGN KEY ("user_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "post_likes_user_id_idx" ON "post_likes" ("user_id")`,
    );
    await queryRunner.query(`
      CREATE TABLE "comments" (
        "id" uuid NOT NULL,
        "post_id" uuid NOT NULL,
        "author_id" uuid NOT NULL,
        "body" text NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "comments_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "comments_post_id_fkey" FOREIGN KEY ("post_id")
          REFERENCES "posts" ("id") ON DELETE CASCADE,
        CONSTRAINT "comments_author_id_fkey" FOREIGN KEY ("author_id")
          REFERENCES "users" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "comments_post_id_idx" ON "comments" ("post_id", "created_at")`,
    );
    await queryRunner.query(
      `CREATE INDEX "comments_author_id_idx" ON "comments" ("author_id")`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(`DROP TABLE "post_likes"`);
    await queryRunner.query(`DROP TABLE "posts"`);
  }
}
