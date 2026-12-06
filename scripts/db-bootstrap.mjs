import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const SCRYPT_KEYLEN = 64;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function hashToken(rawToken, secret) {
  return crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
}

async function applyDrizzleMigrations(pool, migrationsFolder) {
  const journalPath = path.join(migrationsFolder, "meta", "_journal.json");
  const journal = JSON.parse(fs.readFileSync(journalPath, "utf8"));

  await pool.query('CREATE SCHEMA IF NOT EXISTS "drizzle"');
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at bigint
    )
  `);

  const appliedRes = await pool.query(
    'SELECT hash, created_at FROM "drizzle"."__drizzle_migrations" ORDER BY created_at DESC',
  );
  const appliedHashes = new Set(appliedRes.rows.map((r) => r.hash));
  const lastCreatedAt = Number(appliedRes.rows[0]?.created_at ?? 0);

  for (const entry of journal.entries) {
    const sqlPath = path.join(migrationsFolder, `${entry.tag}.sql`);
    const sqlContent = fs.readFileSync(sqlPath, "utf8");
    const hash = crypto.createHash("sha256").update(sqlContent).digest("hex");

    if (appliedHashes.has(hash) || entry.when <= lastCreatedAt) {
      continue;
    }

    const statements = sqlContent
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      for (const stmt of statements) {
        await client.query(stmt);
      }
      await client.query(
        'INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at") VALUES ($1, $2)',
        [hash, entry.when],
      );
      await client.query("COMMIT");
      console.log(`[bootstrap] Applied migration: ${entry.tag}`);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}

async function waitForDatabase(pool, maxAttempts = 8, delayMs = 2000) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await pool.query("SELECT 1");
      return;
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      console.log(
        `[bootstrap] Waiting for PostgreSQL (attempt ${attempt}/${maxAttempts})...`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function bootstrap() {
  const databaseUrl =
    process.env.DATABASE_URL ||
    "postgresql://vala:vala_dev_password@localhost:5432/vala_web";
  const sessionSecret =
    process.env.SESSION_SECRET || "vala-dev-session-secret-change-in-production";

  const pool = new pg.Pool({
    connectionString: databaseUrl,
    max: 3,
    connectionTimeoutMillis: 10_000,
  });

  try {
    await waitForDatabase(pool);
    const migrationsFolder = path.join(projectRoot, "drizzle");
    console.log(`[bootstrap] Applying Drizzle migrations from ${migrationsFolder}...`);
    await applyDrizzleMigrations(pool, migrationsFolder);
    console.log("[bootstrap] Migrations up to date.");

    const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@valapos.com")
      .toLowerCase()
      .trim();
    const adminPassword =
      process.env.ADMIN_SEED_PASSWORD || "ValaAdmin2026!ChangeMe";
    const adminName = process.env.ADMIN_SEED_NAME || "Administrador VALA";

    const existingAdmin = await pool.query(
      "SELECT id FROM admin_users WHERE email = $1 LIMIT 1",
      [adminEmail],
    );

    if (existingAdmin.rows.length === 0) {
      await pool.query(
        "INSERT INTO admin_users (email, name, password_hash, role) VALUES ($1, $2, $3, 'admin')",
        [adminEmail, adminName, hashPassword(adminPassword)],
      );
      console.log(`[bootstrap] Admin user created: ${adminEmail}`);
    } else {
      console.log(`[bootstrap] Admin user already exists: ${adminEmail}`);
    }

    const defaultSettings = [
      ["whatsappNumber", process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "584120000000"],
      [
        "whatsappDefaultMessage",
        "Hola equipo VALA POS, quiero solicitar una demostración para mi negocio.",
      ],
      ["bcvReferenceRate", String(Number(process.env.NEXT_PUBLIC_DEFAULT_BCV_RATE ?? "64.50") || 64.5)],
      ["companyLegalName", "Solutions Systems 2526 C.A"],
      ["supportEmail", "contacto@valapos.com"],
    ];

    for (const [key, value] of defaultSettings) {
      await pool.query(
        "INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
        [key, value],
      );
    }
    console.log("[bootstrap] Default site settings ensured.");

    const externalApiKey = process.env.EXTERNAL_API_KEY?.trim();
    if (externalApiKey && externalApiKey.length >= 12) {
      const keyHash = hashToken(externalApiKey, sessionSecret);
      await pool.query(
        "INSERT INTO api_keys (name, key_hash, is_active) VALUES ($1, $2, true) ON CONFLICT (key_hash) DO NOTHING",
        ["Default External Commercial Platform", keyHash],
      );
      console.log("[bootstrap] Default external API key synced.");
    }
  } finally {
    await pool.end();
  }
}

bootstrap().catch((error) => {
  console.error("[bootstrap] Failed:", error);
  process.exit(1);
});
