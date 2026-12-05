import { describe, expect, it } from "vitest";
import { CreateLeadUseCase } from "@/application/use-cases/leads/create-lead";
import {
  AttachLeadFileUseCase,
  ExportLeadsCsvUseCase,
  GetLeadAttachmentDownloadUseCase,
} from "@/application/use-cases/leads/manage-lead-extras";
import { UpdateLeadUseCase } from "@/application/use-cases/leads/update-lead";
import {
  BUSINESS_TYPES,
  EXTERNAL_APPROVAL_STATUSES,
  LEAD_STATUSES,
  type Lead,
  type LeadAttachment,
  type LeadDetail,
  type LeadNote,
  type LeadStats,
} from "@/domain/entities/lead";
import { NotFoundError, ValidationError } from "@/domain/errors/domain-error";
import type {
  CreateLeadRecordInput,
  ILeadRepository,
  ListLeadsQuery,
  PaginatedLeads,
  UpdateLeadRecordInput,
} from "@/domain/repositories/lead-repository";
import type { IStorageService } from "@/domain/repositories/storage-service";

class InMemoryLeadRepository implements ILeadRepository {
  public leads = new Map<string, Lead>();
  public notes: LeadNote[] = [];
  public attachments: LeadAttachment[] = [];
  private seq = 1;

  async create(input: CreateLeadRecordInput): Promise<Lead> {
    const id = `00000000-0000-4000-8000-${String(this.seq++).padStart(12, "0")}`;
    const now = new Date();
    const lead: Lead = {
      id,
      fullName: input.fullName,
      businessName: input.businessName ?? null,
      businessType: input.businessType,
      whatsapp: input.whatsapp,
      email: input.email ?? null,
      city: input.city ?? null,
      hardwareInterest: input.hardwareInterest ?? "por_definir",
      message: input.message ?? null,
      status: "nuevo",
      source: input.source ?? "web_landing",
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
      externalRef: input.externalRef ?? null,
      externalStatus: input.externalStatus ?? "pendiente",
      commercialMetadata: input.commercialMetadata ?? {},
      createdAt: now,
      updatedAt: now,
    };
    this.leads.set(id, lead);
    return lead;
  }

  async findById(id: string): Promise<Lead | null> {
    return this.leads.get(id) ?? null;
  }

  async findDetailById(id: string): Promise<LeadDetail | null> {
    const lead = this.leads.get(id);
    if (!lead) return null;
    return {
      ...lead,
      notes: this.notes.filter((n) => n.leadId === id),
      attachments: this.attachments.filter((a) => a.leadId === id),
    };
  }

  async list(query: ListLeadsQuery): Promise<PaginatedLeads> {
    const items = Array.from(this.leads.values());
    return {
      items,
      total: items.length,
      page: query.page,
      limit: query.limit,
      totalPages: 1,
    };
  }

  async update(id: string, input: UpdateLeadRecordInput): Promise<Lead | null> {
    const existing = this.leads.get(id);
    if (!existing) return null;
    const updated: Lead = {
      ...existing,
      ...Object.fromEntries(
        Object.entries(input).filter(([, value]) => value !== undefined),
      ),
      updatedAt: new Date(),
    };
    this.leads.set(id, updated);
    return updated;
  }

  async addNote(input: {
    leadId: string;
    authorName: string;
    authorSource: "admin" | "external_api" | "system";
    content: string;
  }): Promise<LeadNote> {
    const note: LeadNote = {
      id: `note-${this.notes.length + 1}`,
      ...input,
      createdAt: new Date(),
    };
    this.notes.push(note);
    return note;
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
    const att: LeadAttachment = {
      id: `att-${this.attachments.length + 1}`,
      ...input,
      createdAt: new Date(),
    };
    this.attachments.push(att);
    return att;
  }

  async findAttachmentById(id: string): Promise<LeadAttachment | null> {
    return this.attachments.find((a) => a.id === id) ?? null;
  }

  async deleteAttachment(id: string): Promise<boolean> {
    const before = this.attachments.length;
    this.attachments = this.attachments.filter((a) => a.id !== id);
    return this.attachments.length < before;
  }

