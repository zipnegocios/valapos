import { createLeadSchema, publicCreateLeadSchema } from "@/application/dto/lead-dto";
import type { Lead } from "@/domain/entities/lead";
import { ValidationError } from "@/domain/errors/domain-error";
import type { ILeadRepository } from "@/domain/repositories/lead-repository";
import { normalizeWhatsappNumber } from "@/domain/services/currency";

export class CreateLeadUseCase {
  constructor(private readonly leadRepo: ILeadRepository) {}

  async executePublic(rawInput: unknown): Promise<Lead> {
    const parsed = publicCreateLeadSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("Datos del lead inválidos", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const normalizedWhatsapp = normalizeWhatsappNumber(data.whatsapp);

    return this.leadRepo.create({
      fullName: data.fullName,
      businessName: data.businessName ?? null,
      businessType: data.businessType,
      whatsapp: normalizedWhatsapp,
      email: data.email ?? null,
      city: data.city ?? null,
      hardwareInterest: data.hardwareInterest,
      message: data.message ?? null,
      source: data.source,
      utmSource: data.utmSource ?? null,
      utmMedium: data.utmMedium ?? null,
      utmCampaign: data.utmCampaign ?? null,
      externalRef: null,
      externalStatus: "pendiente",
      commercialMetadata: {},
    });
  }

  async execute(rawInput: unknown): Promise<Lead> {
    const parsed = createLeadSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("Datos del lead inválidos", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const normalizedWhatsapp = normalizeWhatsappNumber(data.whatsapp);

    return this.leadRepo.create({
      fullName: data.fullName,
      businessName: data.businessName ?? null,
      businessType: data.businessType,
      whatsapp: normalizedWhatsapp,
      email: data.email ?? null,
      city: data.city ?? null,
      hardwareInterest: data.hardwareInterest,
      message: data.message ?? null,
      source: data.source,
      utmSource: data.utmSource ?? null,
      utmMedium: data.utmMedium ?? null,
      utmCampaign: data.utmCampaign ?? null,
      externalRef: data.externalRef ?? null,
      externalStatus: data.externalStatus ?? "pendiente",
      commercialMetadata: data.commercialMetadata ?? {},
    });
  }
}
