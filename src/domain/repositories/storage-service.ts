export interface StorageUploadInput {
  key: string;
  body: Buffer;
  contentType: string;
}

export interface StorageUploadResult {
  storageKey: string;
  publicUrl: string;
  provider: "r2" | "local";
}

export interface IStorageService {
  readonly provider: "r2" | "local";
  upload(input: StorageUploadInput): Promise<StorageUploadResult>;
  delete(storageKey: string): Promise<void>;
  getSignedUrl(storageKey: string, expiresInSeconds?: number): Promise<string>;
  read?(storageKey: string): Promise<Buffer | null>;
}
