import {
  ALLOWED_MEDIA_MIME_TYPES,
  MAX_MEDIA_BYTES,
  uploadMediaMetaSchema,
} from "@/application/dto/media-dto";
import {
  MEDIA_SLOT_DEFINITIONS,
  type MediaAsset,
  type MediaSlotKey,
  type ResolvedMediaSlot,
} from "@/domain/entities/media-asset";
import { NotFoundError, ValidationError } from "@/domain/errors/domain-error";
import type { IMediaRepository } from "@/domain/repositories/media-repository";
import type { IStorageService } from "@/domain/repositories/storage-service";

export class ListMediaSlotsUseCase {
  constructor(private readonly mediaRepo: IMediaRepository) {}

  async execute(): Promise<ResolvedMediaSlot[]> {
    const stored = await this.mediaRepo.listAll();
    const bySlot = new Map(stored.map((item) => [item.slot, item]));

    return MEDIA_SLOT_DEFINITIONS.map((def) => {
      const asset = bySlot.get(def.slot);
      return {
        slot: def.slot,
        label: def.label,
        section: def.section,
        recommendedRatio: def.recommendedRatio,
        url: asset ? asset.publicUrl : def.defaultUrl,
        altText: asset ? asset.altText : def.defaultAlt,
        mimeType: asset ? asset.mimeType : def.defaultUrl ? "image/jpeg" : null,
        isCustom: Boolean(asset),
        assetId: asset?.id ?? null,
        updatedAt: asset?.updatedAt ?? null,
      };
    });
  }
}

export class UpsertMediaSlotUseCase {
  constructor(
    private readonly mediaRepo: IMediaRepository,
    private readonly storage: IStorageService,
  ) {}

  async execute(input: {
    slot: string;
    title?: string;
    altText?: string;
    fileName: string;
    mimeType: string;
    buffer: Buffer;
  }): Promise<MediaAsset> {
    const parsedMeta = uploadMediaMetaSchema.safeParse({
      slot: input.slot,
      title: input.title,
      altText: input.altText,
    });
    if (!parsedMeta.success) {
      throw new ValidationError("Slot multimedia inválido", {
        fieldErrors: parsedMeta.error.flatten().fieldErrors,
      });
    }

    if (
      !ALLOWED_MEDIA_MIME_TYPES.includes(
        input.mimeType as (typeof ALLOWED_MEDIA_MIME_TYPES)[number],
      )
    ) {
      throw new ValidationError(
        "Formato no soportado. Usa PNG, JPG, WebP, SVG, MP4 o WebM.",
      );
    }

    if (input.buffer.byteLength === 0 || input.buffer.byteLength > MAX_MEDIA_BYTES) {
      throw new ValidationError("El archivo multimedia debe pesar entre 1 byte y 15 MB.");
    }

    const slot = parsedMeta.data.slot as MediaSlotKey;
    const def = MEDIA_SLOT_DEFINITIONS.find((d) => d.slot === slot);
    if (!def) {
      throw new NotFoundError("Definición de slot no encontrada");
    }

    const previous = await this.mediaRepo.findBySlot(slot);

    const safeFileName =
      input.fileName
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .replace(/^\.+/, "")
        .slice(0, 120) || `${slot}.bin`;
    const key = `media/${slot}/${Date.now()}-${safeFileName}`;

    const uploaded = await this.storage.upload({
      key,
      body: input.buffer,
      contentType: input.mimeType,
    });

    let saved: MediaAsset;
    try {
      saved = await this.mediaRepo.upsert({
        slot,
        title: parsedMeta.data.title ?? def.label,
        altText: parsedMeta.data.altText ?? def.defaultAlt,
        mimeType: input.mimeType,
        storageKey: uploaded.storageKey,
        publicUrl: uploaded.publicUrl,
        sizeBytes: input.buffer.byteLength,
      });
    } catch (error) {
      await this.storage.delete(uploaded.storageKey).catch(() => undefined);
      throw error;
    }

    if (previous && previous.storageKey !== saved.storageKey) {
      await this.storage.delete(previous.storageKey).catch(() => undefined);
    }

    return saved;
  }
}

export class ResetMediaSlotUseCase {
  constructor(
    private readonly mediaRepo: IMediaRepository,
    private readonly storage: IStorageService,
  ) {}

  async execute(slot: string): Promise<void> {
    const parsed = uploadMediaMetaSchema.safeParse({ slot });
    if (!parsed.success) {
      throw new ValidationError("Slot inválido");
    }
    const deleted = await this.mediaRepo.deleteBySlot(parsed.data.slot as MediaSlotKey);
    if (deleted) {
      await this.storage.delete(deleted.storageKey).catch(() => undefined);
    }
  }
}
