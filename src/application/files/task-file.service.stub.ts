import { type Actor } from '../common/actor';
import { NotImplementedError } from '../common/not-implemented.error';
import {
  type DownloadUrlResponse,
  type RequestUploadRequest,
  type RequestUploadResponse,
  type TaskFileListResponse,
  type TaskFileResponse,
} from './task-file.dto';
import { TaskFileService } from './task-file.service';

export class StubTaskFileService extends TaskFileService {
  async requestUpload(
    _actor: Actor,
    _taskId: string,
    _input: RequestUploadRequest,
  ): Promise<RequestUploadResponse> {
    throw new NotImplementedError(
      'TaskFileService.requestUpload is not implemented yet',
    );
  }

  async completeUpload(
    _actor: Actor,
    _taskId: string,
    _fileId: string,
  ): Promise<TaskFileResponse> {
    throw new NotImplementedError(
      'TaskFileService.completeUpload is not implemented yet',
    );
  }

  async list(_actor: Actor, _taskId: string): Promise<TaskFileListResponse> {
    throw new NotImplementedError(
      'TaskFileService.list is not implemented yet',
    );
  }

  async createDownloadUrl(
    _actor: Actor,
    _taskId: string,
    _fileId: string,
  ): Promise<DownloadUrlResponse> {
    throw new NotImplementedError(
      'TaskFileService.createDownloadUrl is not implemented yet',
    );
  }
}
