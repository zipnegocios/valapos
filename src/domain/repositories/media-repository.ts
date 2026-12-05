import type { MediaAsset, MediaSlotKey } from "../entities/media-asset";

export interface UpsertMediaAssetInput {
  slot: MediaSlotKey;
  title: string;
  altText: string;
  mimeType: string;
  storageKey: string;
  publicUrl: string;
  sizeBytes: number;
}

export interface IMediaRepository {
  listAll(): Promise<MediaAsset[]>;
  findBySlot(slot: MediaSlotKey): Promise<MediaAsset | null>;
  upsert(input: UpsertMediaAssetInput): Promise<MediaAsset>;
  deleteBySlot(slot: MediaSlotKey): Promise<MediaAsset | null>;
}
