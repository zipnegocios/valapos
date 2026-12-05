import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getAppEnv } from "../config/env";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  valaPgPool?: Pool;
};

function getPool(): Pool {
  if (!globalForDb.valaPgPool) {
    const env = getAppEnv();
    globalForDb.valaPgPool = new Pool({
      connectionString: env.databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return globalForDb.valaPgPool;
}

export const db = drizzle(getPool(), { schema });

export async function pingDatabase(): Promise<boolean> {
  try {
    const pool = getPool();
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
