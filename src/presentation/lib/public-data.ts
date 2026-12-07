import {
  MEDIA_SLOT_DEFINITIONS,
  type MediaSlotKey,
  type ResolvedMediaSlot,
} from "@/domain/entities/media-asset";
import { DEFAULT_SITE_SETTINGS, type SiteSettingsMap } from "@/domain/entities/site-setting";
import type { Testimonial } from "@/domain/entities/testimonial";
import { getContainer } from "@/infrastructure/container";

export interface PublicSiteData {
  settings: SiteSettingsMap;
  mediaBySlot: Record<MediaSlotKey, ResolvedMediaSlot>;
  testimonials: Testimonial[];
}

function buildDefaultMediaMap(): Record<MediaSlotKey, ResolvedMediaSlot> {
  return Object.fromEntries(
    MEDIA_SLOT_DEFINITIONS.map((def) => [
      def.slot,
      {
        slot: def.slot,
        label: def.label,
        section: def.section,
        recommendedRatio: def.recommendedRatio,
        url: def.defaultUrl,
        altText: def.defaultAlt,
        mimeType: def.defaultUrl ? "image/jpeg" : null,
        isCustom: false,
        assetId: null,
        updatedAt: null,
      },
    ]),
  ) as Record<MediaSlotKey, ResolvedMediaSlot>;
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const defaultMedia = buildDefaultMediaMap();
  const container = getContainer();

  let baseSettings: SiteSettingsMap = { ...DEFAULT_SITE_SETTINGS };
  let mediaBySlot: Record<MediaSlotKey, ResolvedMediaSlot> = defaultMedia;
  let testimonials: Testimonial[] = [];

  try {
    const [settings, slots, publishedTestimonials] = await Promise.all([
      container.useCases.getSiteSettings.execute(),
      container.useCases.listMediaSlots.execute(),
      container.useCases.listTestimonials.execute(true),
    ]);

    baseSettings = settings;
    mediaBySlot = Object.fromEntries(
      slots.map((s) => [s.slot, s]),
    ) as Record<MediaSlotKey, ResolvedMediaSlot>;
    testimonials = publishedTestimonials;
  } catch {
    // Graceful fallback when PostgreSQL is unavailable (e.g., build time or offline preview)
  }

  // Always ensure daily official BCV rate from DolarAPI (cached once per America/Caracas day)
  const bcvQuote = await container.useCases.syncDailyBcvRate.execute({
    existingSettings: baseSettings,
  });

  const settings: SiteSettingsMap = {
    ...baseSettings,
    bcvReferenceRate: bcvQuote.rate,
    bcvEuroReferenceRate: bcvQuote.euroRate,
    bcvRateUpdatedAt: bcvQuote.updatedAt,
    bcvRateSyncedDay: bcvQuote.syncedDay,
    bcvRateSource: bcvQuote.source,
  };

  return {
    settings,
    mediaBySlot,
    testimonials,
  };
}
