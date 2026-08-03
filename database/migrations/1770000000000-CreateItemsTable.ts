import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateItemsTable1770000000000 implements MigrationInterface {
  name = 'CreateItemsTable1770000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "items" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ,
        "created_by" uuid,
        "updated_by" uuid,
        "name" character varying(255) NOT NULL,
        "description" text,
        CONSTRAINT "PK_items_id" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "items"`);
  }
}
