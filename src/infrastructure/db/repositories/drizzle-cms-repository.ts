import { asc, desc, eq } from "drizzle-orm";
import type { BusinessType } from "@/domain/entities/lead";
import {
  DEFAULT_SITE_SETTINGS,
  type BcvRateSource,
  type SiteSettingsMap,
} from "@/domain/entities/site-setting";
import type { Testimonial, TestimonialStatus } from "@/domain/entities/testimonial";
import type { ISiteSettingRepository } from "@/domain/repositories/setting-repository";
import type {
  CreateTestimonialInput,
  ITestimonialRepository,
  UpdateTestimonialInput,
} from "@/domain/repositories/testimonial-repository";
import { db } from "../index";
import { siteSettingsTable, testimonialsTable } from "../schema";

function mapTestimonial(row: typeof testimonialsTable.$inferSelect): Testimonial {
  return {
    id: row.id,
    authorName: row.authorName,
    businessName: row.businessName,
    businessType: row.businessType as BusinessType,
    city: row.city,
    quote: row.quote,
    avatarUrl: row.avatarUrl,
    status: row.status as TestimonialStatus,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class DrizzleTestimonialRepository implements ITestimonialRepository {
  async list(onlyPublished = false): Promise<Testimonial[]> {
    const rows = onlyPublished
      ? await db
          .select()
          .from(testimonialsTable)
          .where(eq(testimonialsTable.status, "published"))
          .orderBy(asc(testimonialsTable.sortOrder), desc(testimonialsTable.createdAt))
      : await db
          .select()
          .from(testimonialsTable)
          .orderBy(asc(testimonialsTable.sortOrder), desc(testimonialsTable.createdAt));

    return rows.map(mapTestimonial);
  }

  async findById(id: string): Promise<Testimonial | null> {
    const [row] = await db
      .select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, id))
      .limit(1);
    return row ? mapTestimonial(row) : null;
  }

  async create(input: CreateTestimonialInput): Promise<Testimonial> {
    const [row] = await db
      .insert(testimonialsTable)
      .values({
        authorName: input.authorName,
        businessName: input.businessName,
        businessType: input.businessType,
        city: input.city,
        quote: input.quote,
        avatarUrl: input.avatarUrl ?? null,
        status: input.status ?? "draft",
        sortOrder: input.sortOrder ?? 0,
      })
      .returning();
    return mapTestimonial(row);
  }

  async update(id: string, input: UpdateTestimonialInput): Promise<Testimonial | null> {
    const payload: Partial<typeof testimonialsTable.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (input.authorName !== undefined) payload.authorName = input.authorName;
    if (input.businessName !== undefined) payload.businessName = input.businessName;
    if (input.businessType !== undefined) payload.businessType = input.businessType;
    if (input.city !== undefined) payload.city = input.city;
    if (input.quote !== undefined) payload.quote = input.quote;
    if (input.avatarUrl !== undefined) payload.avatarUrl = input.avatarUrl;
    if (input.status !== undefined) payload.status = input.status;
    if (input.sortOrder !== undefined) payload.sortOrder = input.sortOrder;

    const [row] = await db
      .update(testimonialsTable)
      .set(payload)
      .where(eq(testimonialsTable.id, id))
      .returning();
    return row ? mapTestimonial(row) : null;
  }

  async delete(id: string): Promise<boolean> {
    const rows = await db
      .delete(testimonialsTable)
      .where(eq(testimonialsTable.id, id))
      .returning({ id: testimonialsTable.id });
    return rows.length > 0;
  }
}

export class DrizzleSiteSettingRepository implements ISiteSettingRepository {
  async getAll(): Promise<SiteSettingsMap> {
    const rows = await db.select().from(siteSettingsTable);
    const map = new Map(rows.map((r) => [r.key, r.value]));

    const parsedRate = Number(map.get("bcvReferenceRate"));
    const parsedEuroRate = Number(map.get("bcvEuroReferenceRate"));
    const rawSource = map.get("bcvRateSource");
    const bcvRateSource: BcvRateSource =
      rawSource === "dolarapi_bcv" || rawSource === "manual" || rawSource === "fallback"
        ? rawSource
        : DEFAULT_SITE_SETTINGS.bcvRateSource;

    return {
      whatsappNumber: map.get("whatsappNumber") ?? DEFAULT_SITE_SETTINGS.whatsappNumber,
      whatsappDefaultMessage:
        map.get("whatsappDefaultMessage") ?? DEFAULT_SITE_SETTINGS.whatsappDefaultMessage,
      bcvReferenceRate:
        Number.isFinite(parsedRate) && parsedRate > 0
          ? parsedRate
          : DEFAULT_SITE_SETTINGS.bcvReferenceRate,
      bcvEuroReferenceRate:
        Number.isFinite(parsedEuroRate) && parsedEuroRate > 0 ? parsedEuroRate : null,
      bcvRateUpdatedAt: map.get("bcvRateUpdatedAt") || null,
      bcvRateSyncedDay: map.get("bcvRateSyncedDay") || null,
      bcvRateSource,
      companyLegalName: map.get("companyLegalName") ?? DEFAULT_SITE_SETTINGS.companyLegalName,
      supportEmail: map.get("supportEmail") ?? DEFAULT_SITE_SETTINGS.supportEmail,
    };
  }

  async updateMany(partial: Partial<SiteSettingsMap>): Promise<SiteSettingsMap> {
    const entries: Array<[string, string]> = [];
    if (partial.whatsappNumber !== undefined)
      entries.push(["whatsappNumber", partial.whatsappNumber]);
    if (partial.whatsappDefaultMessage !== undefined)
      entries.push(["whatsappDefaultMessage", partial.whatsappDefaultMessage]);
    if (partial.bcvReferenceRate !== undefined)
      entries.push(["bcvReferenceRate", String(partial.bcvReferenceRate)]);
    if (partial.bcvEuroReferenceRate !== undefined)
      entries.push([
        "bcvEuroReferenceRate",
        partial.bcvEuroReferenceRate !== null ? String(partial.bcvEuroReferenceRate) : "",
      ]);
    if (partial.bcvRateUpdatedAt !== undefined)
      entries.push(["bcvRateUpdatedAt", partial.bcvRateUpdatedAt ?? ""]);
    if (partial.bcvRateSyncedDay !== undefined)
      entries.push(["bcvRateSyncedDay", partial.bcvRateSyncedDay ?? ""]);
    if (partial.bcvRateSource !== undefined)
      entries.push(["bcvRateSource", partial.bcvRateSource]);
    if (partial.companyLegalName !== undefined)
      entries.push(["companyLegalName", partial.companyLegalName]);
    if (partial.supportEmail !== undefined)
      entries.push(["supportEmail", partial.supportEmail]);

    for (const [key, value] of entries) {
      await db
        .insert(siteSettingsTable)
        .values({ key, value, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettingsTable.key,
          set: { value, updatedAt: new Date() },
        });
    }

    return this.getAll();
  }
}
