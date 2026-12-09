import { Pool } from 'pg';
import { afterAll, describe, expect, it } from 'vitest';
import { Database } from '../../../src/infrastructure/database/database';
import { PgUnitOfWork } from '../../../src/infrastructure/database/pg-unit-of-work';
import { PgTaskRepository } from '../../../src/infrastructure/tasks/pg-task.repository';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const database = new Database(pool);
const unitOfWork = new PgUnitOfWork(pool);
const tasks = new PgTaskRepository(database);

class Rollback extends Error {}

async function inRolledBackTransaction(work: () => Promise<void>) {
  await expect(
    unitOfWork.run(async () => {
      await work();

      throw new Rollback();
    }),
  ).rejects.toBeInstanceOf(Rollback);
}

async function seededProjectId(): Promise<string> {
  const [project] = await database.query<{ id: string }>(
    'SELECT id FROM projects WHERE name = $1',
    ['Warehouse extension'],
  );

  if (!project) {
    throw new Error('Seeded project missing');
  }

  return project.id;
}

afterAll(() => pool.end());

describe('PgTaskRepository', () => {
  it('pages through a project returning every task once in order', async () => {
    await inRolledBackTransaction(async () => {
      const projectId = await seededProjectId();

      const expected = await database.query<{ id: string }>(
        `
        SELECT id
        FROM tasks
        WHERE project_id = $1
        ORDER BY created_at DESC, id DESC
        `,
        [projectId],
      );

      const ids: string[] = [];
      let cursor: string | null = null;

      do {
        const page = await tasks.list({ projectId, cursor, limit: 7 });

        ids.push(...page.items.map((task) => task.id));
        cursor = page.nextCursor;
      } while (cursor);

      expect(ids).toEqual(expected.map((row) => row.id));
    });
  });

  it('update with a stale version returns version_conflict', async () => {
    await inRolledBackTransaction(async () => {
      const projectId = await seededProjectId();
      const page = await tasks.list({ projectId, cursor: null, limit: 1 });
      const task = page.items[0];

      if (!task) {
        throw new Error('Seeded task missing');
      }

      await tasks.update(task.id, task.version, { title: 'Renamed once' });
      const stale = await tasks.update(task.id, task.version, {
        title: 'Renamed twice',
      });

      expect(stale).toEqual({ outcome: 'version_conflict' });
    });
  });
});
