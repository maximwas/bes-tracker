import { z } from 'zod';

const uuidSchema = z.uuid();

export function uuidParam(name: string) {
  return {
    schema: z.unknown().transform((value, context) => {
      const result = uuidSchema.safeParse(value);

      if (result.success) {
        return result.data;
      }

      context.issues.push({
        code: 'custom',
        message: result.error.issues[0]?.message ?? 'Invalid UUID',
        input: value,
        path: [name],
      });

      return z.NEVER;
    }),
  };
}
