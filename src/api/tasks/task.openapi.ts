import { z } from 'zod';
import {
  assignTaskRequestSchema,
  changeTaskStatusRequestSchema,
  createTaskRequestSchema,
  taskListQuerySchema,
  taskPageResponseSchema,
  taskResponseSchema,
  updateTaskRequestSchema,
} from '../../application/tasks/task.dto';
import { exampleCursor, exampleIds } from '../common/openapi-examples';

const taskExample = {
  id: exampleIds.task,
  projectId: exampleIds.project,
  title: 'Pour the foundation of section B',
  description: 'Concrete C30/37, check the rebar before pouring',
  status: 'in_progress' as const,
  assigneeId: exampleIds.engineer,
  deadline: '2026-12-20',
  createdBy: exampleIds.owner,
  createdAt: '2026-12-09T10:15:00.000Z',
  updatedAt: '2026-12-09T11:40:00.000Z',
  version: 3,
};

const versionDescription =
  'Optimistic lock. Send the `version` of the task you edited; the server answers 409 when someone changed the task after you read it. Re-read the task and retry.';

for (const schema of [
  updateTaskRequestSchema,
  changeTaskStatusRequestSchema,
  assignTaskRequestSchema,
]) {
  schema.shape.version.register(z.globalRegistry, {
    description: versionDescription,
  });
}

taskListQuerySchema.shape.cursor.register(z.globalRegistry, {
  description:
    'Opaque `nextCursor` from the previous page. Leave it out for the first page.',
});

taskListQuerySchema.shape.limit.register(z.globalRegistry, {
  description: 'Page size, 1 to 100.',
});

taskListQuerySchema.shape.search.register(z.globalRegistry, {
  description: 'Case-insensitive substring of the title.',
});

taskPageResponseSchema.shape.nextCursor.register(z.globalRegistry, {
  description:
    'Pass it as `cursor` to get the next page; `null` on the last page.',
});

export const taskListQuery = taskListQuerySchema;

export const taskResponse = taskResponseSchema.register(z.globalRegistry, {
  id: 'Task',
  examples: [taskExample],
});

export const taskPageResponse = taskPageResponseSchema.register(
  z.globalRegistry,
  {
    id: 'TaskPage',
    examples: [{ items: [taskExample], nextCursor: exampleCursor }],
  },
);

export const createTaskRequest = createTaskRequestSchema.register(
  z.globalRegistry,
  {
    id: 'CreateTaskRequest',
    examples: [
      {
        title: 'Pour the foundation of section B',
        description: 'Concrete C30/37, check the rebar before pouring',
        assigneeId: exampleIds.engineer,
        deadline: '2026-12-20',
      },
    ],
  },
);

export const updateTaskRequest = updateTaskRequestSchema.register(
  z.globalRegistry,
  {
    id: 'UpdateTaskRequest',
    examples: [{ title: 'Pour the foundation of section B and C', version: 3 }],
  },
);

export const changeTaskStatusRequest = changeTaskStatusRequestSchema.register(
  z.globalRegistry,
  {
    id: 'ChangeTaskStatusRequest',
    examples: [{ status: 'review', version: 3 }],
  },
);

export const assignTaskRequest = assignTaskRequestSchema.register(
  z.globalRegistry,
  {
    id: 'AssignTaskRequest',
    examples: [{ assigneeId: exampleIds.engineer, version: 3 }],
  },
);
