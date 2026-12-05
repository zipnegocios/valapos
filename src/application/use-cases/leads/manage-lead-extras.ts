import { addLeadNoteSchema, listLeadsFilterSchema } from "@/application/dto/lead-dto";
import { ALLOWED_ATTACHMENT_MIME_TYPES, MAX_ATTACHMENT_BYTES } from "@/application/dto/media-dto";
import {
  BUSINESS_TYPE_LABELS,
  EXTERNAL_STATUS_LABELS,
  HARDWARE_INTEREST_LABELS,
  LEAD_STATUS_LABELS,
  type LeadAttachment,
  type LeadNote,
  type LeadStats,
} from "@/domain/entities/lead";
import { NotFoundError, ValidationError } from "@/domain/errors/domain-error";
import type { ILeadRepository } from "@/domain/repositories/lead-repository";
import type { IStorageService } from "@/domain/repositories/storage-service";
import { escapeCsvCell } from "@/domain/services/currency";

function sanitizeFileName(raw: string, fallback = "documento"): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 120);
  return cleaned || fallback;
}

export class AddLeadNoteUseCase {
  constructor(private readonly leadRepo: ILeadRepository) {}

  async execute(
    leadId: string,
    rawInput: unknown,
    actor: { name: string; source: "admin" | "external_api" },
  ): Promise<LeadNote> {
    const parsed = addLeadNoteSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("La nota no es válida", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const existing = await this.leadRepo.findById(leadId);
    if (!existing) {
      throw new NotFoundError("Lead no encontrado");
    }

    return this.leadRepo.addNote({
      leadId,
      authorName: actor.name,
      authorSource: actor.source,
      content: parsed.data.content,
    });
  }
}

export class AttachLeadFileUseCase {
  constructor(
    private readonly leadRepo: ILeadRepository,
    private readonly storage: IStorageService,
  ) {}

  async execute(input: {
    leadId: string;
    fileName: string;
    mimeType: string;
    buffer: Buffer;
    uploadedBy: string;
  }): Promise<LeadAttachment> {
    const existing = await this.leadRepo.findById(input.leadId);
    if (!existing) {
      throw new NotFoundError("Lead no encontrado");
    }

    if (
      !ALLOWED_ATTACHMENT_MIME_TYPES.includes(
        input.mimeType as (typeof ALLOWED_ATTACHMENT_MIME_TYPES)[number],
      )
    ) {
      throw new ValidationError(
        "Tipo de archivo no permitido. Usa PNG, JPG, WebP, PDF, CSV, XLSX o DOCX.",
      );
    }

    if (input.buffer.byteLength === 0 || input.buffer.byteLength > MAX_ATTACHMENT_BYTES) {
      throw new ValidationError("El archivo debe pesar entre 1 byte y 10 MB.");
    }

    const safeFileName = sanitizeFileName(input.fileName, "documento");
    const key = `leads/${input.leadId}/${Date.now()}-${safeFileName}`;

    const uploaded = await this.storage.upload({
      key,
      body: input.buffer,
      contentType: input.mimeType,
    });

    try {
      return await this.leadRepo.addAttachment({
        leadId: input.leadId,
        fileName: input.fileName.slice(0, 200),
        mimeType: input.mimeType,
        sizeBytes: input.buffer.byteLength,
        storageKey: uploaded.storageKey,
        publicUrl: uploaded.publicUrl,
        uploadedBy: input.uploadedBy,
      });
    } catch (error) {
      await this.storage.delete(uploaded.storageKey).catch(() => undefined);
      throw error;
    }
  }
}

export class GetLeadAttachmentDownloadUseCase {
  constructor(
    private readonly leadRepo: ILeadRepository,
    private readonly storage: IStorageService,
  ) {}

  async execute(
    leadId: string,
    attachmentId: string,
  ): Promise<
    | { mode: "redirect"; url: string }
    | { mode: "buffer"; buffer: Buffer; mimeType: string; fileName: string }
  > {
    const attachment = await this.leadRepo.findAttachmentById(attachmentId);
    if (!attachment || attachment.leadId !== leadId) {
      throw new NotFoundError("Adjunto no encontrado");
    }

    if (this.storage.provider === "r2") {
      const signedUrl = await this.storage.getSignedUrl(attachment.storageKey, 300);
      return { mode: "redirect", url: signedUrl };
    }

    if (!this.storage.read) {
      throw new NotFoundError("Almacenamiento local no disponible");
    }

    const buffer = await this.storage.read(attachment.storageKey);
    if (!buffer) {
      throw new NotFoundError("Archivo adjunto no encontrado en almacenamiento");
    }

    return {
      mode: "buffer",
      buffer,
      mimeType: attachment.mimeType,
      fileName: attachment.fileName,
    };
  }
}

export class DeleteLeadAttachmentUseCase {
  constructor(
    private readonly leadRepo: ILeadRepository,
    private readonly storage: IStorageService,
  ) {}

  async execute(leadId: string, attachmentId: string): Promise<void> {
    const attachment = await this.leadRepo.findAttachmentById(attachmentId);
    if (!attachment || attachment.leadId !== leadId) {
      throw new NotFoundError("Adjunto no encontrado");
    }

    await this.storage.delete(attachment.storageKey).catch(() => undefined);
    await this.leadRepo.deleteAttachment(attachmentId);
  }
}

export class GetLeadStatsUseCase {
  constructor(private readonly leadRepo: ILeadRepository) {}

  async execute(): Promise<LeadStats> {
    return this.leadRepo.getStats();
  }
}

export class ExportLeadsCsvUseCase {
  constructor(private readonly leadRepo: ILeadRepository) {}

  async execute(rawFilters: Record<string, unknown> = {}): Promise<string> {
    const parsed = listLeadsFilterSchema.safeParse({
      ...rawFilters,
      page: 1,
      limit: 100,
    });

    const filters = parsed.success
      ? {
          status: parsed.data.status,
          externalStatus: parsed.data.externalStatus,
          businessType: parsed.data.businessType,
          search: parsed.data.search || undefined,
        }
      : {};

    const result = await this.leadRepo.list({
      ...filters,
      page: 1,
      limit: 5000,
    });
    const headers = [
      "ID",
      "Fecha",
      "Nombre",
      "Comercio",
      "Tipo de Negocio",
      "WhatsApp",
      "Correo",
      "Ciudad",
      "Interés Hardware",
      "Estado Interno",
      "Estado Comercial Externo",
      "Ref Externa",
      "Origen",
      "UTM Source",
      "UTM Campaign",
      "Mensaje",
    ];

    const rows = result.items.map((lead) =>
      [
        lead.id,
        lead.createdAt.toISOString(),
        lead.fullName,
        lead.businessName ?? "",
        BUSINESS_TYPE_LABELS[lead.businessType],
        lead.whatsapp,
        lead.email ?? "",
        lead.city ?? "",
        HARDWARE_INTEREST_LABELS[lead.hardwareInterest],
        LEAD_STATUS_LABELS[lead.status],
        EXTERNAL_STATUS_LABELS[lead.externalStatus],
        lead.externalRef ?? "",
        lead.source,
        lead.utmSource ?? "",
        lead.utmCampaign ?? "",
        lead.message ?? "",
      ]
        .map(escapeCsvCell)
        .join(","),
    );

    return [headers.join(","), ...rows].join("\r\n");
  }
}
