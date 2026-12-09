import { readFileSync } from 'node:fs';
import { type MigrationBuilder } from 'node-pg-migrate';

function readSql(fileName: string): string {
  return readFileSync(new URL(`../sql/${fileName}`, import.meta.url), 'utf8');
}

export function up(pgm: MigrationBuilder): void {
  pgm.sql(readSql('001_create_schema.up.sql'));
}

export function down(pgm: MigrationBuilder): void {
  pgm.sql(readSql('001_create_schema.down.sql'));
}
