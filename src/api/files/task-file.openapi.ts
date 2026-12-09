import { z } from 'zod';
import {
  downloadUrlResponseSchema,
  requestUploadRequestSchema,
  requestUploadResponseSchema,
  taskFileListResponseSchema,
  taskFileResponseSchema,
} from '../../application/files/task-file.dto';
import { exampleIds } from '../common/openapi-examples';

const taskFileExample = {
  id: exampleIds.file,
  taskId: exampleIds.task,
  uploadedBy: exampleIds.engineer,
  fileName: 'section-b-rebar.pdf',
  contentType: 'application/pdf',
  sizeBytes: 2457600,
  status: 'uploaded' as const,
  createdAt: '2026-12-09T12:00:00.000Z',
};

export const requestUploadRequest = requestUploadRequestSchema.register(
  z.globalRegistry,
  {
    id: 'RequestUploadRequest',
    examples: [
      {
        fileName: 'section-b-rebar.pdf',
        contentType: 'application/pdf',
        sizeBytes: 2457600,
      },
    ],
  },
);

export const requestUploadResponse = requestUploadResponseSchema.register(
  z.globalRegistry,
  {
    id: 'RequestUploadResponse',
    examples: [
      {
        fileId: exampleIds.file,
        uploadUrl: `https://storage.example.com/bes-files/tasks/${exampleIds.task}/${exampleIds.file}?X-Amz-Signature=abc123`,
        expiresAt: '2026-12-09T12:15:00.000Z',
        headers: { 'Content-Type': 'application/pdf' },
      },
    ],
  },
);

export const taskFileResponse = taskFileResponseSchema.register(
  z.globalRegistry,
  { id: 'TaskFile', examples: [taskFileExample] },
);

export const taskFileListResponse = taskFileListResponseSchema.register(
  z.globalRegistry,
  {
    id: 'TaskFileList',
    examples: [{ items: [{ ...taskFileExample, status: 'ready' }] }],
  },
);

export const downloadUrlResponse = downloadUrlResponseSchema.register(
  z.globalRegistry,
  {
    id: 'DownloadUrl',
    examples: [
      {
        downloadUrl: `https://storage.example.com/bes-files/tasks/${exampleIds.task}/${exampleIds.file}?X-Amz-Signature=def456`,
        expiresAt: '2026-12-09T12:05:00.000Z',
      },
    ],
  },
);
