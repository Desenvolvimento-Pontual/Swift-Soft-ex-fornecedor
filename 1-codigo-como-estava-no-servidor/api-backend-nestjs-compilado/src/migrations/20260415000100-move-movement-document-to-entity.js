"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MoveMovementDocumentToEntity20260415000100 = void 0;
class MoveMovementDocumentToEntity20260415000100 {
    constructor() {
        this.name = 'MoveMovementDocumentToEntity20260415000100';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      ALTER COLUMN "quantity_liters_20c" DROP NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "system_liters_20c" DROP NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "physical_liters_20c" DROP NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "reserved_liters_20c" DROP NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "available_liters_20c" DROP NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "variance_liters_20c" DROP NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ADD COLUMN IF NOT EXISTS "system_quantity" numeric NOT NULL DEFAULT 0
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ADD COLUMN IF NOT EXISTS "physical_quantity" numeric NOT NULL DEFAULT 0
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ADD COLUMN IF NOT EXISTS "reserved_quantity" numeric NOT NULL DEFAULT 0
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ADD COLUMN IF NOT EXISTS "available_quantity" numeric NOT NULL DEFAULT 0
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ADD COLUMN IF NOT EXISTS "variance_quantity" numeric NOT NULL DEFAULT 0
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ADD COLUMN IF NOT EXISTS "measurement_unit" text
    `);
        await queryRunner.query(`
      UPDATE "stock_balance"
      SET
        "system_quantity" = COALESCE("system_quantity", "system_liters_20c"),
        "physical_quantity" = COALESCE("physical_quantity", "physical_liters_20c"),
        "reserved_quantity" = COALESCE("reserved_quantity", "reserved_liters_20c"),
        "available_quantity" = COALESCE("available_quantity", "available_liters_20c"),
        "variance_quantity" = COALESCE("variance_quantity", "variance_liters_20c"),
        "measurement_unit" = COALESCE("measurement_unit", 'LITRO')
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      ADD COLUMN IF NOT EXISTS "quantity_value" numeric
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      ADD COLUMN IF NOT EXISTS "measurement_unit" text
    `);
        await queryRunner.query(`
      UPDATE "stock_movement"
      SET
        "quantity_value" = COALESCE("quantity_value", "quantity_liters_20c"),
        "measurement_unit" = COALESCE("measurement_unit", 'LITRO')
      WHERE "quantity_liters_20c" IS NOT NULL
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "storage_movement_document" (
        "id" uuid NOT NULL,
        "company_id" uuid NOT NULL,
        "movement_id" uuid NOT NULL,
        "document_type" text,
        "document_reference_id" uuid,
        "document_url" text,
        "document_number" text,
        "issue_date" date,
        "description" text,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMPTZ,
        CONSTRAINT "PK_storage_movement_document_id" PRIMARY KEY ("id")
      )
    `);
        await queryRunner
            .query(`
      ALTER TABLE "storage_movement_document"
      ADD CONSTRAINT "FK_storage_movement_document_company"
      FOREIGN KEY ("company_id") REFERENCES "company"("id")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `)
            .catch(() => undefined);
        await queryRunner
            .query(`
      ALTER TABLE "storage_movement_document"
      ADD CONSTRAINT "FK_storage_movement_document_movement"
      FOREIGN KEY ("movement_id") REFERENCES "stock_movement"("id")
      ON DELETE CASCADE ON UPDATE NO ACTION
    `)
            .catch(() => undefined);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_storage_movement_document_movement_id"
      ON "storage_movement_document" ("movement_id")
    `);
        await queryRunner.query(`
      INSERT INTO "storage_movement_document" (
        "id",
        "company_id",
        "movement_id",
        "document_type",
        "document_reference_id",
        "document_url",
        "document_number",
        "issue_date",
        "description",
        "created_at",
        "updated_at",
        "deleted_at"
      )
      SELECT
        sm."id",
        sm."company_id",
        sm."id",
        sm."source_document_type",
        sm."source_document_id",
        NULL,
        NULL,
        NULL,
        NULL,
        now(),
        now(),
        NULL
      FROM "stock_movement" sm
      WHERE
        (sm."source_document_type" IS NOT NULL OR sm."source_document_id" IS NOT NULL)
        AND NOT EXISTS (
          SELECT 1
          FROM "storage_movement_document" d
          WHERE d."movement_id" = sm."id" AND d."deleted_at" IS NULL
        )
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      DROP COLUMN IF EXISTS "source_document_type"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      DROP COLUMN IF EXISTS "source_document_id"
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      ADD COLUMN IF NOT EXISTS "source_document_type" text
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      ADD COLUMN IF NOT EXISTS "source_document_id" uuid
    `);
        await queryRunner
            .query(`
      ALTER TABLE "storage_movement_document"
      ADD COLUMN IF NOT EXISTS "document_url" text
    `)
            .catch(() => undefined);
        await queryRunner
            .query(`
      ALTER TABLE "storage_movement_document"
      ADD COLUMN IF NOT EXISTS "document_number" text
    `)
            .catch(() => undefined);
        await queryRunner
            .query(`
      ALTER TABLE "storage_movement_document"
      ADD COLUMN IF NOT EXISTS "issue_date" date
    `)
            .catch(() => undefined);
        await queryRunner
            .query(`
      ALTER TABLE "storage_movement_document"
      ADD COLUMN IF NOT EXISTS "description" text
    `)
            .catch(() => undefined);
        await queryRunner.query(`
      UPDATE "stock_movement" sm
      SET
        "source_document_type" = d."document_type",
        "source_document_id" = d."document_reference_id"
      FROM (
        SELECT DISTINCT ON ("movement_id")
          "movement_id",
          "document_type",
          "document_reference_id",
          "created_at"
        FROM "storage_movement_document"
        WHERE "deleted_at" IS NULL
        ORDER BY "movement_id", "created_at" DESC
      ) d
      WHERE d."movement_id" = sm."id"
    `);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_storage_movement_document_movement_id"`);
        await queryRunner.query(`ALTER TABLE "storage_movement_document" DROP CONSTRAINT IF EXISTS "FK_storage_movement_document_movement"`);
        await queryRunner.query(`ALTER TABLE "storage_movement_document" DROP CONSTRAINT IF EXISTS "FK_storage_movement_document_company"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "storage_movement_document"`);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "variance_liters_20c" SET NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "available_liters_20c" SET NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "reserved_liters_20c" SET NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "physical_liters_20c" SET NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      ALTER COLUMN "system_liters_20c" SET NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      ALTER COLUMN "quantity_liters_20c" SET NOT NULL
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      DROP COLUMN IF EXISTS "measurement_unit"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      DROP COLUMN IF EXISTS "variance_quantity"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      DROP COLUMN IF EXISTS "available_quantity"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      DROP COLUMN IF EXISTS "reserved_quantity"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      DROP COLUMN IF EXISTS "physical_quantity"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_balance"
      DROP COLUMN IF EXISTS "system_quantity"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      DROP COLUMN IF EXISTS "measurement_unit"
    `);
        await queryRunner.query(`
      ALTER TABLE "stock_movement"
      DROP COLUMN IF EXISTS "quantity_value"
    `);
    }
}
exports.MoveMovementDocumentToEntity20260415000100 = MoveMovementDocumentToEntity20260415000100;
//# sourceMappingURL=20260415000100-move-movement-document-to-entity.js.map