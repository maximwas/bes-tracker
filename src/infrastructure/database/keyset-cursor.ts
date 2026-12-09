import { type CursorPage } from '../../application/common/pagination';
import { RuleViolationError } from '../../domain/errors';

export type KeysetCursor = { createdAt: string; id: string };

const createdAtPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/;

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function encodeCursor(cursor: KeysetCursor): string {
  return Buffer.from(JSON.stringify([cursor.createdAt, cursor.id])).toString(
    'base64url',
  );
}

export function decodeCursor(encoded: string): KeysetCursor {
  let parsed: unknown;

  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    parsed = null;
  }

  if (!Array.isArray(parsed) || parsed.length !== 2) {
    throw new RuleViolationError('Invalid cursor');
  }

  const [createdAt, id] = parsed;

  if (
    typeof createdAt !== 'string' ||
    typeof id !== 'string' ||
    !createdAtPattern.test(createdAt) ||
    Number.isNaN(Date.parse(createdAt)) ||
    !uuidPattern.test(id)
  ) {
    throw new RuleViolationError('Invalid cursor');
  }

  return { createdAt, id };
}

export function toCursorPage<
  Row extends { id: string; cursorCreatedAt: string },
>(rows: Row[], limit: number): CursorPage<Omit<Row, 'cursorCreatedAt'>> {
  const pageRows = rows.slice(0, limit);
  const lastRow = pageRows.at(-1);
  const hasMore = rows.length > limit;

  return {
    items: pageRows.map(({ cursorCreatedAt, ...item }) => item),
    nextCursor:
      hasMore && lastRow
        ? encodeCursor({ createdAt: lastRow.cursorCreatedAt, id: lastRow.id })
        : null,
  };
}
