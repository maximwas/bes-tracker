import { Inject, Injectable } from '@nestjs/common';
import {
  CommentRepository,
  type NewComment,
} from '../../application/comments/comment.repository';
import {
  type CursorPage,
  type PageRequest,
} from '../../application/common/pagination';
import { type Comment } from '../../domain/entities';
import { Database } from '../database/database';
import { translateDatabaseErrors } from '../database/database-errors';
import { decodeCursor, toCursorPage } from '../database/keyset-cursor';

type CommentRow = {
  id: string;
  task_id: string;
  author_id: string;
  body: string;
  created_at: Date;
};

type CommentListRow = CommentRow & { cursor_created_at: string };

function toComment(row: CommentRow): Comment {
  return {
    id: row.id,
    taskId: row.task_id,
    authorId: row.author_id,
    body: row.body,
    createdAt: row.created_at,
  };
}

function toCommentWithCursor(row: CommentListRow) {
  return { ...toComment(row), cursorCreatedAt: row.cursor_created_at };
}

@Injectable()
export class PgCommentRepository extends CommentRepository {
  constructor(@Inject(Database) private readonly database: Database) {
    super();
  }

  async listByTask(
    taskId: string,
    page: PageRequest,
  ): Promise<CursorPage<Comment>> {
    const cursor = page.cursor ? decodeCursor(page.cursor) : null;

    const rows = await this.database.query<CommentListRow>(
      `
      SELECT id, task_id, author_id, body, created_at,
        to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_created_at
      FROM comments
      WHERE task_id = $1
        AND ($2::timestamptz IS NULL OR (created_at, id) < ($2::timestamptz, $3::uuid))
      ORDER BY created_at DESC, id DESC
      LIMIT $4
      `,
      [taskId, cursor?.createdAt ?? null, cursor?.id ?? null, page.limit + 1],
    );

    return toCursorPage(rows.map(toCommentWithCursor), page.limit);
  }

  async create(input: NewComment): Promise<Comment> {
    const [row] = await translateDatabaseErrors(
      this.database.query<CommentRow>(
        `
        INSERT INTO comments (task_id, author_id, body)
        VALUES ($1, $2, $3)
        RETURNING id, task_id, author_id, body, created_at
        `,
        [input.taskId, input.authorId, input.body],
      ),
    );

    return toComment(row as CommentRow);
  }
}
