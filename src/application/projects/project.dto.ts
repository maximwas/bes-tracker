import { z } from 'zod';
import { projectRoles } from '../../domain/project-role';

const nameSchema = z.string().trim().min(1).max(120);
const descriptionSchema = z.string().trim().max(2000);

export const createProjectRequestSchema = z.object({
  name: nameSchema,
  description: descriptionSchema.nullable().default(null),
});

export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;

export const updateProjectRequestSchema = z.object({
  name: nameSchema.optional(),
  description: descriptionSchema.nullable().optional(),
});

export type UpdateProjectRequest = z.infer<typeof updateProjectRequestSchema>;

export const projectResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  role: z.enum(projectRoles),
  createdAt: z.iso.datetime(),
});

export type ProjectResponse = z.infer<typeof projectResponseSchema>;

export const projectListResponseSchema = z.object({
  items: z.array(projectResponseSchema),
});

export type ProjectListResponse = z.infer<typeof projectListResponseSchema>;

export const projectMemberResponseSchema = z.object({
  userId: z.uuid(),
  name: z.string(),
  email: z.email(),
  role: z.enum(projectRoles),
});

export type ProjectMemberResponse = z.infer<typeof projectMemberResponseSchema>;

export const projectMemberListResponseSchema = z.object({
  items: z.array(projectMemberResponseSchema),
});

export type ProjectMemberListResponse = z.infer<
  typeof projectMemberListResponseSchema
>;

export const addMemberRequestSchema = z.object({
  email: z.email(),
  role: z.enum(projectRoles),
});

export type AddMemberRequest = z.infer<typeof addMemberRequestSchema>;

export const changeMemberRoleRequestSchema = z.object({
  role: z.enum(projectRoles),
});

export type ChangeMemberRoleRequest = z.infer<
  typeof changeMemberRoleRequestSchema
>;
