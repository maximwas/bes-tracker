import { z } from 'zod';
import {
  allowedContentTypes,
  fileStatuses,
  maxFileSizeBytes,
} from '../../domain/file-rules';

export const requestUploadRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  contentType: z.enum(allowedContentTypes),
  sizeBytes: z.number().int().min(1).max(maxFileSizeBytes),
});

export type RequestUploadRequest = z.infer<typeof requestUploadRequestSchema>;

export const requestUploadResponseSchema = z.object({
  fileId: z.uuid(),
  uploadUrl: z.url(),
  expiresAt: z.iso.datetime(),
  headers: z.record(z.string(), z.string()),
});

export type RequestUploadResponse = z.infer<typeof requestUploadResponseSchema>;

export const taskFileResponseSchema = z.object({
  id: z.uuid(),
  taskId: z.uuid(),
  uploadedBy: z.uuid(),
  fileName: z.string(),
  contentType: z.string(),
  sizeBytes: z.number().int(),
  status: z.enum(fileStatuses),
  createdAt: z.iso.datetime(),
});

export type TaskFileResponse = z.infer<typeof taskFileResponseSchema>;

export const taskFileListResponseSchema = z.object({
  items: z.array(taskFileResponseSchema),
});

export type TaskFileListResponse = z.infer<typeof taskFileListResponseSchema>;

export const downloadUrlResponseSchema = z.object({
  downloadUrl: z.url(),
  expiresAt: z.iso.datetime(),
});

export type DownloadUrlResponse = z.infer<typeof downloadUrlResponseSchema>;
