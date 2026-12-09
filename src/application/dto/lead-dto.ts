import { z } from "zod";
import {
  ACQUISITION_BANK_IDS,
  ACQUISITION_NEWLAND_MODEL_IDS,
} from "@/domain/data/acquisition-flow";
import {
  BUSINESS_TYPES,
  EXTERNAL_APPROVAL_STATUSES,
  HARDWARE_INTERESTS,
  LEAD_STATUSES,
} from "@/domain/entities/lead";

const whatsappSchema = z
  .string()
  .trim()
  .min(7, "Ingresa un número de WhatsApp válido")
  .max(25, "Número demasiado largo")
  .refine((v) => v.replace(/\D/g, "").length >= 7, {
    message: "El WhatsApp debe incluir al menos 7 dígitos",
  });

export const publicAcquisitionSchema = z.object({
  wantsPosTerminal: z.boolean(),
  bank: z.enum(ACQUISITION_BANK_IDS).optional().nullable(),
  newlandModel: z.enum(ACQUISITION_NEWLAND_MODEL_IDS).optional().nullable(),
});

export const publicCreateLeadSchema = z.object({
  fullName: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((val) => {
      if (!val || val.length === 0) return "Interesado VALA POS";
      return val;
    })
    .refine((val) => val.length >= 2, {
      message: "Ingresa al menos 2 caracteres para tu nombre",
    }),
  businessName: z.string().trim().max(140).optional().nullable(),
  businessType: z.enum(BUSINESS_TYPES).optional().default("otro"),
  whatsapp: whatsappSchema,
  email: z
    .string()
    .trim()
    .email("Correo inválido")
    .max(160)
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
  city: z.string().trim().max(100).optional().nullable(),
  hardwareInterest: z.enum(HARDWARE_INTERESTS).optional().default("por_definir"),
  acquisition: publicAcquisitionSchema.optional(),
  demoAccessRequested: z.boolean().optional(),
  message: z.string().trim().max(1200).optional().nullable(),
  source: z
    .enum(["web_landing", "web_simulator", "web_acquisition_wizard", "web_demo_request"])
    .optional()
    .default("web_landing"),
  utmSource: z.string().trim().max(100).optional().nullable(),
  utmMedium: z.string().trim().max(100).optional().nullable(),
  utmCampaign: z.string().trim().max(100).optional().nullable(),
});

export const createLeadSchema = publicCreateLeadSchema.extend({
  source: z.string().trim().max(80).optional().default("web_landing"),
  externalRef: z.string().trim().max(120).optional().nullable(),
  externalStatus: z.enum(EXTERNAL_APPROVAL_STATUSES).optional(),
  commercialMetadata: z.record(z.string(), z.unknown()).optional(),
});

export const updateLeadSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  businessName: z.string().trim().max(140).nullable().optional(),
  businessType: z.enum(BUSINESS_TYPES).optional(),
  whatsapp: whatsappSchema.optional(),
  email: z
    .string()
    .trim()
    .email("Correo inválido")
    .max(160)
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
  city: z.string().trim().max(100).nullable().optional(),
  hardwareInterest: z.enum(HARDWARE_INTERESTS).optional(),
  message: z.string().trim().max(1200).nullable().optional(),
  status: z.enum(LEAD_STATUSES).optional(),
  externalRef: z.string().trim().max(120).nullable().optional(),
  externalStatus: z.enum(EXTERNAL_APPROVAL_STATUSES).optional(),
  commercialMetadata: z.record(z.string(), z.unknown()).optional(),
  commercialMetadataMode: z.enum(["merge", "replace"]).optional(),
  note: z.string().trim().min(1).max(2000).optional(),
  noteAuthor: z.string().trim().min(1).max(100).optional(),
});

export const addLeadNoteSchema = z.object({
  content: z.string().trim().min(1, "La nota no puede estar vacía").max(2000),
});

export const listLeadsFilterSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  externalStatus: z.enum(EXTERNAL_APPROVAL_STATUSES).optional(),
  businessType: z.enum(BUSINESS_TYPES).optional(),
  search: z.string().trim().max(120).optional(),
  updatedSince: z
    .string()
    .datetime({ offset: true })
    .optional()
    .or(z.string().datetime().optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export type CreateLeadDto = z.infer<typeof createLeadSchema>;
export type UpdateLeadDto = z.infer<typeof updateLeadSchema>;
export type ListLeadsFilterDto = z.infer<typeof listLeadsFilterSchema>;
