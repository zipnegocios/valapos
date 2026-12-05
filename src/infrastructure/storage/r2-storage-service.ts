import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl as awsGetSignedUrl } from "@aws-sdk/s3-request-presigner";
import type {
  IStorageService,
  StorageUploadInput,
  StorageUploadResult,
} from "@/domain/repositories/storage-service";

export interface R2StorageConfig {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

export class R2StorageService implements IStorageService {
  public readonly provider = "r2" as const;
  private readonly client: S3Client;

  constructor(private readonly config: R2StorageConfig) {
    this.client = new S3Client({
      region: "auto",
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  async upload(input: StorageUploadInput): Promise<StorageUploadResult> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.config.bucketName,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    const normalizedKey = input.key.replace(/^\/+/, "");
    return {
      storageKey: normalizedKey,
      publicUrl: `${this.config.publicBaseUrl}/${normalizedKey}`,
      provider: "r2",
    };
  }

  async delete(storageKey: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.config.bucketName,
        Key: storageKey,
      }),
    );
  }

  async getSignedUrl(storageKey: string, expiresInSeconds = 900): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.config.bucketName,
      Key: storageKey,
    });
    return awsGetSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }
}
