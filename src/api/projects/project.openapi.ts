import { z } from 'zod';
import {
  addMemberRequestSchema,
  changeMemberRoleRequestSchema,
  createProjectRequestSchema,
  projectListResponseSchema,
  projectMemberListResponseSchema,
  projectMemberResponseSchema,
  projectResponseSchema,
  updateProjectRequestSchema,
} from '../../application/projects/project.dto';
import { exampleIds } from '../common/openapi-examples';

const projectExample = {
  id: exampleIds.project,
  name: 'Warehouse extension',
  description: 'Steel frame extension of the Lviv warehouse, phase 2',
  role: 'owner' as const,
  createdAt: '2026-12-01T09:00:00.000Z',
};

const memberExample = {
  userId: exampleIds.engineer,
  name: 'Ihor Melnyk',
  email: 'ihor.engineer@bes.test',
  role: 'engineer' as const,
};

export const createProjectRequest = createProjectRequestSchema.register(
  z.globalRegistry,
  {
    id: 'CreateProjectRequest',
    examples: [
      {
        name: 'Warehouse extension',
        description: 'Steel frame extension of the Lviv warehouse, phase 2',
      },
    ],
  },
);

export const updateProjectRequest = updateProjectRequestSchema.register(
  z.globalRegistry,
  {
    id: 'UpdateProjectRequest',
    examples: [{ name: 'Warehouse extension, phase 2' }],
  },
);

export const projectResponse = projectResponseSchema.register(
  z.globalRegistry,
  { id: 'Project', examples: [projectExample] },
);

export const projectListResponse = projectListResponseSchema.register(
  z.globalRegistry,
  { id: 'ProjectList', examples: [{ items: [projectExample] }] },
);

export const projectMemberResponse = projectMemberResponseSchema.register(
  z.globalRegistry,
  { id: 'ProjectMember', examples: [memberExample] },
);

export const projectMemberListResponse =
  projectMemberListResponseSchema.register(z.globalRegistry, {
    id: 'ProjectMemberList',
    examples: [{ items: [memberExample] }],
  });

export const addMemberRequest = addMemberRequestSchema.register(
  z.globalRegistry,
  {
    id: 'AddMemberRequest',
    examples: [{ email: 'marta.engineer@bes.test', role: 'engineer' }],
  },
);

export const changeMemberRoleRequest = changeMemberRoleRequestSchema.register(
  z.globalRegistry,
  { id: 'ChangeMemberRoleRequest', examples: [{ role: 'manager' }] },
);
