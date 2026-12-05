import type {
  BusinessType,
  ExternalApprovalStatus,
  HardwareInterest,
  Lead,
  LeadAttachment,
  LeadDetail,
  LeadNote,
  LeadStats,
  LeadStatus,
} from "../entities/lead";

export interface CreateLeadRecordInput {
  fullName: string;
  businessName?: string | null;
  businessType: BusinessType;
  whatsapp: string;
  email?: string | null;
  city?: string | null;
  hardwareInterest?: HardwareInterest;
  message?: string | null;
  source?: string;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  externalRef?: string | null;
  externalStatus?: ExternalApprovalStatus;
  commercialMetadata?: Record<string, unknown>;
}

export interface UpdateLeadRecordInput {
  fullName?: string;
  businessName?: string | null;
  businessType?: BusinessType;
  whatsapp?: string;
  email?: string | null;
  city?: string | null;
  hardwareInterest?: HardwareInterest;
  message?: string | null;
  status?: LeadStatus;
  externalRef?: string | null;
  externalStatus?: ExternalApprovalStatus;
  commercialMetadata?: Record<string, unknown>;
}

export interface ListLeadsQuery {
  status?: LeadStatus;
  externalStatus?: ExternalApprovalStatus;
  businessType?: BusinessType;
  search?: string;
  updatedSince?: Date;
  page: number;
  limit: number;
}

export interface PaginatedLeads {
  items: Lead[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ILeadRepository {
  create(input: CreateLeadRecordInput): Promise<Lead>;
  findById(id: string): Promise<Lead | null>;
  findDetailById(id: string): Promise<LeadDetail | null>;
  list(query: ListLeadsQuery): Promise<PaginatedLeads>;
  update(id: string, input: UpdateLeadRecordInput): Promise<Lead | null>;
  addNote(input: {
    leadId: string;
    authorName: string;
    authorSource: "admin" | "external_api" | "system";
    content: string;
  }): Promise<LeadNote>;
  addAttachment(input: {
    leadId: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    storageKey: string;
    publicUrl: string;
    uploadedBy: string;
  }): Promise<LeadAttachment>;
  findAttachmentById(attachmentId: string): Promise<LeadAttachment | null>;
  deleteAttachment(attachmentId: string): Promise<boolean>;
  getStats(): Promise<LeadStats>;
}
