"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddCommercialSnapshotsAndAlertFields20260514000100 = void 0;
class AddCommercialSnapshotsAndAlertFields20260514000100 {
    constructor() {
        this.name = 'AddCommercialSnapshotsAndAlertFields20260514000100';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      ALTER TABLE "customer"
      ADD COLUMN IF NOT EXISTS "last_purchase_date" TIMESTAMPTZ
    `);
        await queryRunner.query(`
      ALTER TABLE "customer"
      ADD COLUMN IF NOT EXISTS "avg_volume_last_90_days" numeric(15, 2)
    `);
        await queryRunner.query(`
      ALTER TABLE "customer"
      ADD COLUMN IF NOT EXISTS "avg_volume_prev_90_days" numeric(15, 2)
    `);
        await queryRunner.query(`
      ALTER TABLE "negotiation"
      ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now()
    `);
        await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_type WHERE typname = 'crm_snapshots_trigger_enum'
        ) THEN
          CREATE TYPE "crm_snapshots_trigger_enum" AS ENUM (
            'NEGOTIATION_STAGE_CHANGE',
            'ALERT_GENERATED',
            'MANUAL'
          );
        END IF;
      END $$;
    `);
        await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "crm_snapshots" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "trigger" "crm_snapshots_trigger_enum" NOT NULL,
        "negotiation_id" uuid,
        "company_id" uuid,
        "generated_by_id" uuid,
        "negotiation_stage" varchar,
        "negotiation_value" numeric(15, 2),
        "avg_volume_last_ninety_days" numeric(15, 2),
        "days_since_last_purchase" integer,
        "days_since_last_contact" integer,
        "open_tasks_count" integer,
        "metadata" jsonb,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_crm_snapshots_id" PRIMARY KEY ("id")
      )
    `);
        await queryRunner
            .query(`
      ALTER TABLE "crm_snapshots"
      ADD CONSTRAINT "FK_crm_snapshots_negotiation"
      FOREIGN KEY ("negotiation_id") REFERENCES "negotiation"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION
    `)
            .catch(() => undefined);
        await queryRunner
            .query(`
      ALTER TABLE "crm_snapshots"
      ADD CONSTRAINT "FK_crm_snapshots_company"
      FOREIGN KEY ("company_id") REFERENCES "customer"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION
    `)
            .catch(() => undefined);
        await queryRunner
            .query(`
      ALTER TABLE "crm_snapshots"
      ADD CONSTRAINT "FK_crm_snapshots_generated_by"
      FOREIGN KEY ("generated_by_id") REFERENCES "user"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION
    `)
            .catch(() => undefined);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_crm_snapshots_negotiation_id"
      ON "crm_snapshots" ("negotiation_id")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_crm_snapshots_company_id"
      ON "crm_snapshots" ("company_id")
    `);
        await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_crm_snapshots_created_at"
      ON "crm_snapshots" ("created_at")
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_crm_snapshots_created_at"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_crm_snapshots_company_id"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "IDX_crm_snapshots_negotiation_id"`);
        await queryRunner.query(`ALTER TABLE "crm_snapshots" DROP CONSTRAINT IF EXISTS "FK_crm_snapshots_generated_by"`);
        await queryRunner.query(`ALTER TABLE "crm_snapshots" DROP CONSTRAINT IF EXISTS "FK_crm_snapshots_company"`);
        await queryRunner.query(`ALTER TABLE "crm_snapshots" DROP CONSTRAINT IF EXISTS "FK_crm_snapshots_negotiation"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "crm_snapshots"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "crm_snapshots_trigger_enum"`);
        await queryRunner.query(`
      ALTER TABLE "negotiation"
      DROP COLUMN IF EXISTS "updated_at"
    `);
        await queryRunner.query(`
      ALTER TABLE "customer"
      DROP COLUMN IF EXISTS "avg_volume_prev_90_days"
    `);
        await queryRunner.query(`
      ALTER TABLE "customer"
      DROP COLUMN IF EXISTS "avg_volume_last_90_days"
    `);
        await queryRunner.query(`
      ALTER TABLE "customer"
      DROP COLUMN IF EXISTS "last_purchase_date"
    `);
    }
}
exports.AddCommercialSnapshotsAndAlertFields20260514000100 = AddCommercialSnapshotsAndAlertFields20260514000100;
//# sourceMappingURL=20260514000100-add-commercial-snapshots-and-alert-fields.js.map