import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";

const EXT_MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> },
) {
  const { key } = await context.params;
  if (!Array.isArray(key) || key.length === 0) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  if (key.some((seg) => !seg || seg === "." || seg === ".." || seg.includes("\\"))) {
    return NextResponse.json({ ok: false, error: "Invalid path" }, { status: 400 });
  }

  const container = getContainer();
  if (!container.storageService.read) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const storageKey = `media/${key.join("/")}`;
  const buffer = await container.storageService.read(storageKey);
  if (!buffer) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const ext = path.extname(storageKey).toLowerCase();
  const contentType = EXT_MIME_MAP[ext] ?? "application/octet-stream";

  const headers: Record<string, string> = {
    "Content-Type": contentType,
    "Content-Length": String(buffer.byteLength),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  // Prevent script execution if an SVG is opened directly
  if (contentType === "image/svg+xml") {
    headers["Content-Security-Policy"] = "sandbox";
  }

  return new NextResponse(new Uint8Array(buffer), { status: 200, headers });
}
