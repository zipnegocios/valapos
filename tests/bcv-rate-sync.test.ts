import { describe, expect, it, vi } from "vitest";
import {
  getCaracasDateKey,
  SyncDailyBcvRateUseCase,
} from "@/application/use-cases/cms/sync-bcv-rate";
import { DEFAULT_SITE_SETTINGS, type SiteSettingsMap } from "@/domain/entities/site-setting";
import { DomainError } from "@/domain/errors/domain-error";
import type { IExchangeRateProvider } from "@/domain/repositories/exchange-rate-provider";
import type { ISiteSettingRepository } from "@/domain/repositories/setting-repository";
import { parseDolarApiOfficialPayload } from "@/infrastructure/external/dolarapi-exchange-rate-provider";

class InMemorySettingRepository implements ISiteSettingRepository {
  public state: SiteSettingsMap;

  constructor(initial?: Partial<SiteSettingsMap>) {
    this.state = { ...DEFAULT_SITE_SETTINGS, ...initial };
  }

  async getAll(): Promise<SiteSettingsMap> {
    return { ...this.state };
  }

  async updateMany(partial: Partial<SiteSettingsMap>): Promise<SiteSettingsMap> {
    this.state = { ...this.state, ...partial };
    return { ...this.state };
  }
}

describe("DolarAPI Venezuela BCV exchange rate integration", () => {
  it("parses promedio from official DolarAPI payload and rejects invalid payloads", () => {
    const parsed = parseDolarApiOfficialPayload({
      moneda: "USD",
      fuente: "oficial",
      nombre: "Dólar",
      compra: null,
      venta: null,
      promedio: 935.4819,
      fechaActualizacion: "2026-12-04T00:00:00-04:00",
    });

    expect(parsed.rate).toBe(935.4819);
    expect(parsed.updatedAt).toBe("2026-12-04T00:00:00-04:00");
    expect(parsed.providerName).toBe("dolarapi_bcv");

    expect(() =>
      parseDolarApiOfficialPayload({ promedio: null, venta: null, compra: null }),
    ).toThrow();
  });

  it("syncs once per America/Caracas calendar day, caches in DB/memory, and auto-refreshes next day", async () => {
    let currentTime = new Date("2026-12-05T14:00:00-04:00");
    const repo = new InMemorySettingRepository();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        rate: 935.4819,
        euroRate: 1012.0698,
        updatedAt: "2026-12-05T00:00:00-04:00",
        providerName: "dolarapi_bcv" as const,
      })
      .mockResolvedValueOnce({
        rate: 941.25,
        euroRate: 1020.45,
        updatedAt: "2026-12-06T00:00:00-04:00",
        providerName: "dolarapi_bcv" as const,
      });

    const provider: IExchangeRateProvider = { fetchOfficialBcvRate: fetchMock };
    const useCase = new SyncDailyBcvRateUseCase(provider, repo, () => currentTime);

    // Day 1: fetches live from DolarAPI and persists to PostgreSQL settings
    const first = await useCase.execute();
    expect(first.rate).toBe(935.4819);
    expect(first.euroRate).toBe(1012.0698);
    expect(first.syncedDay).toBe("2026-12-05");
    expect(first.source).toBe("dolarapi_bcv");
    expect(repo.state.bcvReferenceRate).toBe(935.4819);
    expect(repo.state.bcvEuroReferenceRate).toBe(1012.0698);
    expect(repo.state.bcvRateSyncedDay).toBe("2026-12-05");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Same day (later in afternoon): served from cache without calling DolarAPI again
    currentTime = new Date("2026-12-05T21:30:00-04:00");
    const second = await useCase.execute();
    expect(second.rate).toBe(935.4819);
    expect(second.euroRate).toBe(1012.0698);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Next day in Caracas timezone: automatically refreshes from DolarAPI
    currentTime = new Date("2026-12-06T08:00:00-04:00");
    expect(getCaracasDateKey(currentTime)).toBe("2026-12-06");
    const third = await useCase.execute();
    expect(third.rate).toBe(941.25);
    expect(third.euroRate).toBe(1020.45);
    expect(third.syncedDay).toBe("2026-12-06");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("falls back gracefully on automatic sync outage and throws DomainError on forceRefresh", async () => {
    const repo = new InMemorySettingRepository({
      bcvReferenceRate: 920.1,
      bcvRateSyncedDay: "2026-12-01",
      bcvRateSource: "dolarapi_bcv",
    });

    const provider: IExchangeRateProvider = {
      fetchOfficialBcvRate: vi.fn().mockRejectedValue(new Error("Upstream timeout")),
    };

    const useCase = new SyncDailyBcvRateUseCase(
      provider,
      repo,
      () => new Date("2026-12-05T12:00:00-04:00"),
    );

    // Automatic call returns last persisted DB rate without crashing the page
    const fallback = await useCase.execute();
    expect(fallback.rate).toBe(920.1);
    expect(fallback.source).toBe("dolarapi_bcv");

    // Manual admin forceRefresh surfaces clean DomainError (502)
    await expect(useCase.execute({ forceRefresh: true })).rejects.toBeInstanceOf(
      DomainError,
    );
  });
});
