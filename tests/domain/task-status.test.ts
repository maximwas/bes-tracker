import { describe, expect, it } from 'vitest';
import {
  canTransition,
  type TaskStatus,
  taskStatuses,
} from '../../src/domain/task-status';

const allowed: [TaskStatus, TaskStatus][] = [
  ['todo', 'in_progress'],
  ['in_progress', 'todo'],
  ['in_progress', 'review'],
  ['review', 'in_progress'],
  ['review', 'done'],
  ['done', 'in_progress'],
];

describe('canTransition', () => {
  it('allows exactly the listed transitions', () => {
    for (const from of taskStatuses) {
      for (const to of taskStatuses) {
        const expected = allowed.some(
          ([allowedFrom, allowedTo]) =>
            allowedFrom === from && allowedTo === to,
        );

        expect(canTransition(from, to)).toBe(expected);
      }
    }
  });
});
