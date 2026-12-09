export type UploadUrlRequest = {
  storageKey: string;
  contentType: string;
  sizeBytes: number;
};

export type SignedUpload = {
  url: string;
  headers: Record<string, string>;
  expiresAt: Date;
};

export type DownloadUrlRequest = { storageKey: string; fileName: string };

export type SignedDownload = { url: string; expiresAt: Date };

export type ObjectMetadata = { sizeBytes: number; contentType: string };

export abstract class FileStorage {
  abstract createUploadUrl(request: UploadUrlRequest): Promise<SignedUpload>;
  abstract createDownloadUrl(
    request: DownloadUrlRequest,
  ): Promise<SignedDownload>;
  abstract readObjectMetadata(
    storageKey: string,
  ): Promise<ObjectMetadata | null>;
}
