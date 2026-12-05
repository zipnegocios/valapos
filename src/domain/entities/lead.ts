export const BUSINESS_TYPES = [
  "restaurantes",
  "comida_rapida",
  "retail",
  "talleres_especializados",
  "emprendedores_servicios",
  "otro",
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  restaurantes: "Restaurantes, Cafés y Bares",
  comida_rapida: "Comida Rápida y Ambulante",
  retail: "Retail y Tiendas",
  talleres_especializados: "Comercios Especializados y Talleres",
  emprendedores_servicios: "Servicios y Emprendedores",
  otro: "Otro tipo de comercio",
};

export const LEAD_STATUSES = [
  "nuevo",
  "contactado",
  "demo_agendada",
  "en_evaluacion_bancaria",
  "aprobado",
  "convertido",
  "descartado",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  demo_agendada: "Demo agendada",
  en_evaluacion_bancaria: "En evaluación bancaria",
  aprobado: "Aprobado",
  convertido: "Cliente activo",
  descartado: "Descartado",
};

export const EXTERNAL_APPROVAL_STATUSES = [
  "pendiente",
  "recaudos_solicitados",
  "en_revision_comercial",
  "en_revision_bancaria",
  "aprobado_terminal",
  "rechazado",
  "instalado",
] as const;

export type ExternalApprovalStatus = (typeof EXTERNAL_APPROVAL_STATUSES)[number];

export const EXTERNAL_STATUS_LABELS: Record<ExternalApprovalStatus, string> = {
  pendiente: "Pendiente",
  recaudos_solicitados: "Recaudos solicitados",
  en_revision_comercial: "Revisión comercial",
  en_revision_bancaria: "Revisión bancaria",
  aprobado_terminal: "Terminal aprobado",
  rechazado: "Rechazado",
  instalado: "Instalado",
};

export const HARDWARE_INTERESTS = [
  "app_android",
  "newland_n950s",
  "newland_n750",
  "newland_n950k",
  "por_definir",
] as const;

export type HardwareInterest = (typeof HARDWARE_INTERESTS)[number];

export const HARDWARE_INTEREST_LABELS: Record<HardwareInterest, string> = {
  app_android: "App en Android (teléfono/tablet)",
  newland_n950s: "Smart POS Newland N950S",
  newland_n750: "Smart POS Newland N750",
  newland_n950k: "Smart POS Newland N950K",
  por_definir: "Por definir con asesor",
};

export interface Lead {
  id: string;
  fullName: string;
  businessName: string | null;
  businessType: BusinessType;
  whatsapp: string;
  email: string | null;
  city: string | null;
  hardwareInterest: HardwareInterest;
  message: string | null;
  status: LeadStatus;
  source: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  externalRef: string | null;
  externalStatus: ExternalApprovalStatus;
  commercialMetadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeadNote {
  id: string;
  leadId: string;
  authorName: string;
  authorSource: "admin" | "external_api" | "system";
  content: string;
  createdAt: Date;
}

export interface LeadAttachment {
  id: string;
  leadId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  storageKey: string;
  publicUrl: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface LeadDetail extends Lead {
  notes: LeadNote[];
  attachments: LeadAttachment[];
}

export interface LeadStats {
  total: number;
  byStatus: Record<LeadStatus, number>;
  byBusinessType: Record<BusinessType, number>;
  byExternalStatus: Record<ExternalApprovalStatus, number>;
  last7DaysCount: number;
}
