import { and, count, desc, eq, gte, ilike, or, type SQL } from "drizzle-orm";
import {
  BUSINESS_TYPES,
  EXTERNAL_APPROVAL_STATUSES,
  LEAD_STATUSES,
  type BusinessType,
  type ExternalApprovalStatus,
  type HardwareInterest,
  type Lead,
  type LeadAttachment,
  type LeadDetail,
  type LeadNote,
  type LeadStats,
  type LeadStatus,
} from "@/domain/entities/lead";
import type {
  CreateLeadRecordInput,
  ILeadRepository,
  ListLeadsQuery,
  PaginatedLeads,
  UpdateLeadRecordInput,
} from "@/domain/repositories/lead-repository";
import { db } from "../index";
import { leadAttachmentsTable, leadNotesTable, leadsTable } from "../schema";

function mapLeadRow(row: typeof leadsTable.$inferSelect): Lead {
  return {
    id: row.id,
    fullName: row.fullName,
    businessName: row.businessName,
    businessType: row.businessType as BusinessType,
    whatsapp: row.whatsapp,
    email: row.email,
    city: row.city,
    hardwareInterest: row.hardwareInterest as HardwareInterest,
    message: row.message,
    status: row.status as LeadStatus,
    source: row.source,
    utmSource: row.utmSource,
    utmMedium: row.utmMedium,
    utmCampaign: row.utmCampaign,
    externalRef: row.externalRef,
    externalStatus: row.externalStatus as ExternalApprovalStatus,
    commercialMetadata: (row.commercialMetadata ?? {}) as Record<string, unknown>,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapNoteRow(row: typeof leadNotesTable.$inferSelect): LeadNote {
  return {
    id: row.id,
    leadId: row.leadId,
    authorName: row.authorName,
    authorSource: row.authorSource as "admin" | "external_api" | "system",
    content: row.content,
    createdAt: row.createdAt,
  };
}

function mapAttachmentRow(row: typeof leadAttachmentsTable.$inferSelect): LeadAttachment {
  return {
    id: row.id,
    leadId: row.leadId,
    fileName: row.fileName,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    storageKey: row.storageKey,
    publicUrl: row.publicUrl,
    uploadedBy: row.uploadedBy,
    createdAt: row.createdAt,
  };
}

export class DrizzleLeadRepository implements ILeadRepository {
  async create(input: CreateLeadRecordInput): Promise<Lead> {
    const [row] = await db
      .insert(leadsTable)
      .values({
        fullName: input.fullName,
        businessName: input.businessName ?? null,
        businessType: input.businessType,
        whatsapp: input.whatsapp,
        email: input.email ?? null,
        city: input.city ?? null,
        hardwareInterest: input.hardwareInterest ?? "por_definir",
        message: input.message ?? null,
        source: input.source ?? "web_landing",
        utmSource: input.utmSource ?? null,
        utmMedium: input.utmMedium ?? null,
        utmCampaign: input.utmCampaign ?? null,
        externalRef: input.externalRef ?? null,
        externalStatus: input.externalStatus ?? "pendiente",
        commercialMetadata: input.commercialMetadata ?? {},
      })
      .returning();

    return mapLeadRow(row);
  }

  async findById(id: string): Promise<Lead | null> {
    const [row] = await db.select().from(leadsTable).where(eq(leadsTable.id, id)).limit(1);
    return row ? mapLeadRow(row) : null;
  }

  async findDetailById(id: string): Promise<LeadDetail | null> {
    const lead = await this.findById(id);
    if (!lead) return null;

    const [notesRows, attachmentRows] = await Promise.all([
      db
        .select()
        .from(leadNotesTable)
        .where(eq(leadNotesTable.leadId, id))
        .orderBy(desc(leadNotesTable.createdAt)),
      db
        .select()
        .from(leadAttachmentsTable)
        .where(eq(leadAttachmentsTable.leadId, id))
        .orderBy(desc(leadAttachmentsTable.createdAt)),
    ]);

    return {
      ...lead,
      notes: notesRows.map(mapNoteRow),
      attachments: attachmentRows.map(mapAttachmentRow),
    };
  }

  async list(query: ListLeadsQuery): Promise<PaginatedLeads> {
    const conditions: SQL[] = [];

    if (query.status) {
      conditions.push(eq(leadsTable.status, query.status));
    }
    if (query.externalStatus) {
      conditions.push(eq(leadsTable.externalStatus, query.externalStatus));
    }
    if (query.businessType) {
      conditions.push(eq(leadsTable.businessType, query.businessType));
    }
    if (query.updatedSince) {
      conditions.push(gte(leadsTable.updatedAt, query.updatedSince));
    }
    if (query.search) {
      const pattern = `%${query.search}%`;
      const searchCond = or(
        ilike(leadsTable.fullName, pattern),
        ilike(leadsTable.businessName, pattern),
        ilike(leadsTable.whatsapp, pattern),
        ilike(leadsTable.email, pattern),
        ilike(leadsTable.city, pattern),
        ilike(leadsTable.externalRef, pattern),
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (query.page - 1) * query.limit;

    const [rows, totalRows] = await Promise.all([
      db
        .select()
        .from(leadsTable)
        .where(whereClause)
        .orderBy(desc(leadsTable.createdAt))
        .limit(query.limit)
        .offset(offset),
      db.select({ value: count() }).from(leadsTable).where(whereClause),
    ]);

    const total = Number(totalRows[0]?.value ?? 0);
    return {
      items: rows.map(mapLeadRow),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    };
  }

  async update(id: string, input: UpdateLeadRecordInput): Promise<Lead | null> {
    const updatePayload: Partial<typeof leadsTable.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (input.fullName !== undefined) updatePayload.fullName = input.fullName;
    if (input.businessName !== undefined) updatePayload.businessName = input.businessName;
    if (input.businessType !== undefined) updatePayload.businessType = input.businessType;
    if (input.whatsapp !== undefined) updatePayload.whatsapp = input.whatsapp;
    if (input.email !== undefined) updatePayload.email = input.email;
    if (input.city !== undefined) updatePayload.city = input.city;
    if (input.hardwareInterest !== undefined)
      updatePayload.hardwareInterest = input.hardwareInterest;
    if (input.message !== undefined) updatePayload.message = input.message;
    if (input.status !== undefined) updatePayload.status = input.status;
    if (input.externalRef !== undefined) updatePayload.externalRef = input.externalRef;
    if (input.externalStatus !== undefined) updatePayload.externalStatus = input.externalStatus;
    if (input.commercialMetadata !== undefined)
      updatePayload.commercialMetadata = input.commercialMetadata;

    const [row] = await db
      .update(leadsTable)
      .set(updatePayload)
      .where(eq(leadsTable.id, id))
      .returning();

    return row ? mapLeadRow(row) : null;
  }

  async addNote(input: {
    leadId: string;
    authorName: string;
    authorSource: "admin" | "external_api" | "system";
    content: string;
  }): Promise<LeadNote> {
    const [row] = await db
      .insert(leadNotesTable)
      .values({
        leadId: input.leadId,
        authorName: input.authorName,
        authorSource: input.authorSource,
        content: input.content,
      })
      .returning();

    await db
      .update(leadsTable)
      .set({ updatedAt: new Date() })
      .where(eq(leadsTable.id, input.leadId));

    return mapNoteRow(row);
  }

  async addAttachment(input: {
    leadId: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    storageKey: string;
    publicUrl: string;
    uploadedBy: string;
  }): Promise<LeadAttachment> {
    const [row] = await db.insert(leadAttachmentsTable).values(input).returning();

    await db
      .update(leadsTable)
      .set({ updatedAt: new Date() })
      .where(eq(leadsTable.id, input.leadId));

    return mapAttachmentRow(row);
  }

  async findAttachmentById(attachmentId: string): Promise<LeadAttachment | null> {
    const [row] = await db
      .select()
      .from(leadAttachmentsTable)
      .where(eq(leadAttachmentsTable.id, attachmentId))
      .limit(1);
    return row ? mapAttachmentRow(row) : null;
  }

  async deleteAttachment(attachmentId: string): Promise<boolean> {
    const deleted = await db
      .delete(leadAttachmentsTable)
      .where(eq(leadAttachmentsTable.id, attachmentId))
      .returning({ id: leadAttachmentsTable.id });
    return deleted.length > 0;
  }

  async getStats(): Promise<LeadStats> {
    const rows = await db
      .select({
        status: leadsTable.status,
        businessType: leadsTable.businessType,
        externalStatus: leadsTable.externalStatus,
        createdAt: leadsTable.createdAt,
      })
      .from(leadsTable);

    const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<
      LeadStatus,
      number
    >;
    const byBusinessType = Object.fromEntries(BUSINESS_TYPES.map((b) => [b, 0])) as Record<
      BusinessType,
      number
    >;
    const byExternalStatus = Object.fromEntries(
      EXTERNAL_APPROVAL_STATUSES.map((e) => [e, 0]),
    ) as Record<ExternalApprovalStatus, number>;

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    let last7DaysCount = 0;

    for (const r of rows) {
      if (r.status in byStatus) byStatus[r.status as LeadStatus] += 1;
      if (r.businessType in byBusinessType)
        byBusinessType[r.businessType as BusinessType] += 1;
      if (r.externalStatus in byExternalStatus)
        byExternalStatus[r.externalStatus as ExternalApprovalStatus] += 1;
      if (r.createdAt.getTime() >= sevenDaysAgo) last7DaysCount += 1;
    }

    return {
      total: rows.length,
      byStatus,
      byBusinessType,
      byExternalStatus,
      last7DaysCount,
    };
  }
}
