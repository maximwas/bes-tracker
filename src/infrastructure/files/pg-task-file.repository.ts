import { Inject, Injectable } from '@nestjs/common';
import {
  type NewTaskFile,
  type TaskFileChanges,
  TaskFileRepository,
} from '../../application/files/task-file.repository';
import { type TaskFile } from '../../domain/entities';
import { NotFoundError } from '../../domain/errors';
import { type FileStatus } from '../../domain/file-rules';
import { Database } from '../database/database';
import { translateDatabaseErrors } from '../database/database-errors';
import { buildSetClause } from '../database/set-clause';

type TaskFileRow = {
  id: string;
  task_id: string;
  uploaded_by: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  status: FileStatus;
  storage_key: string;
  created_at: Date;
};

const columnByField: Record<keyof TaskFileChanges, string> = {
  status: 'status',
  sizeBytes: 'size_bytes',
};

function toTaskFile(row: TaskFileRow): TaskFile {
  return {
    id: row.id,
    taskId: row.task_id,
    uploadedBy: row.uploaded_by,
    fileName: row.file_name,
    contentType: row.content_type,
    sizeBytes: row.size_bytes,
    status: row.status,
    storageKey: row.storage_key,
    createdAt: row.created_at,
  };
}

@Injectable()
export class PgTaskFileRepository extends TaskFileRepository {
  constructor(@Inject(Database) private readonly database: Database) {
    super();
  }

  async findById(id: string): Promise<TaskFile | null> {
    const [row] = await this.database.query<TaskFileRow>(
      `
      SELECT id, task_id, uploaded_by, file_name, content_type,
        size_bytes, status, storage_key, created_at
      FROM task_files
      WHERE id = $1
      `,
      [id],
    );

    return row ? toTaskFile(row) : null;
  }

  async listByTask(taskId: string): Promise<TaskFile[]> {
    const rows = await this.database.query<TaskFileRow>(
      `
      SELECT id, task_id, uploaded_by, file_name, content_type,
        size_bytes, status, storage_key, created_at
      FROM task_files
      WHERE task_id = $1
      ORDER BY created_at DESC, id DESC
      `,
      [taskId],
    );

    return rows.map(toTaskFile);
  }

  async create(input: NewTaskFile): Promise<TaskFile> {
    const [row] = await translateDatabaseErrors(
      this.database.query<TaskFileRow>(
        `
        INSERT INTO task_files (
          task_id, uploaded_by, file_name, content_type,
          size_bytes, status, storage_key
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, task_id, uploaded_by, file_name, content_type,
          size_bytes, status, storage_key, created_at
        `,
        [
          input.taskId,
          input.uploadedBy,
          input.fileName,
          input.contentType,
          input.sizeBytes,
          input.status,
          input.storageKey,
        ],
      ),
    );

    return toTaskFile(row as TaskFileRow);
  }

  async update(id: string, changes: TaskFileChanges): Promise<TaskFile> {
    const { assignments, values } = buildSetClause(changes, columnByField, 2);

    const [row] = await translateDatabaseErrors(
      this.database.query<TaskFileRow>(
        `
        UPDATE task_files
        SET ${[...assignments, 'updated_at = now()'].join(', ')}
        WHERE id = $1
        RETURNING id, task_id, uploaded_by, file_name, content_type,
          size_bytes, status, storage_key, created_at
        `,
        [id, ...values],
      ),
    );

    if (!row) {
      throw new NotFoundError('File not found');
    }

    return toTaskFile(row);
  }
}