  async getStats(): Promise<LeadStats> {
    return {
      total: this.leads.size,
      byStatus: Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as LeadStats["byStatus"],
      byBusinessType: Object.fromEntries(
        BUSINESS_TYPES.map((b) => [b, 0]),
      ) as LeadStats["byBusinessType"],
      byExternalStatus: Object.fromEntries(
        EXTERNAL_APPROVAL_STATUSES.map((e) => [e, 0]),
      ) as LeadStats["byExternalStatus"],
      last7DaysCount: this.leads.size,
    };
  }
}

class MemoryStorageService implements IStorageService {
  public readonly provider = "local" as const;
  public uploadedKeys: string[] = [];
  public files = new Map<string, Buffer>();

  async upload(input: { key: string; body: Buffer; contentType: string }) {
    this.uploadedKeys.push(input.key);
    this.files.set(input.key, input.body);
    return {
      storageKey: input.key,
      publicUrl: `/api/media/${input.key}`,
      provider: "local" as const,
    };
  }

  async read(key: string): Promise<Buffer | null> {
    return this.files.get(key) ?? null;
  }

  async delete(key: string): Promise<void> {
    this.files.delete(key);
  }
  async getSignedUrl(key: string): Promise<string> {
    return `https://r2.example.com/${key}`;
  }
}

