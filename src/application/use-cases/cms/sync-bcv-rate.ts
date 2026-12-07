import {
  DEFAULT_SITE_SETTINGS,
  type BcvRateSource,
  type SiteSettingsMap,
} from "@/domain/entities/site-setting";
import { DomainError } from "@/domain/errors/domain-error";
import type { IExchangeRateProvider } from "@/domain/repositories/exchange-rate-provider";
import type { ISiteSettingRepository } from "@/domain/repositories/setting-repository";

export interface DailyBcvRateResult {
  rate: number;
  euroRate: number | null;
  updatedAt: string | null;
  syncedDay: string | null;
  source: BcvRateSource;
}

const FAILURE_BACKOFF_MS = 15 * 60 * 1000; // 15 minutes retry cooldown on upstream outage

/**
 * Returns the current calendar day in Venezuela time (YYYY-MM-DD, America/Caracas).
 */
export function getCaracasDateKey(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Caracas",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

export class SyncDailyBcvRateUseCase {
  private memoryCache: DailyBcvRateResult | null = null;
  private lastFailureAt = 0;
  private inFlightFetch: Promise<DailyBcvRateResult> | null = null;

  constructor(
    private readonly provider: IExchangeRateProvider,
    private readonly settingRepo: ISiteSettingRepository,
    private readonly nowProvider: () => Date = () => new Date(),
  ) {}

  invalidateCache(): void {
    this.memoryCache = null;
    this.lastFailureAt = 0;
  }

  async execute(options?: {
    forceRefresh?: boolean;
    existingSettings?: SiteSettingsMap | null;
  }): Promise<DailyBcvRateResult> {
    const forceRefresh = options?.forceRefresh === true;
    const now = this.nowProvider();
    const todayCaracas = getCaracasDateKey(now);

    // 1. Fast path: already synced today in memory
    if (!forceRefresh && this.memoryCache && this.memoryCache.syncedDay === todayCaracas) {
      return this.memoryCache;
    }

    // 2. Check persisted settings in PostgreSQL (avoids re-fetching across container restarts on same day)
    let persisted = options?.existingSettings ?? null;
    if (!forceRefresh && !persisted) {
      try {
        persisted = await this.settingRepo.getAll();
      } catch {
        persisted = null;
      }
    }

    if (
      !forceRefresh &&
      persisted &&
      persisted.bcvRateSyncedDay === todayCaracas &&
      persisted.bcvReferenceRate > 0 &&
      (persisted.bcvRateSource !== "dolarapi_bcv" ||
        (persisted.bcvEuroReferenceRate !== null && persisted.bcvEuroReferenceRate > 0))
    ) {
      const fromDb: DailyBcvRateResult = {
        rate: persisted.bcvReferenceRate,
        euroRate: persisted.bcvEuroReferenceRate,
        updatedAt: persisted.bcvRateUpdatedAt,
        syncedDay: persisted.bcvRateSyncedDay,
        source: persisted.bcvRateSource,
      };
      this.memoryCache = fromDb;
      return fromDb;
    }

    // 3. Backoff guard if DolarAPI recently failed during automatic refresh
    if (
      !forceRefresh &&
      this.lastFailureAt > 0 &&
      now.getTime() - this.lastFailureAt < FAILURE_BACKOFF_MS
    ) {
      return this.buildFallbackResult(persisted);
    }

    // 4. Deduplicate concurrent fetches on day rollover
    if (this.inFlightFetch && !forceRefresh) {
      return this.inFlightFetch;
    }

    const fetchPromise = this.fetchAndPersist(todayCaracas, forceRefresh, persisted);
    if (!forceRefresh) {
      this.inFlightFetch = fetchPromise;
    }

    try {
      return await fetchPromise;
    } finally {
      if (this.inFlightFetch === fetchPromise) {
        this.inFlightFetch = null;
      }
    }
  }

  private async fetchAndPersist(
    todayCaracas: string,
    forceRefresh: boolean,
    persisted: SiteSettingsMap | null,
  ): Promise<DailyBcvRateResult> {
    try {
      const quote = await this.provider.fetchOfficialBcvRate();
      const resolvedEuroRate =
        typeof quote.euroRate === "number" && Number.isFinite(quote.euroRate) && quote.euroRate > 0
          ? quote.euroRate
          : persisted?.bcvEuroReferenceRate ?? null;

      const result: DailyBcvRateResult = {
        rate: quote.rate,
        euroRate: resolvedEuroRate,
        updatedAt: quote.updatedAt,
        syncedDay: todayCaracas,
        source: "dolarapi_bcv",
      };

      // Persist in PostgreSQL when reachable (non-fatal if DB is offline in local preview)
      try {
        await this.settingRepo.updateMany({
          bcvReferenceRate: result.rate,
          bcvEuroReferenceRate: result.euroRate,
          bcvRateUpdatedAt: result.updatedAt,
          bcvRateSyncedDay: result.syncedDay,
          bcvRateSource: "dolarapi_bcv",
        });
      } catch {
        // Keep working seamlessly with in-memory daily cache
      }

      this.memoryCache = result;
      this.lastFailureAt = 0;
      return result;
    } catch (error) {
      this.lastFailureAt = this.nowProvider().getTime();
      if (forceRefresh) {
        throw new DomainError(
          error instanceof Error
            ? `No se pudo sincronizar la tasa oficial desde DolarAPI: ${error.message}`
            : "No se pudo sincronizar la tasa oficial desde DolarAPI",
          "EXCHANGE_RATE_SYNC_FAILED",
          502,
        );
      }
      return this.buildFallbackResult(persisted);
    }
  }

  private buildFallbackResult(persisted: SiteSettingsMap | null): DailyBcvRateResult {
    if (persisted && persisted.bcvReferenceRate > 0) {
      return {
        rate: persisted.bcvReferenceRate,
        euroRate: persisted.bcvEuroReferenceRate,
        updatedAt: persisted.bcvRateUpdatedAt,
        syncedDay: persisted.bcvRateSyncedDay,
        source: persisted.bcvRateSource,
      };
    }

    return {
      rate: DEFAULT_SITE_SETTINGS.bcvReferenceRate,
      euroRate: DEFAULT_SITE_SETTINGS.bcvEuroReferenceRate,
      updatedAt: null,
      syncedDay: null,
      source: "fallback",
    };
  }
}
