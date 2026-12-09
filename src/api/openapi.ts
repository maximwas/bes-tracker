import { type INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  type OpenAPIObject,
  type OperationObject,
  type SchemaObject,
  SwaggerModule,
} from '@nestjs/swagger';
import { z } from 'zod';
import { exampleCursor, exampleIds } from './common/openapi-examples';
import { problemDetailsSchema } from './common/problem-details';

const apiDescription = `
REST API of BES Tracker: projects, tasks, task files and comments.

**Seed users.** \`olena.owner@bes.test\`, \`taras.manager@bes.test\`, \`ihor.engineer@bes.test\`, \`marta.engineer@bes.test\`. The test password is the \`testPassword\` constant in \`database/seed.ts\`.

**Authentication.** Call \`POST /auth/login\`, then send \`Authorization: Bearer <accessToken>\` on every other request. Without a valid token the API answers 401.

**Roles.** Each project member has one role in that project: \`owner\`, \`manager\` or \`engineer\`. A resource of a project you are not a member of answers 404, an action your role does not allow answers 403.

**Errors.** Every error is \`application/problem+json\` (RFC 9457) with the \`ProblemDetails\` schema. Branch on \`code\`: \`NOT_FOUND\`, \`UNAUTHENTICATED\` (401), \`FORBIDDEN\`, \`CONFLICT\`, \`RULE_VIOLATION\` (422) or the HTTP status name such as \`BAD_REQUEST\`. A 400 lists each invalid field in \`errors\`.

**Pagination.** Task and comment lists use keyset pagination: pass \`nextCursor\` back as \`cursor\` until it is \`null\`.

**Concurrent edits.** Task changes carry the \`version\` you read; a stale version answers 409.

**Files.** Upload in three steps: request a signed URL, \`PUT\` the file to storage, then confirm. Processing runs asynchronously in a queue.

**Status of this build.** Contracts only: validation works (400), every other request answers 501.
`;

const problemDetailsComponent: SchemaObject = {
  ...(z.toJSONSchema(problemDetailsSchema, {
    target: 'openapi-3.0',
  }) as SchemaObject),
  description: 'RFC 9457 problem details, returned by every error response.',
};

const parameterExamples: Record<string, unknown> = {
  projectId: exampleIds.project,
  taskId: exampleIds.task,
  userId: exampleIds.engineer,
  fileId: exampleIds.file,
  assigneeId: exampleIds.engineer,
  cursor: exampleCursor,
  limit: 20,
  status: 'in_progress',
  search: 'bracket',
};

function addParameterExamples(document: OpenAPIObject): void {
  for (const methods of Object.values(document.paths)) {
    for (const operation of Object.values(methods) as OperationObject[]) {
      for (const parameter of operation.parameters ?? []) {
        if ('name' in parameter && parameter.name in parameterExamples) {
          parameter.example = parameterExamples[parameter.name];
        }
      }
    }
  }
}

export function setupOpenApi(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('BES Tracker API')
    .setDescription(apiDescription)
    .setVersion('0.1.0')
    .addServer('http://127.0.0.1:3200')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build();

  const document = SwaggerModule.createDocument(app, config);

  document.components = {
    ...document.components,
    schemas: {
      ...document.components?.schemas,
      ProblemDetails: problemDetailsComponent,
    },
  };

  addParameterExamples(document);

  SwaggerModule.setup('docs', app, document);
}
