import { createLeadSchema, publicCreateLeadSchema } from "@/application/dto/lead-dto";
import {
  formatAcquisitionSummary,
  mapAcquisitionToHardwareInterest,
} from "@/domain/data/acquisition-flow";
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

    // Strictly construct safe public acquisition metadata (never accept raw commercialMetadata)
    const acquisition = data.acquisition;
    const resolvedHardware = acquisition
      ? mapAcquisitionToHardwareInterest(acquisition)
      : data.hardwareInterest;

    const commercialMetadata: Record<string, unknown> = {};
    if (acquisition) {
      commercialMetadata.acquisition = {
        wantsPosTerminal: acquisition.wantsPosTerminal,
        modality: acquisition.wantsPosTerminal ? "smart_pos" : "android_tablet_phone",
        bank: acquisition.wantsPosTerminal ? (acquisition.bank ?? null) : null,
        newlandModel: acquisition.wantsPosTerminal
          ? (acquisition.newlandModel ?? null)
          : null,
        summary: formatAcquisitionSummary(acquisition),
      };
    }
    if (data.demoAccessRequested || data.source === "web_demo_request") {
      commercialMetadata.demoAccess = {
        authorized: false,
        revoked: false,
        requestedAt: new Date().toISOString(),
      };
    }

    return this.leadRepo.create({
      fullName: data.fullName,
      businessName: data.businessName ?? null,
      businessType: data.businessType,
      whatsapp: normalizedWhatsapp,
      email: data.email ?? null,
      city: data.city ?? null,
      hardwareInterest: resolvedHardware,
      message: data.message ?? null,
      source: data.source,
      utmSource: data.utmSource ?? null,
      utmMedium: data.utmMedium ?? null,
      utmCampaign: data.utmCampaign ?? null,
      externalRef: null,
      externalStatus: "pendiente",
      commercialMetadata,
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
