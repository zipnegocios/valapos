import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const leadsTable = pgTable(
  "leads",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    fullName: varchar("full_name", { length: 120 }).notNull(),
    businessName: varchar("business_name", { length: 140 }),
    businessType: varchar("business_type", { length: 48 }).notNull(),
    whatsapp: varchar("whatsapp", { length: 32 }).notNull(),
    email: varchar("email", { length: 160 }),
    city: varchar("city", { length: 100 }),
    hardwareInterest: varchar("hardware_interest", { length: 40 })
      .notNull()
      .default("por_definir"),
    message: text("message"),
    status: varchar("status", { length: 40 }).notNull().default("nuevo"),
    source: varchar("source", { length: 80 }).notNull().default("web_landing"),
    utmSource: varchar("utm_source", { length: 100 }),
    utmMedium: varchar("utm_medium", { length: 100 }),
    utmCampaign: varchar("utm_campaign", { length: 100 }),
    externalRef: varchar("external_ref", { length: 120 }),
    externalStatus: varchar("external_status", { length: 48 })
      .notNull()
      .default("pendiente"),
    commercialMetadata: jsonb("commercial_metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("leads_status_idx").on(table.status),
    index("leads_external_status_idx").on(table.externalStatus),
    index("leads_business_type_idx").on(table.businessType),
    index("leads_external_ref_idx").on(table.externalRef),
    index("leads_created_at_idx").on(table.createdAt),
  ],
);

export const leadNotesTable = pgTable(
  "lead_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leadsTable.id, { onDelete: "cascade" }),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    authorSource: varchar("author_source", { length: 24 }).notNull().default("admin"),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("lead_notes_lead_id_idx").on(table.leadId)],
);

export const leadAttachmentsTable = pgTable(
  "lead_attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leadsTable.id, { onDelete: "cascade" }),
    fileName: varchar("file_name", { length: 220 }).notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    storageKey: varchar("storage_key", { length: 400 }).notNull(),
    publicUrl: text("public_url").notNull(),
    uploadedBy: varchar("uploaded_by", { length: 120 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("lead_attachments_lead_id_idx").on(table.leadId)],
);

export const mediaAssetsTable = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  slot: varchar("slot", { length: 80 }).notNull().unique(),
  title: varchar("title", { length: 160 }).notNull(),
  altText: varchar("alt_text", { length: 300 }).notNull(),
  mimeType: varchar("mime_type", { length: 120 }).notNull(),
  storageKey: varchar("storage_key", { length: 400 }).notNull(),
  publicUrl: text("public_url").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const testimonialsTable = pgTable("testimonials", {
  id: uuid("id").defaultRandom().primaryKey(),
  authorName: varchar("author_name", { length: 100 }).notNull(),
  businessName: varchar("business_name", { length: 120 }).notNull(),
  businessType: varchar("business_type", { length: 48 }).notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  quote: text("quote").notNull(),
  avatarUrl: text("avatar_url"),
  status: varchar("status", { length: 24 }).notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const siteSettingsTable = pgTable("site_settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminUsersTable = pgTable("admin_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  role: varchar("role", { length: 24 }).notNull().default("admin"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminSessionsTable = pgTable(
  "admin_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => adminUsersTable.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("admin_sessions_user_id_idx").on(table.userId)],
);

export const apiKeysTable = pgTable("api_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  keyHash: varchar("key_hash", { length: 128 }).notNull().unique(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
