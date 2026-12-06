import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    const container = getContainer();
    const settings = await container.useCases.getSiteSettings.execute();
    const bcv = await container.useCases.syncDailyBcvRate.execute({
      existingSettings: settings,
    });
    return okJson({
      ...settings,
      bcvReferenceRate: bcv.rate,
      bcvRateUpdatedAt: bcv.updatedAt,
      bcvRateSyncedDay: bcv.syncedDay,
      bcvRateSource: bcv.source,
    });
  } catch (error) {
    return errorJson(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const container = getContainer();
    const settings = await container.useCases.updateSiteSettings.execute(body);
    return okJson(settings);
  } catch (error) {
    return errorJson(error);
  }
}
