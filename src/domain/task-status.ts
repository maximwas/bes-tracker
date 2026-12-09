export const taskStatuses = ['todo', 'in_progress', 'review', 'done'] as const;

export type TaskStatus = (typeof taskStatuses)[number];

const allowedTransitions: Record<TaskStatus, readonly TaskStatus[]> = {
  todo: ['in_progress'],
  in_progress: ['todo', 'review'],
  review: ['in_progress', 'done'],
  done: ['in_progress'],
};

export function canTransition(from: TaskStatus, to: TaskStatus): boolean {
  return allowedTransitions[from].includes(to);
}
