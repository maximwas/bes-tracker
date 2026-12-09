import { type Actor } from '../common/actor';
import {
  type AssignTaskRequest,
  type ChangeTaskStatusRequest,
  type CreateTaskRequest,
  type TaskListQuery,
  type TaskPageResponse,
  type TaskResponse,
  type UpdateTaskRequest,
} from './task.dto';

export abstract class TaskService {
  abstract list(
    actor: Actor,
    projectId: string,
    query: TaskListQuery,
  ): Promise<TaskPageResponse>;
  abstract get(actor: Actor, taskId: string): Promise<TaskResponse>;
  abstract create(
    actor: Actor,
    projectId: string,
    input: CreateTaskRequest,
  ): Promise<TaskResponse>;
  abstract update(
    actor: Actor,
    taskId: string,
    input: UpdateTaskRequest,
  ): Promise<TaskResponse>;
  abstract changeStatus(
    actor: Actor,
    taskId: string,
    input: ChangeTaskStatusRequest,
  ): Promise<TaskResponse>;
  abstract assign(
    actor: Actor,
    taskId: string,
    input: AssignTaskRequest,
  ): Promise<TaskResponse>;
  abstract delete(actor: Actor, taskId: string): Promise<void>;
}
