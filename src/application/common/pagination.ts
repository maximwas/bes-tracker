import { z } from 'zod';

export const defaultPageSize = 20;

export const maxPageSize = 100;

export type CursorPage<T> = { items: T[]; nextCursor: string | null };

export type PageRequest = { cursor: string | null; limit: number };

export function cursorPageSchema<Item extends z.ZodType>(item: Item) {
  return z.object({
    items: z.array(item),
    nextCursor: z.string().nullable(),
  });
}

export const pageQuerySchema = z.object({
  cursor: z.string().min(1).optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(maxPageSize)
    .default(defaultPageSize),
});
