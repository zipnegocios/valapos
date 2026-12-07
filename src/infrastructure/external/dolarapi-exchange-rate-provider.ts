import type {
  BcvExchangeRateQuote,
  IExchangeRateProvider,
} from "@/domain/repositories/exchange-rate-provider";

const DEFAULT_DOLARAPI_URL = "https://ve.dolarapi.com/v1/dolares/oficial";
const DEFAULT_DOLARAPI_EURO_URL = "https://ve.dolarapi.com/v1/euros/oficial";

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
  private readonly euroEndpointUrl: string;
  private readonly timeoutMs: number;

  constructor(
    endpointUrl = process.env.DOLARAPI_OFFICIAL_URL?.trim() || DEFAULT_DOLARAPI_URL,
    timeoutMs = 5000,
    euroEndpointUrl =
      process.env.DOLARAPI_EURO_OFFICIAL_URL?.trim() || DEFAULT_DOLARAPI_EURO_URL,
  ) {
    this.endpointUrl = endpointUrl;
    this.euroEndpointUrl = euroEndpointUrl;
    this.timeoutMs = timeoutMs;
  }

  private async fetchSingleQuote(url: string): Promise<BcvExchangeRateQuote> {
    const response = await fetch(url, {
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

  async fetchOfficialBcvRate(): Promise<BcvExchangeRateQuote> {
    const [usdResult, eurResult] = await Promise.allSettled([
      this.fetchSingleQuote(this.endpointUrl),
      this.fetchSingleQuote(this.euroEndpointUrl),
    ]);

    if (usdResult.status === "rejected") {
      throw usdResult.reason;
    }

    const usdQuote = usdResult.value;
    const euroRate =
      eurResult.status === "fulfilled" && eurResult.value.rate > 0
        ? eurResult.value.rate
        : null;

    return {
      ...usdQuote,
      euroRate,
    };
  }
}
