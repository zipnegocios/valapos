import { z } from "zod";
import { MEDIA_SLOT_KEYS } from "@/domain/entities/media-asset";

export const mediaSlotSchema = z.enum(MEDIA_SLOT_KEYS as [string, ...string[]]);

export const uploadMediaMetaSchema = z.object({
  slot: mediaSlotSchema,
  title: z.string().trim().min(1).max(160).optional(),
  altText: z.string().trim().min(1).max(300).optional(),
});

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
] as const;

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
  "text/csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const MAX_MEDIA_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB
