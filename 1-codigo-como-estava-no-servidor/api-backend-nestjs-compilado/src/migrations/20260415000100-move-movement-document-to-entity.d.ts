import { MigrationInterface, QueryRunner } from 'typeorm';
export declare class MoveMovementDocumentToEntity20260415000100 implements MigrationInterface {
    name: string;
    up(queryRunner: QueryRunner): Promise<void>;
    down(queryRunner: QueryRunner): Promise<void>;
}
