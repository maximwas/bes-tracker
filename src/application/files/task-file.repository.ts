import { type TaskFile } from '../../domain/entities';

export type NewTaskFile = Omit<TaskFile, 'id' | 'createdAt'>;

export type TaskFileChanges = Partial<Pick<TaskFile, 'status' | 'sizeBytes'>>;

export abstract class TaskFileRepository {
  abstract findById(id: string): Promise<TaskFile | null>;
  abstract listByTask(taskId: string): Promise<TaskFile[]>;
  abstract create(input: NewTaskFile): Promise<TaskFile>;
  abstract update(id: string, changes: TaskFileChanges): Promise<TaskFile>;
}
