import { type Task } from '../../domain/entities';
import { type TaskStatus } from '../../domain/task-status';
import { type CursorPage, type PageRequest } from '../common/pagination';

export type TaskFilter = PageRequest & {
  projectId: string;
  status?: TaskStatus;
  assigneeId?: string;
  search?: string;
};

export type NewTask = Pick<
  Task,
  | 'projectId'
  | 'title'
  | 'description'
  | 'assigneeId'
  | 'deadline'
  | 'createdBy'
>;

export type TaskChanges = Partial<
  Pick<Task, 'title' | 'description' | 'deadline' | 'status' | 'assigneeId'>
>;

export type TaskUpdateResult =
  | { outcome: 'updated'; task: Task }
  | { outcome: 'version_conflict' };

export abstract class TaskRepository {
  abstract list(filter: TaskFilter): Promise<CursorPage<Task>>;
  abstract findById(id: string): Promise<Task | null>;
  abstract create(input: NewTask): Promise<Task>;
  abstract update(
    id: string,
    expectedVersion: number,
    changes: TaskChanges,
  ): Promise<TaskUpdateResult>;
  abstract delete(id: string): Promise<void>;
}
