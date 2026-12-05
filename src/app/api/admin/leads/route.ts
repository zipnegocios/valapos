import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const container = getContainer();

    const [leads, stats] = await Promise.all([
      container.useCases.listLeads.execute({
        status: searchParams.get("status") ?? undefined,
        externalStatus: searchParams.get("externalStatus") ?? undefined,
        businessType: searchParams.get("businessType") ?? undefined,
        search: searchParams.get("search") ?? undefined,
        page: searchParams.get("page") ?? 1,
        limit: searchParams.get("limit") ?? 25,
      }),
      container.useCases.getLeadStats.execute(),
    ]);

    return okJson({ ...leads, stats });
  } catch (error) {
    return errorJson(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const container = getContainer();
    const lead = await container.useCases.createLead.execute({
      ...body,
      source: body?.source || "admin_manual",
    });
    return okJson(lead, 201);
  } catch (error) {
    return errorJson(error);
  }
}
