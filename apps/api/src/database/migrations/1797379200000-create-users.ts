import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1797379200000 implements MigrationInterface {
  // TypeORM records this name; keep it stable once the migration has run.
  name = 'CreateUsers1797379200000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL,
        "name" character varying(100) NOT NULL,
        "email" text NOT NULL,
        "password_hash" text NOT NULL,
        CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "users_email_key" UNIQUE ("email")
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
