import { NextResponse, type NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string; attachmentId: string }> },
) {
  try {
    await requireAdmin();
    const { id, attachmentId } = await context.params;
    const container = getContainer();
    const result = await container.useCases.getLeadAttachmentDownload.execute(
      id,
      attachmentId,
    );

    if (result.mode === "redirect") {
      return NextResponse.redirect(result.url, { status: 302 });
    }

    const safeHeaderName = result.fileName.replace(/["\r\n]/g, "_");
    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "Content-Type": result.mimeType,
        "Content-Length": String(result.buffer.byteLength),
        "Content-Disposition": `inline; filename="${safeHeaderName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return errorJson(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; attachmentId: string }> },
) {
  try {
    await requireAdmin();
    const { id, attachmentId } = await context.params;
    const container = getContainer();
    await container.useCases.deleteLeadAttachment.execute(id, attachmentId);
    return okJson({ deleted: true });
  } catch (error) {
    return errorJson(error);
  }
}
