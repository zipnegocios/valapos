import "dotenv/config";
import { eq } from "drizzle-orm";
import { DEFAULT_SITE_SETTINGS } from "@/domain/entities/site-setting";
import { getAppEnv } from "../config/env";
import { CryptoTokenService, hashPassword } from "../security/crypto";
import { db } from "./index";
import { adminUsersTable, apiKeysTable, siteSettingsTable } from "./schema";

async function seed() {
  const env = getAppEnv();
  const adminEmail = (process.env.ADMIN_SEED_EMAIL ?? "admin@valapos.com").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "ValaAdmin2026!ChangeMe";
  const adminName = process.env.ADMIN_SEED_NAME ?? "Administrador VALA";

  const existingAdmin = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    await db.insert(adminUsersTable).values({
      email: adminEmail,
      name: adminName,
      passwordHash: hashPassword(adminPassword),
      role: "admin",
    });
    console.log(`[seed] Admin user created: ${adminEmail}`);
  } else {
    console.log(`[seed] Admin user already exists: ${adminEmail}`);
  }

  const defaultSettings: Record<string, string> = {
    whatsappNumber: env.defaultWhatsappNumber,
    whatsappDefaultMessage: DEFAULT_SITE_SETTINGS.whatsappDefaultMessage,
    bcvReferenceRate: String(env.defaultBcvRate),
    companyLegalName: DEFAULT_SITE_SETTINGS.companyLegalName,
    supportEmail: DEFAULT_SITE_SETTINGS.supportEmail,
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await db
      .insert(siteSettingsTable)
      .values({ key, value })
      .onConflictDoNothing({ target: siteSettingsTable.key });
  }
  console.log("[seed] Default site settings ensured.");

  if (env.externalApiKey && env.externalApiKey.length >= 12) {
    const tokenService = new CryptoTokenService(env.sessionSecret);
    const keyHash = tokenService.hashToken(env.externalApiKey);
    await db
      .insert(apiKeysTable)
      .values({
        name: "Default External Commercial Platform",
        keyHash,
        isActive: true,
      })
      .onConflictDoNothing({ target: apiKeysTable.keyHash });
    console.log("[seed] Default external API key synced.");
  }

  process.exit(0);
}

seed().catch((error) => {
  console.error("[seed] Failed:", error);
  process.exit(1);
});
