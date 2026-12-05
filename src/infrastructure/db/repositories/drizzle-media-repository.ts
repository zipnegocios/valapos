import { eq } from "drizzle-orm";
import type { MediaAsset, MediaSlotKey } from "@/domain/entities/media-asset";
import type {
  IMediaRepository,
  UpsertMediaAssetInput,
} from "@/domain/repositories/media-repository";
import { db } from "../index";
import { mediaAssetsTable } from "../schema";

function mapRow(row: typeof mediaAssetsTable.$inferSelect): MediaAsset {
  return {
    id: row.id,
    slot: row.slot as MediaSlotKey,
    title: row.title,
    altText: row.altText,
    mimeType: row.mimeType,
    storageKey: row.storageKey,
    publicUrl: row.publicUrl,
    sizeBytes: row.sizeBytes,
    updatedAt: row.updatedAt,
  };
}

export class DrizzleMediaRepository implements IMediaRepository {
  async listAll(): Promise<MediaAsset[]> {
    const rows = await db.select().from(mediaAssetsTable);
    return rows.map(mapRow);
  }

  async findBySlot(slot: MediaSlotKey): Promise<MediaAsset | null> {
    const [row] = await db
      .select()
      .from(mediaAssetsTable)
      .where(eq(mediaAssetsTable.slot, slot))
      .limit(1);
    return row ? mapRow(row) : null;
  }

  async upsert(input: UpsertMediaAssetInput): Promise<MediaAsset> {
    const [row] = await db
      .insert(mediaAssetsTable)
      .values({
        slot: input.slot,
        title: input.title,
        altText: input.altText,
        mimeType: input.mimeType,
        storageKey: input.storageKey,
        publicUrl: input.publicUrl,
        sizeBytes: input.sizeBytes,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: mediaAssetsTable.slot,
        set: {
          title: input.title,
          altText: input.altText,
          mimeType: input.mimeType,
          storageKey: input.storageKey,
          publicUrl: input.publicUrl,
          sizeBytes: input.sizeBytes,
          updatedAt: new Date(),
        },
      })
      .returning();

    return mapRow(row);
  }

  async deleteBySlot(slot: MediaSlotKey): Promise<MediaAsset | null> {
    const [row] = await db
      .delete(mediaAssetsTable)
      .where(eq(mediaAssetsTable.slot, slot))
      .returning();
    return row ? mapRow(row) : null;
  }
}
