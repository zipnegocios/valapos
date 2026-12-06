import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function POST() {
  try {
    await requireAdmin();
    const container = getContainer();
    const bcv = await container.useCases.syncDailyBcvRate.execute({
      forceRefresh: true,
    });
    const settings = await container.useCases.getSiteSettings.execute();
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
