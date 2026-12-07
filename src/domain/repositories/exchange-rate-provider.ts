export interface BcvExchangeRateQuote {
  rate: number;
  euroRate?: number | null;
  updatedAt: string | null;
  providerName: "dolarapi_bcv";
}

export interface IExchangeRateProvider {
  fetchOfficialBcvRate(): Promise<BcvExchangeRateQuote>;
}
