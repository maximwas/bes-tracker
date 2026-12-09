import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { type Actor } from '../../application/common/actor';
import {
  type AssignTaskRequest,
  type ChangeTaskStatusRequest,
  type CreateTaskRequest,
  type TaskListQuery,
  type TaskPageResponse,
  type TaskResponse,
  type UpdateTaskRequest,
} from '../../application/tasks/task.dto';
import { TaskService } from '../../application/tasks/task.service';
import { ApiProblems, ApiProtected } from '../common/api-problems.decorator';
import { CurrentActor } from '../common/current-actor.decorator';
import { uuidParam } from '../common/uuid-param';
import {
  assignTaskRequest,
  changeTaskStatusRequest,
  createTaskRequest,
  taskListQuery,
  taskPageResponse,
  taskResponse,
  updateTaskRequest,
} from './task.openapi';

const taskNotFound =
  'Task does not exist, or you are not a member of its project.';

const staleVersion =
  'Stale `version`: the task changed after you read it. Re-read it and retry.';

@ApiTags('tasks')
@ApiProtected()
@Controller()
export class TasksController {
  constructor(@Inject(TaskService) private readonly tasks: TaskService) {}

  @Get('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'List tasks of a project',
    description:
      'Keyset pagination, newest first (`createdAt` DESC, `id` DESC). Request the first page without `cursor`; while `nextCursor` is not null, pass it as `cursor` with the same filters to get the next page. Pages stay stable when tasks are added meanwhile. Filters combine with AND.',
  })
  @ApiOkResponse({
    description: 'One page of tasks.',
    standardSchema: taskPageResponse,
  })
  @ApiProblems({
    400: 'Invalid query, malformed cursor or projectId is not a UUID; `errors` names each field.',
    404: 'Project does not exist, or you are not a member of it.',
  })
  list(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
    @Query({ schema: taskListQuery }) query: TaskListQuery,
  ): Promise<TaskPageResponse> {
    return this.tasks.list(actor, projectId, query);
  }

  @Post('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'Create a task',
    description:
      'Any member creates tasks. A new task starts in `todo` with `version` 1. The assignee must be a member of the project.',
  })
  @ApiCreatedResponse({
    description: 'Task created.',
    standardSchema: taskResponse,
  })
  @ApiProblems({
    400: 'Invalid body or projectId; `errors` names each field.',
    403: 'Your role does not allow assigning the task to someone else.',
    404: 'Project does not exist, or you are not a member of it.',
    422: 'The assignee is not a member of this project.',
  })
  create(
    @CurrentActor() actor: Actor,
    @Param('projectId', uuidParam('projectId')) projectId: string,
    @Body({ schema: createTaskRequest }) input: CreateTaskRequest,
  ): Promise<TaskResponse> {
    return this.tasks.create(actor, projectId, input);
  }

  @Get('tasks/:taskId')
  @ApiOperation({
    summary: 'Get a task',
    description:
      'Current state of one task, including the `version` you must send back when you edit it.',
  })
  @ApiOkResponse({ description: 'The task.', standardSchema: taskResponse })
  @ApiProblems({ 400: 'taskId is not a UUID.', 404: taskNotFound })
  get(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
  ): Promise<TaskResponse> {
    return this.tasks.get(actor, taskId);
  }

  @Patch('tasks/:taskId')
  @ApiOperation({
    summary: 'Edit title, description or deadline',
    description:
      'Manager or owner. Send only the fields you change plus the `version` you read (optimistic locking). The response carries the new `version`.',
  })
  @ApiOkResponse({ description: 'Task updated.', standardSchema: taskResponse })
  @ApiProblems({
    400: 'Invalid body or taskId; `errors` names each field.',
    403: 'Only a manager or the owner edits tasks.',
    404: taskNotFound,
    409: staleVersion,
  })
  update(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Body({ schema: updateTaskRequest }) input: UpdateTaskRequest,
  ): Promise<TaskResponse> {
    return this.tasks.update(actor, taskId, input);
  }

  @Patch('tasks/:taskId/status')
  @ApiOperation({
    summary: 'Move a task to another status',
    description:
      'Allowed moves: `todo` → `in_progress`; `in_progress` → `todo` or `review`; `review` → `in_progress` or `done`; `done` → `in_progress`. A manager or the owner moves any task, an engineer only tasks assigned to him. Uses optimistic locking like the edit endpoint.',
  })
  @ApiOkResponse({
    description: 'Status changed.',
    standardSchema: taskResponse,
  })
  @ApiProblems({
    400: 'Invalid body or taskId; `errors` names each field.',
    403: 'An engineer moves only tasks assigned to him.',
    404: taskNotFound,
    409: staleVersion,
    422: 'This status transition is not allowed.',
  })
  changeStatus(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Body({ schema: changeTaskStatusRequest }) input: ChangeTaskStatusRequest,
  ): Promise<TaskResponse> {
    return this.tasks.changeStatus(actor, taskId, input);
  }

  @Patch('tasks/:taskId/assignee')
  @ApiOperation({
    summary: 'Assign or unassign a task',
    description:
      'Manager or owner. `assigneeId: null` unassigns. The assignee must be a member of the project. Uses optimistic locking like the edit endpoint.',
  })
  @ApiOkResponse({
    description: 'Assignee changed.',
    standardSchema: taskResponse,
  })
  @ApiProblems({
    400: 'Invalid body or taskId; `errors` names each field.',
    403: 'Only a manager or the owner assigns tasks.',
    404: taskNotFound,
    409: staleVersion,
    422: 'The assignee is not a member of this project.',
  })
  assign(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Body({ schema: assignTaskRequest }) input: AssignTaskRequest,
  ): Promise<TaskResponse> {
    return this.tasks.assign(actor, taskId, input);
  }

  @Delete('tasks/:taskId')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Delete a task',
    description: 'Manager or owner. Deletes its comments and files too.',
  })
  @ApiNoContentResponse({ description: 'Task deleted.' })
  @ApiProblems({
    400: 'taskId is not a UUID.',
    403: 'Only a manager or the owner deletes tasks.',
    404: taskNotFound,
  })
  delete(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
  ): Promise<void> {
    return this.tasks.delete(actor, taskId);
  }
}
