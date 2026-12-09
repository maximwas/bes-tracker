import { type Task } from './entities';

export const projectRoles = ['owner', 'manager', 'engineer'] as const;

export type ProjectRole = (typeof projectRoles)[number];

export type Action =
  | 'project.read'
  | 'project.update'
  | 'member.manage'
  | 'task.create'
  | 'task.edit'
  | 'task.assign'
  | 'task.delete'
  | 'task.changeAnyStatus'
  | 'file.upload'
  | 'file.read'
  | 'comment.create';

const engineerActions: readonly Action[] = [
  'project.read',
  'task.create',
  'file.upload',
  'file.read',
  'comment.create',
];

const managerActions: readonly Action[] = [
  ...engineerActions,
  'task.edit',
  'task.assign',
  'task.delete',
  'task.changeAnyStatus',
];

const actionsByRole: Record<ProjectRole, readonly Action[]> = {
  owner: [...managerActions, 'project.update', 'member.manage'],
  manager: managerActions,
  engineer: engineerActions,
};

export function can(role: ProjectRole, action: Action): boolean {
  return actionsByRole[role].includes(action);
}

export function canChangeTaskStatus(
  role: ProjectRole,
  actorId: string,
  task: Pick<Task, 'assigneeId'>,
): boolean {
  return can(role, 'task.changeAnyStatus') || task.assigneeId === actorId;
}
