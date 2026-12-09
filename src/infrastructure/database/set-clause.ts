export type SetClause = { assignments: string[]; values: unknown[] };

export function buildSetClause<Changes extends object>(
  changes: Changes,
  columnByField: Record<keyof Changes, string>,
  firstPlaceholder: number,
): SetClause {
  const assignments: string[] = [];
  const values: unknown[] = [];

  for (const [field, column] of Object.entries(columnByField)) {
    const value = changes[field as keyof Changes];

    if (value !== undefined) {
      values.push(value);
      assignments.push(`${column} = $${firstPlaceholder + values.length - 1}`);
    }
  }

  return { assignments, values };
}
