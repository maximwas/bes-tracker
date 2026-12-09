import { describe, expect, it } from 'vitest';
import { can, canChangeTaskStatus } from '../../src/domain/project-role';

describe('can', () => {
  it('lets only the owner manage members and settings', () => {
    expect(can('owner', 'member.manage')).toBe(true);
    expect(can('owner', 'project.update')).toBe(true);
    expect(can('manager', 'member.manage')).toBe(false);
    expect(can('engineer', 'project.update')).toBe(false);
  });

  it('lets a manager edit, assign and delete tasks', () => {
    expect(can('manager', 'task.edit')).toBe(true);
    expect(can('manager', 'task.assign')).toBe(true);
    expect(can('manager', 'task.delete')).toBe(true);
  });

  it('lets an engineer read, create tasks, comment and upload only', () => {
    expect(can('engineer', 'project.read')).toBe(true);
    expect(can('engineer', 'task.create')).toBe(true);
    expect(can('engineer', 'comment.create')).toBe(true);
    expect(can('engineer', 'file.upload')).toBe(true);
    expect(can('engineer', 'task.edit')).toBe(false);
    expect(can('engineer', 'task.delete')).toBe(false);
  });
});

describe('canChangeTaskStatus', () => {
  it('lets an engineer change only the status of own tasks', () => {
    expect(canChangeTaskStatus('engineer', 'u1', { assigneeId: 'u1' })).toBe(
      true,
    );
    expect(canChangeTaskStatus('engineer', 'u1', { assigneeId: 'u2' })).toBe(
      false,
    );
    expect(canChangeTaskStatus('engineer', 'u1', { assigneeId: null })).toBe(
      false,
    );
  });

  it('lets a manager change any task', () => {
    expect(canChangeTaskStatus('manager', 'u1', { assigneeId: 'u2' })).toBe(
      true,
    );
  });
});
