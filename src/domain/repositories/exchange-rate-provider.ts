export interface BcvExchangeRateQuote {
  rate: number;
  updatedAt: string | null;
  providerName: "dolarapi_bcv";
}

export interface IExchangeRateProvider {
  fetchOfficialBcvRate(): Promise<BcvExchangeRateQuote>;
}