describe("Lead Clean Architecture Use Cases", () => {
  it("creates a lead with normalized Venezuelan WhatsApp number", async () => {
    const repo = new InMemoryLeadRepository();
    const useCase = new CreateLeadUseCase(repo);

    const created = await useCase.execute({
      fullName: "María Pérez",
      businessName: "Panadería Sol",
      businessType: "restaurantes",
      whatsapp: "0412-999-8877",
      hardwareInterest: "newland_n950s",
      utmSource: "instagram",
    });

    expect(created.whatsapp).toBe("584129998877");
    expect(created.status).toBe("nuevo");
    expect(created.externalStatus).toBe("pendiente");
    expect(created.utmSource).toBe("instagram");
  });

  it("rejects invalid lead payloads with ValidationError", async () => {
    const repo = new InMemoryLeadRepository();
    const useCase = new CreateLeadUseCase(repo);

    await expect(
      useCase.execute({
        fullName: "A",
        businessType: "retail",
        whatsapp: "123",
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("merges commercialMetadata and records external API notes on PATCH", async () => {
    const repo = new InMemoryLeadRepository();
    const createUC = new CreateLeadUseCase(repo);
    const updateUC = new UpdateLeadUseCase(repo);

    const lead = await createUC.execute({
      fullName: "Luis Gómez",
      businessType: "retail",
      whatsapp: "04141234567",
      commercialMetadata: { canal: "web" },
    });

    const updated = await updateUC.execute(
      lead.id,
      {
        status: "en_evaluacion_bancaria",
        externalRef: "BANCO-2026-009",
        externalStatus: "en_revision_bancaria",
        commercialMetadata: { banco: "Banesco", modelo: "N950K" },
        note: "Recaudos recibidos para evaluación",
      },
      { name: "Plataforma Bancaria", source: "external_api" },
    );

    expect(updated.status).toBe("en_evaluacion_bancaria");
    expect(updated.externalRef).toBe("BANCO-2026-009");
    expect(updated.commercialMetadata).toEqual({
      canal: "web",
      banco: "Banesco",
      modelo: "N950K",
    });
    expect(updated.notes).toHaveLength(1);
    expect(updated.notes[0].authorSource).toBe("external_api");
  });

  it("throws NotFoundError when updating a missing lead", async () => {
    const repo = new InMemoryLeadRepository();
    const updateUC = new UpdateLeadUseCase(repo);

    await expect(
      updateUC.execute(
        "00000000-0000-4000-8000-999999999999",
        { status: "contactado" },
        { name: "Admin", source: "admin" },
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("validates MIME type and size on lead attachment uploads and exports safe CSV", async () => {
    const repo = new InMemoryLeadRepository();
    const storage = new MemoryStorageService();
    const createUC = new CreateLeadUseCase(repo);
    const attachUC = new AttachLeadFileUseCase(repo, storage);
    const exportUC = new ExportLeadsCsvUseCase(repo);

    const lead = await createUC.execute({
      fullName: "=MaliciousName",
      businessType: "emprendedores_servicios",
      whatsapp: "04241112233",
    });

    await expect(
      attachUC.execute({
        leadId: lead.id,
        fileName: "malware.exe",
        mimeType: "application/x-msdownload",
        buffer: Buffer.from("abc"),
        uploadedBy: "Admin",
      }),
    ).rejects.toBeInstanceOf(ValidationError);

    const att = await attachUC.execute({
      leadId: lead.id,
      fileName: "rif comercio.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 sample"),
      uploadedBy: "Admin",
    });

    expect(att.storageKey).toContain(`leads/${lead.id}/`);
    expect(storage.uploadedKeys).toHaveLength(1);

    const csv = await exportUC.execute();
    expect(csv).toContain("'=MaliciousName");

    const downloadUC = new GetLeadAttachmentDownloadUseCase(repo, storage);
    const downloaded = await downloadUC.execute(lead.id, att.id);
    expect(downloaded.mode).toBe("buffer");
    if (downloaded.mode === "buffer") {
      expect(downloaded.buffer.toString("utf8")).toBe("%PDF-1.4 sample");
    }

    await expect(
      downloadUC.execute("00000000-0000-4000-8000-999999999999", att.id),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("blocks mass assignment of external/commercial fields on executePublic", async () => {
    const repo = new InMemoryLeadRepository();
    const createUC = new CreateLeadUseCase(repo);

    const created = await createUC.executePublic({
      fullName: "Public Lead",
      businessType: "retail",
      whatsapp: "04125551234",
      externalStatus: "aprobado_terminal",
      externalRef: "FORGED-BANK-999",
      commercialMetadata: { forged: true },
    });

    expect(created.externalStatus).toBe("pendiente");
    expect(created.externalRef).toBeNull();
    expect(created.commercialMetadata).toEqual({});
    expect(created.source).toBe("web_landing");
  });

  it("replaces commercialMetadata keys when commercialMetadataMode is 'replace'", async () => {
    const repo = new InMemoryLeadRepository();
    const createUC = new CreateLeadUseCase(repo);
    const updateUC = new UpdateLeadUseCase(repo);

    const lead = await createUC.execute({
      fullName: "Admin Replace Test",
      businessType: "retail",
      whatsapp: "04145551234",
      commercialMetadata: { keep: 1, obsolete: 2 },
    });

    const replaced = await updateUC.execute(
      lead.id,
      {
        commercialMetadata: { keep: 1 },
        commercialMetadataMode: "replace",
      },
      { name: "Admin", source: "admin" },
    );

    expect(replaced.commercialMetadata).toEqual({ keep: 1 });
  });

  it("maps public multi-step acquisition wizard (POS + Mercantil + N950S) safely without exposing mass assignment", async () => {
    const repo = new InMemoryLeadRepository();
    const createUC = new CreateLeadUseCase(repo);

    const created = await createUC.executePublic({
      whatsapp: "0412-888-7766",
      acquisition: {
        wantsPosTerminal: true,
        bank: "mercantil",
        newlandModel: "newland_n950s",
      },
      source: "web_acquisition_wizard",
      externalStatus: "aprobado_terminal",
      externalRef: "FORGED",
      commercialMetadata: { hacked: true },
    });

    expect(created.fullName).toBe("Interesado VALA POS");
    expect(created.whatsapp).toBe("584128887766");
    expect(created.hardwareInterest).toBe("newland_n950s");
    expect(created.externalStatus).toBe("pendiente");
    expect(created.externalRef).toBeNull();
    expect(created.commercialMetadata).toEqual({
      acquisition: {
        wantsPosTerminal: true,
        modality: "smart_pos",
        bank: "mercantil",
        newlandModel: "newland_n950s",
        summary: "Terminal Smart POS · Mercantil · Newland N950S",
      },
    });
  });

  it("maps public multi-step acquisition wizard (No POS -> Android tablet/phone) cleanly", async () => {
    const repo = new InMemoryLeadRepository();
    const createUC = new CreateLeadUseCase(repo);

    const created = await createUC.executePublic({
      fullName: "Pedro Ruiz",
      whatsapp: "04241112233",
      acquisition: {
        wantsPosTerminal: false,
        bank: "provincial",
        newlandModel: "newland_n750",
      },
      source: "web_acquisition_wizard",
    });

    expect(created.fullName).toBe("Pedro Ruiz");
    expect(created.hardwareInterest).toBe("app_android");
    expect(created.commercialMetadata).toEqual({
      acquisition: {
        wantsPosTerminal: false,
        modality: "android_tablet_phone",
        bank: null,
        newlandModel: null,
        summary: "App VALA POS en tablet o smartphone Android propio",
      },
    });
  });
});
