import { NextResponse, type NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";
import {
  generateExecutiveQaPdf,
  generateFullTechnicalQaPdf,
} from "@/presentation/lib/qa-pdf-generator";
import { loadLatestQaReport } from "@/presentation/lib/qa-report-loader";
import { loadQaTechnicalDetails } from "@/presentation/lib/qa-technical-details";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const typeParam = req.nextUrl.searchParams.get("type");
    const pdfType = typeParam === "full" ? "full" : "executive";

    const { report, source } = await loadLatestQaReport({ bypassCache: true });
    if (!report) {
      return NextResponse.json(
        { ok: false, error: { code: "NOT_FOUND", message: "No hay reporte QA disponible." } },
        { status: 404 },
      );
    }

    const pdfBuffer =
      pdfType === "full"
        ? await generateFullTechnicalQaPdf(report, source, loadQaTechnicalDetails())
        : await generateExecutiveQaPdf(report, source);

    const fileName =
      pdfType === "full"
        ? `vala-pos-qa-detalle-tecnico-${report.run.shortSha}.pdf`
        : `vala-pos-qa-resumen-ejecutivo-${report.run.shortSha}.pdf`;

    const r2Key = `qa-reports/${report.run.shortSha}/${
      pdfType === "full" ? "detalle-tecnico.pdf" : "resumen-ejecutivo.pdf"
    }`;

    try {
      const { storageService } = getContainer();
      if (storageService.provider === "r2") {
        await storageService.upload({
          key: r2Key,
          body: pdfBuffer,
          contentType: "application/pdf",
        });
      }
    } catch {
      // Non-blocking: still stream the generated PDF directly to the user
    }

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return errorJson(error);
  }
}
