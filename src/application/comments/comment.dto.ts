import { z } from 'zod';
import { cursorPageSchema, pageQuerySchema } from '../common/pagination';

export const commentListQuerySchema = pageQuerySchema;

export type CommentListQuery = z.infer<typeof commentListQuerySchema>;

export const addCommentRequestSchema = z.object({
  body: z.string().trim().min(1).max(5000),
});

export type AddCommentRequest = z.infer<typeof addCommentRequestSchema>;

export const commentResponseSchema = z.object({
  id: z.uuid(),
  taskId: z.uuid(),
  authorId: z.uuid(),
  body: z.string(),
  createdAt: z.iso.datetime(),
});

export type CommentResponse = z.infer<typeof commentResponseSchema>;

export const commentPageResponseSchema = cursorPageSchema(
  commentResponseSchema,
);

export type CommentPageResponse = z.infer<typeof commentPageResponseSchema>;
