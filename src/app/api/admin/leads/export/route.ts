import { NextResponse, type NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const container = getContainer();
    const csv = await container.useCases.exportLeadsCsv.execute({
      status: searchParams.get("status") ?? undefined,
      externalStatus: searchParams.get("externalStatus") ?? undefined,
      businessType: searchParams.get("businessType") ?? undefined,
      search: searchParams.get("search") ?? undefined,
    });
    const stamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(`\uFEFF${csv}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="vala-leads-${stamp}.csv"`,
      },
    });
  } catch (error) {
    return errorJson(error);
  }
}
