import { z } from "zod";
import { BUSINESS_TYPES } from "@/domain/entities/lead";
import { TESTIMONIAL_STATUSES } from "@/domain/entities/testimonial";

export const createTestimonialSchema = z.object({
  authorName: z.string().trim().min(2).max(100),
  businessName: z.string().trim().min(2).max(120),
  businessType: z.enum(BUSINESS_TYPES),
  city: z.string().trim().min(2).max(80),
  quote: z.string().trim().min(10).max(600),
  avatarUrl: z.string().trim().url().max(500).optional().nullable(),
  status: z.enum(TESTIMONIAL_STATUSES).optional().default("draft"),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const updateTestimonialSchema = createTestimonialSchema.partial();

export const updateSiteSettingsSchema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .min(7)
    .max(25)
    .refine((v) => v.replace(/\D/g, "").length >= 7, "Número WhatsApp inválido")
    .optional(),
  whatsappDefaultMessage: z.string().trim().min(5).max(300).optional(),
  bcvReferenceRate: z.coerce.number().positive("La tasa debe ser mayor a 0").max(100000).optional(),
  companyLegalName: z.string().trim().min(2).max(160).optional(),
  supportEmail: z.string().trim().email().max(160).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Correo inválido"),
  password: z.string().min(6, "Contraseña requerida"),
});
