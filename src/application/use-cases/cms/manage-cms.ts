import {
  createTestimonialSchema,
  updateSiteSettingsSchema,
  updateTestimonialSchema,
} from "@/application/dto/cms-dto";
import { getCaracasDateKey } from "@/application/use-cases/cms/sync-bcv-rate";
import type { SiteSettingsMap } from "@/domain/entities/site-setting";
import type { Testimonial } from "@/domain/entities/testimonial";
import { NotFoundError, ValidationError } from "@/domain/errors/domain-error";
import type { ISiteSettingRepository } from "@/domain/repositories/setting-repository";
import type { ITestimonialRepository } from "@/domain/repositories/testimonial-repository";
import { normalizeWhatsappNumber } from "@/domain/services/currency";

export class ListTestimonialsUseCase {
  constructor(private readonly testimonialRepo: ITestimonialRepository) {}

  async execute(onlyPublished = false): Promise<Testimonial[]> {
    return this.testimonialRepo.list(onlyPublished);
  }
}

export class CreateTestimonialUseCase {
  constructor(private readonly testimonialRepo: ITestimonialRepository) {}

  async execute(rawInput: unknown): Promise<Testimonial> {
    const parsed = createTestimonialSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("Datos del testimonio inválidos", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }
    return this.testimonialRepo.create(parsed.data);
  }
}

export class UpdateTestimonialUseCase {
  constructor(private readonly testimonialRepo: ITestimonialRepository) {}

  async execute(id: string, rawInput: unknown): Promise<Testimonial> {
    const parsed = updateTestimonialSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("Datos del testimonio inválidos", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }
    const updated = await this.testimonialRepo.update(id, parsed.data);
    if (!updated) {
      throw new NotFoundError("Testimonio no encontrado");
    }
    return updated;
  }
}

export class DeleteTestimonialUseCase {
  constructor(private readonly testimonialRepo: ITestimonialRepository) {}

  async execute(id: string): Promise<void> {
    const deleted = await this.testimonialRepo.delete(id);
    if (!deleted) {
      throw new NotFoundError("Testimonio no encontrado");
    }
  }
}

export class GetSiteSettingsUseCase {
  constructor(private readonly settingRepo: ISiteSettingRepository) {}

  async execute(): Promise<SiteSettingsMap> {
    return this.settingRepo.getAll();
  }
}

export class UpdateSiteSettingsUseCase {
  constructor(
    private readonly settingRepo: ISiteSettingRepository,
    private readonly onBcvRateManualOverride?: () => void,
  ) {}

  async execute(rawInput: unknown): Promise<SiteSettingsMap> {
    const parsed = updateSiteSettingsSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("Configuración inválida", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const payload: Partial<SiteSettingsMap> = { ...parsed.data };
    if (payload.whatsappNumber) {
      payload.whatsappNumber = normalizeWhatsappNumber(payload.whatsappNumber);
    }

    // Only mark manual override if the admin actually changed the BCV rate
    if (payload.bcvReferenceRate !== undefined) {
      const current = await this.settingRepo.getAll();
      if (Math.abs(current.bcvReferenceRate - payload.bcvReferenceRate) > 0.0001) {
        payload.bcvRateSource = "manual";
        payload.bcvRateSyncedDay = getCaracasDateKey();
        payload.bcvRateUpdatedAt = new Date().toISOString();
        this.onBcvRateManualOverride?.();
      } else {
        delete payload.bcvReferenceRate;
      }
    }

    return this.settingRepo.updateMany(payload);
  }
}
