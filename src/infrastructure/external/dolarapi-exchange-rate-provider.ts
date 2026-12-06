import type {
  BcvExchangeRateQuote,
  IExchangeRateProvider,
} from "@/domain/repositories/exchange-rate-provider";

const DEFAULT_DOLARAPI_URL = "https://ve.dolarapi.com/v1/dolares/oficial";

interface DolarApiVenezuelaResponse {
  moneda?: string;
  fuente?: string;
  nombre?: string;
  compra?: number | null;
  venta?: number | null;
  promedio?: number | null;
  fechaActualizacion?: string | null;
}

export function parseDolarApiOfficialPayload(
  payload: unknown,
): BcvExchangeRateQuote {
  if (!payload || typeof payload !== "object") {
    throw new Error("Respuesta inválida de DolarAPI");
  }

  const data = payload as DolarApiVenezuelaResponse;
  const candidate = data.promedio ?? data.venta ?? data.compra;

  if (typeof candidate !== "number" || !Number.isFinite(candidate) || candidate <= 0) {
    throw new Error("DolarAPI no devolvió un valor numérico válido para la tasa BCV");
  }

  return {
    rate: Number(candidate.toFixed(4)),
    updatedAt:
      typeof data.fechaActualizacion === "string" && data.fechaActualizacion.trim().length > 0
        ? data.fechaActualizacion.trim()
        : null,
    providerName: "dolarapi_bcv",
  };
}

export class DolarApiExchangeRateProvider implements IExchangeRateProvider {
  private readonly endpointUrl: string;
  private readonly timeoutMs: number;

  constructor(
    endpointUrl = process.env.DOLARAPI_OFFICIAL_URL?.trim() || DEFAULT_DOLARAPI_URL,
    timeoutMs = 5000,
  ) {
    this.endpointUrl = endpointUrl;
    this.timeoutMs = timeoutMs;
  }

  async fetchOfficialBcvRate(): Promise<BcvExchangeRateQuote> {
    const response = await fetch(this.endpointUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      throw new Error(`DolarAPI respondió con HTTP ${response.status}`);
    }

    const json: unknown = await response.json();
    return parseDolarApiOfficialPayload(json);
  }
}
