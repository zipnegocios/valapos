import { updateLeadSchema } from "@/application/dto/lead-dto";
import type { LeadDetail } from "@/domain/entities/lead";
import { NotFoundError, ValidationError } from "@/domain/errors/domain-error";
import type { ILeadRepository } from "@/domain/repositories/lead-repository";
import { normalizeWhatsappNumber } from "@/domain/services/currency";

export class UpdateLeadUseCase {
  constructor(private readonly leadRepo: ILeadRepository) {}

  async execute(
    leadId: string,
    rawInput: unknown,
    actor: { name: string; source: "admin" | "external_api" },
  ): Promise<LeadDetail> {
    const parsed = updateLeadSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("Datos de actualización inválidos", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const existing = await this.leadRepo.findById(leadId);
    if (!existing) {
      throw new NotFoundError("Lead no encontrado");
    }

    const data = parsed.data;
    const mode = data.commercialMetadataMode ?? "merge";
    const mergedMetadata =
      data.commercialMetadata !== undefined
        ? mode === "replace"
          ? data.commercialMetadata
          : { ...existing.commercialMetadata, ...data.commercialMetadata }
        : undefined;

    await this.leadRepo.update(leadId, {
      fullName: data.fullName,
      businessName: data.businessName,
      businessType: data.businessType,
      whatsapp: data.whatsapp ? normalizeWhatsappNumber(data.whatsapp) : undefined,
      email: data.email,
      city: data.city,
      hardwareInterest: data.hardwareInterest,
      message: data.message,
      status: data.status,
      externalRef: data.externalRef,
      externalStatus: data.externalStatus,
      commercialMetadata: mergedMetadata,
    });

    if (data.note) {
      await this.leadRepo.addNote({
        leadId,
        authorName: data.noteAuthor ?? actor.name,
        authorSource: actor.source,
        content: data.note,
      });
    }

    const updated = await this.leadRepo.findDetailById(leadId);
    if (!updated) {
      throw new NotFoundError("Lead no encontrado tras actualizar");
    }
    return updated;
  }
}
