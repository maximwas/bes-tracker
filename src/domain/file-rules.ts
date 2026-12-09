export const fileStatuses = ['pending', 'uploaded', 'ready', 'failed'] as const;

export type FileStatus = (typeof fileStatuses)[number];

export const allowedContentTypes = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/vnd.dwg',
] as const;

export type AllowedContentType = (typeof allowedContentTypes)[number];

export const maxFileSizeBytes = 50 * 1024 * 1024;
