export type BcvRateSource = "dolarapi_bcv" | "manual" | "fallback";

export interface SiteSettingsMap {
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  bcvReferenceRate: number;
  bcvEuroReferenceRate: number | null;
  bcvRateUpdatedAt: string | null;
  bcvRateSyncedDay: string | null;
  bcvRateSource: BcvRateSource;
  companyLegalName: string;
  supportEmail: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "584120000000",
  whatsappDefaultMessage:
    "Hola equipo VALA POS, quiero solicitar una demostración para mi negocio.",
  bcvReferenceRate: Number(process.env.NEXT_PUBLIC_DEFAULT_BCV_RATE ?? "64.50") || 64.5,
  bcvEuroReferenceRate: null,
  bcvRateUpdatedAt: null,
  bcvRateSyncedDay: null,
  bcvRateSource: "fallback",
  companyLegalName: "Solutions Systems 2526 C.A",
  supportEmail: "contacto@valapos.com",
};
