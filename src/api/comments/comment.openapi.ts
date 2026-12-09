import { z } from 'zod';
import {
  addCommentRequestSchema,
  commentListQuerySchema,
  commentPageResponseSchema,
  commentResponseSchema,
} from '../../application/comments/comment.dto';
import { exampleCursor, exampleIds } from '../common/openapi-examples';

const commentExample = {
  id: exampleIds.comment,
  taskId: exampleIds.task,
  authorId: exampleIds.engineer,
  body: 'Rebar checked, ready to pour tomorrow morning.',
  createdAt: '2026-12-09T14:30:00.000Z',
};

commentPageResponseSchema.shape.nextCursor.register(z.globalRegistry, {
  description:
    'Pass it as `cursor` to get the next page; `null` on the last page.',
});

export const commentListQuery = commentListQuerySchema;

export const addCommentRequest = addCommentRequestSchema.register(
  z.globalRegistry,
  {
    id: 'AddCommentRequest',
    examples: [{ body: 'Rebar checked, ready to pour tomorrow morning.' }],
  },
);

export const commentResponse = commentResponseSchema.register(
  z.globalRegistry,
  { id: 'Comment', examples: [commentExample] },
);

export const commentPageResponse = commentPageResponseSchema.register(
  z.globalRegistry,
  {
    id: 'CommentPage',
    examples: [{ items: [commentExample], nextCursor: exampleCursor }],
  },
);
