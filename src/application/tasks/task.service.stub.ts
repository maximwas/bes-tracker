import { type Actor } from '../common/actor';
import { NotImplementedError } from '../common/not-implemented.error';
import {
  type AssignTaskRequest,
  type ChangeTaskStatusRequest,
  type CreateTaskRequest,
  type TaskListQuery,
  type TaskPageResponse,
  type TaskResponse,
  type UpdateTaskRequest,
} from './task.dto';
import { TaskService } from './task.service';

export class StubTaskService extends TaskService {
  async list(
    _actor: Actor,
    _projectId: string,
    _query: TaskListQuery,
  ): Promise<TaskPageResponse> {
    throw new NotImplementedError('TaskService.list is not implemented yet');
  }

  async get(_actor: Actor, _taskId: string): Promise<TaskResponse> {
    throw new NotImplementedError('TaskService.get is not implemented yet');
  }

  async create(
    _actor: Actor,
    _projectId: string,
    _input: CreateTaskRequest,
  ): Promise<TaskResponse> {
    throw new NotImplementedError('TaskService.create is not implemented yet');
  }

  async update(
    _actor: Actor,
    _taskId: string,
    _input: UpdateTaskRequest,
  ): Promise<TaskResponse> {
    throw new NotImplementedError('TaskService.update is not implemented yet');
  }

  async changeStatus(
    _actor: Actor,
    _taskId: string,
    _input: ChangeTaskStatusRequest,
  ): Promise<TaskResponse> {
    throw new NotImplementedError(
      'TaskService.changeStatus is not implemented yet',
    );
  }

  async assign(
    _actor: Actor,
    _taskId: string,
    _input: AssignTaskRequest,
  ): Promise<TaskResponse> {
    throw new NotImplementedError('TaskService.assign is not implemented yet');
  }

  async delete(_actor: Actor, _taskId: string): Promise<void> {
    throw new NotImplementedError('TaskService.delete is not implemented yet');
  }
}
