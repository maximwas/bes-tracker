import { readFileSync } from 'node:fs';
import { type MigrationBuilder } from 'node-pg-migrate';

function readSql(fileName: string): string {
  return readFileSync(new URL(`../sql/${fileName}`, import.meta.url), 'utf8');
}

export function up(pgm: MigrationBuilder): void {
  pgm.noTransaction();

  pgm.sql(readSql('002_tasks_title_trigram_index.up.sql'));
}

export function down(pgm: MigrationBuilder): void {
  pgm.noTransaction();

  pgm.sql(readSql('002_tasks_title_trigram_index.down.sql'));
}
