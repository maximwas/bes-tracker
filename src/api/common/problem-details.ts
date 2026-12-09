import { STATUS_CODES } from 'node:http';
import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
  type StandardSchemaValidationPipeOptions,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { z } from 'zod';
import { NotImplementedError } from '../../application/common/not-implemented.error';
import { DomainError, type DomainErrorCode } from '../../domain/errors';

export const problemContentType = 'application/problem+json';

const fieldErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
});

export const problemDetailsSchema = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string(),
  code: z.string(),
  errors: z.array(fieldErrorSchema).optional(),
});

export type ProblemDetails = z.infer<typeof problemDetailsSchema>;

type FieldError = z.infer<typeof fieldErrorSchema>;

type ValidationIssues = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0];

export class RequestValidationException extends BadRequestException {
  constructor(readonly errors: FieldError[]) {
    super('Request validation failed');
  }
}

export function toRequestValidationException(
  issues: ValidationIssues,
): RequestValidationException {
  return new RequestValidationException(
    issues.map((issue) => ({
      field: (issue.path ?? [])
        .map((segment) =>
          String(typeof segment === 'object' ? segment.key : segment),
        )
        .join('.'),
      message: issue.message,
    })),
  );
}

const statusByDomainCode: Record<DomainErrorCode, HttpStatus> = {
  NOT_FOUND: HttpStatus.NOT_FOUND,
  UNAUTHENTICATED: HttpStatus.UNAUTHORIZED,
  FORBIDDEN: HttpStatus.FORBIDDEN,
  CONFLICT: HttpStatus.CONFLICT,
  RULE_VIOLATION: HttpStatus.UNPROCESSABLE_ENTITY,
};

function createProblem(
  status: number,
  detail: string,
  code = HttpStatus[status] ?? 'ERROR',
): ProblemDetails {
  return {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Error',
    status,
    detail,
    code,
  };
}

export function toProblemDetails(exception: unknown): ProblemDetails {
  if (exception instanceof DomainError) {
    return createProblem(
      statusByDomainCode[exception.code],
      exception.message,
      exception.code,
    );
  }

  if (exception instanceof NotImplementedError) {
    return createProblem(HttpStatus.NOT_IMPLEMENTED, exception.message);
  }

  if (exception instanceof RequestValidationException) {
    return {
      ...createProblem(exception.getStatus(), exception.message),
      errors: exception.errors,
    };
  }

  if (exception instanceof HttpException) {
    return createProblem(exception.getStatus(), exception.message);
  }

  return createProblem(
    HttpStatus.INTERNAL_SERVER_ERROR,
    'Unexpected server error',
  );
}

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  constructor(
    @Inject(HttpAdapterHost) private readonly adapterHost: HttpAdapterHost,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const problem = toProblemDetails(exception);

    if (problem.status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception);
    }

    const { httpAdapter } = this.adapterHost;
    const response = host.switchToHttp().getResponse();

    httpAdapter.setHeader(response, 'Content-Type', problemContentType);
    httpAdapter.reply(response, problem, problem.status);
  }
}
