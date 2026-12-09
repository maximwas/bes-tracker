import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { type Actor } from '../../application/common/actor';
import {
  type DownloadUrlResponse,
  type RequestUploadRequest,
  type RequestUploadResponse,
  type TaskFileListResponse,
  type TaskFileResponse,
} from '../../application/files/task-file.dto';
import { TaskFileService } from '../../application/files/task-file.service';
import { ApiProblems, ApiProtected } from '../common/api-problems.decorator';
import { CurrentActor } from '../common/current-actor.decorator';
import { uuidParam } from '../common/uuid-param';
import {
  downloadUrlResponse,
  requestUploadRequest,
  requestUploadResponse,
  taskFileListResponse,
  taskFileResponse,
} from './task-file.openapi';

const taskNotFound =
  'Task does not exist, or you are not a member of its project.';

const fileNotFound =
  'Task or file does not exist, or you are not a member of the project.';

@ApiTags('files')
@ApiProtected()
@Controller('tasks/:taskId/files')
export class TaskFilesController {
  constructor(
    @Inject(TaskFileService) private readonly files: TaskFileService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Step 1 of upload: request a signed upload URL',
    description:
      'The file never passes through this API. Flow: ' +
      '1) call this endpoint; the file is created with status `pending`. ' +
      '2) `PUT` the raw bytes straight to `uploadUrl` with exactly the returned `headers`, before `expiresAt` (about 15 minutes). ' +
      '3) call `POST /tasks/{taskId}/files/{fileId}/complete`. ' +
      'Step 2 example:\n\n' +
      '```\ncurl -X PUT "<uploadUrl>" \\\n  -H "Content-Type: application/pdf" \\\n  --data-binary @file.pdf\n```\n\n' +
      'Allowed types: PDF, PNG, JPEG, DWG; at most 50 MB. A `pending` file that is never completed is not listed as ready and is cleaned up later.',
  })
  @ApiCreatedResponse({
    description: 'File registered as `pending`; upload it to `uploadUrl`.',
    standardSchema: requestUploadResponse,
  })
  @ApiProblems({
    400: 'Invalid body or taskId, a content type that is not allowed, or a file over 50 MB; `errors` names each field.',
    403: 'Your role does not allow uploading files.',
    404: taskNotFound,
  })
  requestUpload(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Body({ schema: requestUploadRequest }) input: RequestUploadRequest,
  ): Promise<RequestUploadResponse> {
    return this.files.requestUpload(actor, taskId, input);
  }

  @Post(':fileId/complete')
  @HttpCode(202)
  @ApiOperation({
    summary: 'Step 3 of upload: confirm the upload',
    description:
      'Call after the `PUT` to `uploadUrl` succeeded. The server checks that the object exists in storage with the declared size and type, sets status `uploaded` and queues processing (virus scan, preview), then answers 202 at once. ' +
      'A queue worker moves the file to `ready` or `failed` asynchronously: poll `GET /tasks/{taskId}/files` until the status is final. Status flow: `pending` → `uploaded` → `ready` | `failed`.',
  })
  @ApiAcceptedResponse({
    description:
      'Upload confirmed; processing is queued. Status is `uploaded`.',
    standardSchema: taskFileResponse,
  })
  @ApiProblems({
    400: 'A path id is not a UUID.',
    403: 'Only the user who requested the upload completes it.',
    404: fileNotFound,
    409: 'The file is not `pending`: it was already completed.',
    422: 'The object is missing in storage, or its size or type differs from the request.',
  })
  completeUpload(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Param('fileId', uuidParam('fileId')) fileId: string,
  ): Promise<TaskFileResponse> {
    return this.files.completeUpload(actor, taskId, fileId);
  }

  @Get()
  @ApiOperation({
    summary: 'List files of a task',
    description:
      'All files with their status, newest first. Not paginated. Only `ready` files can be downloaded.',
  })
  @ApiOkResponse({
    description: 'The files.',
    standardSchema: taskFileListResponse,
  })
  @ApiProblems({ 400: 'taskId is not a UUID.', 404: taskNotFound })
  list(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
  ): Promise<TaskFileListResponse> {
    return this.files.list(actor, taskId);
  }

  @Get(':fileId/download-url')
  @ApiOperation({
    summary: 'Get a short-lived download URL',
    description:
      'Returns a signed URL valid for about 5 minutes; `GET` it directly from storage. Request a new one when it expires instead of storing it.',
  })
  @ApiOkResponse({
    description: 'Signed download URL.',
    standardSchema: downloadUrlResponse,
  })
  @ApiProblems({
    400: 'A path id is not a UUID.',
    404: fileNotFound,
    409: 'The file is not `ready` yet, or its processing failed.',
  })
  createDownloadUrl(
    @CurrentActor() actor: Actor,
    @Param('taskId', uuidParam('taskId')) taskId: string,
    @Param('fileId', uuidParam('fileId')) fileId: string,
  ): Promise<DownloadUrlResponse> {
    return this.files.createDownloadUrl(actor, taskId, fileId);
  }
}
