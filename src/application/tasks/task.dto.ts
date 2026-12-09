import { z } from 'zod';
import { taskStatuses } from '../../domain/task-status';
import { cursorPageSchema, pageQuerySchema } from '../common/pagination';

const titleSchema = z.string().trim().min(1).max(200);
const descriptionSchema = z.string().trim().max(5000);
const deadlineSchema = z.iso.date();
const versionSchema = z.number().int().min(1);

export const taskListQuerySchema = pageQuerySchema.extend({
  status: z.enum(taskStatuses).optional(),
  assigneeId: z.uuid().optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type TaskListQuery = z.infer<typeof taskListQuerySchema>;

export const createTaskRequestSchema = z.object({
  title: titleSchema,
  description: descriptionSchema.nullable().default(null),
  assigneeId: z.uuid().nullable().default(null),
  deadline: deadlineSchema.nullable().default(null),
});

export type CreateTaskRequest = z.infer<typeof createTaskRequestSchema>;

export const updateTaskRequestSchema = z.object({
  title: titleSchema.optional(),
  description: descriptionSchema.nullable().optional(),
  deadline: deadlineSchema.nullable().optional(),
  version: versionSchema,
});

export type UpdateTaskRequest = z.infer<typeof updateTaskRequestSchema>;

export const changeTaskStatusRequestSchema = z.object({
  status: z.enum(taskStatuses),
  version: versionSchema,
});

export type ChangeTaskStatusRequest = z.infer<
  typeof changeTaskStatusRequestSchema
>;

export const assignTaskRequestSchema = z.object({
  assigneeId: z.uuid().nullable(),
  version: versionSchema,
});

export type AssignTaskRequest = z.infer<typeof assignTaskRequestSchema>;

export const taskResponseSchema = z.object({
  id: z.uuid(),
  projectId: z.uuid(),
  title: z.string(),
  description: z.string().nullable(),
  status: z.enum(taskStatuses),
  assigneeId: z.uuid().nullable(),
  deadline: deadlineSchema.nullable(),
  createdBy: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  version: z.number().int(),
});

export type TaskResponse = z.infer<typeof taskResponseSchema>;

export const taskPageResponseSchema = cursorPageSchema(taskResponseSchema);

export type TaskPageResponse = z.infer<typeof taskPageResponseSchema>;
