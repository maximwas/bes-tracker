import { Inject, Injectable } from '@nestjs/common';
import { type CursorPage } from '../../application/common/pagination';
import {
  type NewTask,
  type TaskChanges,
  type TaskFilter,
  TaskRepository,
  type TaskUpdateResult,
} from '../../application/tasks/task.repository';
import { type Task } from '../../domain/entities';
import { type TaskStatus } from '../../domain/task-status';
import { Database } from '../database/database';
import { translateDatabaseErrors } from '../database/database-errors';
import { decodeCursor, toCursorPage } from '../database/keyset-cursor';
import { containsPattern } from '../database/like-pattern';
import { buildSetClause } from '../database/set-clause';

type TaskRow = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  assignee_id: string | null;
  deadline: string | null;
  created_by: string;
  created_at: Date;
  updated_at: Date;
  version: number;
};

type TaskListRow = TaskRow & { cursor_created_at: string };

const columnByField: Record<keyof TaskChanges, string> = {
  title: 'title',
  description: 'description',
  deadline: 'deadline',
  status: 'status',
  assigneeId: 'assignee_id',
};

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status,
    assigneeId: row.assignee_id,
    deadline: row.deadline,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    version: row.version,
  };
}

function toTaskWithCursor(row: TaskListRow) {
  return { ...toTask(row), cursorCreatedAt: row.cursor_created_at };
}

@Injectable()
export class PgTaskRepository extends TaskRepository {
  constructor(@Inject(Database) private readonly database: Database) {
    super();
  }

  async list(filter: TaskFilter): Promise<CursorPage<Task>> {
    const cursor = filter.cursor ? decodeCursor(filter.cursor) : null;

    const rows = await this.database.query<TaskListRow>(
      `
      SELECT id, project_id, title, description, status, assignee_id, deadline,
        created_by, created_at, updated_at, version,
        to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_created_at
      FROM tasks
      WHERE project_id = $1
        AND ($2::text IS NULL OR status = $2)
        AND ($3::uuid IS NULL OR assignee_id = $3)
        AND ($4::text IS NULL OR title ILIKE $4)
        AND ($5::timestamptz IS NULL OR (created_at, id) < ($5::timestamptz, $6::uuid))
      ORDER BY created_at DESC, id DESC
      LIMIT $7
      `,
      [
        filter.projectId,
        filter.status ?? null,
        filter.assigneeId ?? null,
        filter.search === undefined ? null : containsPattern(filter.search),
        cursor?.createdAt ?? null,
        cursor?.id ?? null,
        filter.limit + 1,
      ],
    );

    return toCursorPage(rows.map(toTaskWithCursor), filter.limit);
  }

  async findById(id: string): Promise<Task | null> {
    const [row] = await this.database.query<TaskRow>(
      `
      SELECT id, project_id, title, description, status, assignee_id, deadline,
        created_by, created_at, updated_at, version
      FROM tasks
      WHERE id = $1
      `,
      [id],
    );

    return row ? toTask(row) : null;
  }

  async create(input: NewTask): Promise<Task> {
    const [row] = await translateDatabaseErrors(
      this.database.query<TaskRow>(
        `
        INSERT INTO tasks (
          project_id, title, description, assignee_id, deadline, created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, project_id, title, description, status, assignee_id,
          deadline, created_by, created_at, updated_at, version
        `,
        [
          input.projectId,
          input.title,
          input.description,
          input.assigneeId,
          input.deadline,
          input.createdBy,
        ],
      ),
    );

    return toTask(row as TaskRow);
  }

  async update(
    id: string,
    expectedVersion: number,
    changes: TaskChanges,
  ): Promise<TaskUpdateResult> {
    const { assignments, values } = buildSetClause(changes, columnByField, 3);

    const setList = [
      ...assignments,
      'version = version + 1',
      'updated_at = now()',
    ].join(', ');

    const [row] = await translateDatabaseErrors(
      this.database.query<TaskRow>(
        `
        UPDATE tasks
        SET ${setList}
        WHERE id = $1
          AND version = $2
        RETURNING id, project_id, title, description, status, assignee_id,
          deadline, created_by, created_at, updated_at, version
        `,
        [id, expectedVersion, ...values],
      ),
    );

    return row
      ? { outcome: 'updated', task: toTask(row) }
      : { outcome: 'version_conflict' };
  }

  async delete(id: string): Promise<void> {
    await this.database.query(
      `
      DELETE FROM tasks
      WHERE id = $1
      `,
      [id],
    );
  }
}
