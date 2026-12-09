import { type Actor } from '../common/actor';
import {
  type DownloadUrlResponse,
  type RequestUploadRequest,
  type RequestUploadResponse,
  type TaskFileListResponse,
  type TaskFileResponse,
} from './task-file.dto';

export abstract class TaskFileService {
  abstract requestUpload(
    actor: Actor,
    taskId: string,
    input: RequestUploadRequest,
  ): Promise<RequestUploadResponse>;
  abstract completeUpload(
    actor: Actor,
    taskId: string,
    fileId: string,
  ): Promise<TaskFileResponse>;
  abstract list(actor: Actor, taskId: string): Promise<TaskFileListResponse>;
  abstract createDownloadUrl(
    actor: Actor,
    taskId: string,
    fileId: string,
  ): Promise<DownloadUrlResponse>;
}
