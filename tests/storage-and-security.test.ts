import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { LocalStorageService } from "@/infrastructure/storage/local-storage-service";
import { errorJson } from "@/presentation/http/api-response";

describe("LocalStorageService & API Error Handling", () => {
  const tempRoot = path.join(os.tmpdir(), `vala-storage-test-${Date.now()}`);

  afterAll(async () => {
    await fs.rm(tempRoot, { recursive: true, force: true });
  });

  it("writes, reads, and deletes media and private lead keys via safe paths", async () => {
    const storage = new LocalStorageService(tempRoot);

    const media = await storage.upload({
      key: "media/hero_smartpos/test.png",
      body: Buffer.from("png-bytes"),
      contentType: "image/png",
    });
    expect(media.publicUrl).toBe("/api/media/hero_smartpos/test.png");
    expect((await storage.read(media.storageKey))?.toString()).toBe("png-bytes");

    const attachment = await storage.upload({
      key: "leads/lead-1/rif.pdf",
      body: Buffer.from("pdf-bytes"),
      contentType: "application/pdf",
    });
    expect(attachment.publicUrl.startsWith("/uploads/")).toBe(false);
    expect((await storage.read(attachment.storageKey))?.toString()).toBe("pdf-bytes");

    await storage.delete(media.storageKey);
    expect(await storage.read(media.storageKey)).toBeNull();
  });

  it("sanitizes directory traversal segments safely inside baseDir", async () => {
    const storage = new LocalStorageService(tempRoot);
    const res = await storage.upload({
      key: "../../outside-escape/evil.txt",
      body: Buffer.from("safe"),
      contentType: "text/plain",
    });
    expect(res.storageKey).toBe("outside-escape/evil.txt");
    expect((await storage.read("outside-escape/evil.txt"))?.toString()).toBe("safe");
  });

  it("maps SyntaxError, DrizzleQueryError cause.code 22P02, and 23505 to clean 4xx responses", async () => {
    const jsonErr = errorJson(new SyntaxError("Unexpected token"));
    expect(jsonErr.status).toBe(400);
    expect((await jsonErr.json()).error.code).toBe("INVALID_JSON");

    const drizzleWrapped = Object.assign(new Error("Failed query"), {
      cause: { code: "22P02" },
    });
    const uuidErr = errorJson(drizzleWrapped);
    expect(uuidErr.status).toBe(400);
    expect((await uuidErr.json()).error.code).toBe("INVALID_ID");

    const conflictErr = errorJson({ cause: { code: "23505" } });
    expect(conflictErr.status).toBe(409);
    expect((await conflictErr.json()).error.code).toBe("CONFLICT");
  });
});
