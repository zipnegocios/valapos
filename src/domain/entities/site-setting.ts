export interface SiteSettingsMap {
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  bcvReferenceRate: number;
  companyLegalName: string;
  supportEmail: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "584120000000",
  whatsappDefaultMessage:
    "Hola equipo VALA POS, quiero solicitar una demostración para mi negocio.",
  bcvReferenceRate: Number(process.env.NEXT_PUBLIC_DEFAULT_BCV_RATE ?? "64.50") || 64.5,
  companyLegalName: "Solutions Systems 2526 C.A",
  supportEmail: "contacto@valapos.com",
};
