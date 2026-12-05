import fs from "node:fs/promises";
import path from "node:path";
import type {
  IStorageService,
  StorageUploadInput,
  StorageUploadResult,
} from "@/domain/repositories/storage-service";

export class LocalStorageService implements IStorageService {
  public readonly provider = "local" as const;
  private readonly baseDir: string;

  constructor(
    baseDir = process.env.LOCAL_UPLOADS_DIR?.trim() ||
      path.join(process.cwd(), ".vala-uploads"),
  ) {
    this.baseDir = baseDir;
  }

  private sanitizeKey(storageKey: string): string {
    const cleaned = storageKey
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .split("/")
      .filter((segment) => segment.length > 0 && segment !== "." && segment !== "..")
      .join("/");
    if (!cleaned) {
      throw new Error("Invalid storage key path");
    }
    return cleaned;
  }

  private resolveSafePath(storageKey: string): string {
    const normalized = this.sanitizeKey(storageKey);
    const resolvedBase = path.resolve(this.baseDir);
    const target = path.resolve(resolvedBase, normalized);
    if (target !== resolvedBase && !target.startsWith(`${resolvedBase}${path.sep}`)) {
      throw new Error("Invalid storage key path");
    }
    return target;
  }

  async upload(input: StorageUploadInput): Promise<StorageUploadResult> {
    const normalizedKey = this.sanitizeKey(input.key);
    const fullPath = this.resolveSafePath(normalizedKey);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, input.body);

    const publicUrl = normalizedKey.startsWith("media/")
      ? `/api/media/${normalizedKey.slice("media/".length)}`
      : `/api/admin/private-storage/${normalizedKey}`;

    return {
      storageKey: normalizedKey,
      publicUrl,
      provider: "local",
    };
  }

  async read(storageKey: string): Promise<Buffer | null> {
    try {
      const fullPath = this.resolveSafePath(storageKey);
      return await fs.readFile(fullPath);
    } catch {
      return null;
    }
  }

  async delete(storageKey: string): Promise<void> {
    const fullPath = this.resolveSafePath(storageKey);
    await fs.unlink(fullPath).catch(() => undefined);
  }

  async getSignedUrl(storageKey: string): Promise<string> {
    const normalizedKey = this.sanitizeKey(storageKey);
    if (normalizedKey.startsWith("media/")) {
      return `/api/media/${normalizedKey.slice("media/".length)}`;
    }
    return `/api/admin/private-storage/${normalizedKey}`;
  }
}
