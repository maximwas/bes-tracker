import { STATUS_CODES } from 'node:http';
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { problemContentType } from './problem-details';

const problemSamples: Record<number, { code: string; detail: string }> = {
  400: { code: 'BAD_REQUEST', detail: 'Request validation failed' },
  401: {
    code: 'UNAUTHENTICATED',
    detail: 'Missing, invalid or expired bearer token',
  },
  403: {
    code: 'FORBIDDEN',
    detail: 'Your role in this project does not allow this action',
  },
  404: { code: 'NOT_FOUND', detail: 'Task not found' },
  409: {
    code: 'CONFLICT',
    detail: 'The task was changed by someone else: its version is stale',
  },
  422: {
    code: 'RULE_VIOLATION',
    detail: 'The assignee must be a project member',
  },
  501: {
    code: 'NOT_IMPLEMENTED',
    detail: 'TaskService.create is not implemented yet',
  },
  503: { code: 'SERVICE_UNAVAILABLE', detail: 'The database does not answer' },
};

function problemExample(status: number) {
  const sample = problemSamples[status] ?? {
    code: 'ERROR',
    detail: STATUS_CODES[status] ?? 'Error',
  };

  return {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Error',
    status,
    detail: sample.detail,
    code: sample.code,
    ...(status === 400 && {
      errors: [
        {
          field: 'title',
          message: 'Too small: expected string to have >=1 characters',
        },
      ],
    }),
  };
}

export function ApiProblems(descriptions: Record<number, string>) {
  return applyDecorators(
    ...Object.entries(descriptions).map(([status, description]) =>
      ApiResponse({
        status: Number(status),
        description,
        content: {
          [problemContentType]: {
            schema: { $ref: '#/components/schemas/ProblemDetails' },
            example: problemExample(Number(status)),
          },
        },
      }),
    ),
  );
}

export function ApiProtected() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiProblems({
      401: 'Missing, invalid or expired bearer token.',
      501: 'Not implemented yet: the service behind this endpoint is a contract only.',
    }),
  );
}
