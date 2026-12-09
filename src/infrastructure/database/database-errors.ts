import { DatabaseError } from 'pg';
import {
  ConflictError,
  type DomainError,
  NotFoundError,
  RuleViolationError,
} from '../../domain/errors';

const errorsByConstraint: Record<string, (cause: Error) => DomainError> = {
  users_email_lower_key: (cause) =>
    new ConflictError('Email is already registered', { cause }),
  project_members_pkey: (cause) =>
    new ConflictError('User is already a project member', { cause }),
  task_files_storage_key_key: (cause) =>
    new ConflictError('Storage key is already in use', { cause }),
  tasks_project_id_assignee_id_fkey: (cause) =>
    new RuleViolationError('Assignee must be a project member', { cause }),
  tasks_project_id_fkey: (cause) =>
    new NotFoundError('Project not found', { cause }),
  project_members_project_id_fkey: (cause) =>
    new NotFoundError('Project not found', { cause }),
  project_members_user_id_fkey: (cause) =>
    new NotFoundError('User not found', { cause }),
  comments_task_id_fkey: (cause) =>
    new NotFoundError('Task not found', { cause }),
  task_files_task_id_fkey: (cause) =>
    new NotFoundError('Task not found', { cause }),
};

export function toDomainError(error: unknown): unknown {
  if (!(error instanceof DatabaseError)) {
    return error;
  }

  const createError = error.constraint
    ? errorsByConstraint[error.constraint]
    : undefined;

  if (createError) {
    return createError(error);
  }

  if (error.code === '23503') {
    return new NotFoundError('Referenced record not found', { cause: error });
  }

  if (error.code === '23514') {
    return new RuleViolationError('Value violates a data rule', {
      cause: error,
    });
  }

  return error;
}

export async function translateDatabaseErrors<T>(
  query: Promise<T>,
): Promise<T> {
  try {
    return await query;
  } catch (error) {
    throw toDomainError(error);
  }
}
