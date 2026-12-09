import { type FileStatus } from './file-rules';
import { type ProjectRole } from './project-role';
import { type TaskStatus } from './task-status';

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
};

export type UserCredentials = User & { passwordHash: string };

export type Project = {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
};

export type ProjectMember = {
  projectId: string;
  userId: string;
  role: ProjectRole;
};

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  assigneeId: string | null;
  deadline: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
};

export type TaskFile = {
  id: string;
  taskId: string;
  uploadedBy: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  status: FileStatus;
  storageKey: string;
  createdAt: Date;
};

export type Comment = {
  id: string;
  taskId: string;
  authorId: string;
  body: string;
  createdAt: Date;
};
