import { and, eq, gt } from "drizzle-orm";
import type { AdminSession, AdminUser, AuthenticatedAdmin } from "@/domain/entities/admin-user";
import type { IAuthRepository } from "@/domain/repositories/auth-repository";
import { db } from "../index";
import { adminSessionsTable, adminUsersTable, apiKeysTable } from "../schema";

export class DrizzleAuthRepository implements IAuthRepository {
  async findUserByEmail(email: string): Promise<AdminUser | null> {
    const [row] = await db
      .select()
      .from(adminUsersTable)
      .where(eq(adminUsersTable.email, email))
      .limit(1);

    if (!row) return null;
    return {
      id: row.id,
      email: row.email,
      name: row.name,
      passwordHash: row.passwordHash,
      role: row.role as "admin" | "operator",
      createdAt: row.createdAt,
    };
  }

  async createSession(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<AdminSession> {
    const [row] = await db
      .insert(adminSessionsTable)
      .values({
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      })
      .returning();

    return {
      id: row.id,
      userId: row.userId,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      createdAt: row.createdAt,
    };
  }

  async findValidSessionWithUser(tokenHash: string): Promise<AuthenticatedAdmin | null> {
    const rows = await db
      .select({
        userId: adminUsersTable.id,
        email: adminUsersTable.email,
        name: adminUsersTable.name,
        role: adminUsersTable.role,
      })
      .from(adminSessionsTable)
      .innerJoin(adminUsersTable, eq(adminSessionsTable.userId, adminUsersTable.id))
      .where(
        and(
          eq(adminSessionsTable.tokenHash, tokenHash),
          gt(adminSessionsTable.expiresAt, new Date()),
        ),
      )
      .limit(1);

    const row = rows[0];
    if (!row) return null;
    return {
      userId: row.userId,
      email: row.email,
      name: row.name,
      role: row.role as "admin" | "operator",
    };
  }

  async deleteSessionByTokenHash(tokenHash: string): Promise<void> {
    await db
      .delete(adminSessionsTable)
      .where(eq(adminSessionsTable.tokenHash, tokenHash));
  }

  async hasActiveApiKeyHash(keyHash: string): Promise<boolean> {
    const [row] = await db
      .select({ id: apiKeysTable.id })
      .from(apiKeysTable)
      .where(and(eq(apiKeysTable.keyHash, keyHash), eq(apiKeysTable.isActive, true)))
      .limit(1);
    return Boolean(row);
  }
}
