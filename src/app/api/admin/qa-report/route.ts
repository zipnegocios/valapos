import { NextResponse, type NextRequest } from "next/server";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";
import { loadLatestQaReport } from "@/presentation/lib/qa-report-loader";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { report, source } = await loadLatestQaReport();
    const download = req.nextUrl.searchParams.get("download") === "1";

    if (download) {
      if (!report) {
        return NextResponse.json(
          { ok: false, error: { code: "NOT_FOUND", message: "Aún no hay reporte QA disponible." } },
          { status: 404 },
        );
      }

      return new NextResponse(JSON.stringify(report, null, 2), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="vala-pos-qa-audit-${report.run.shortSha}.json"`,
          "Cache-Control": "no-store",
        },
      });
    }

    return okJson({ report, source });
  } catch (error) {
    return errorJson(error);
  }
}
