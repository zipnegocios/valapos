import { describe, expect, it } from "vitest";
import {
  LoginAdminUseCase,
  VerifyAdminSessionUseCase,
  VerifyExternalApiKeyUseCase,
} from "@/application/use-cases/auth/auth-use-cases";
import type { AdminSession, AdminUser, AuthenticatedAdmin } from "@/domain/entities/admin-user";
import { UnauthorizedError } from "@/domain/errors/domain-error";
import type { IAuthRepository } from "@/domain/repositories/auth-repository";
import {
  CryptoTokenService,
  hashPassword,
  ScryptPasswordHasher,
} from "@/infrastructure/security/crypto";

class InMemoryAuthRepo implements IAuthRepository {
  public users = new Map<string, AdminUser>();
  public sessions = new Map<string, AdminSession>();
  public apiKeyHashes = new Set<string>();

  async findUserByEmail(email: string): Promise<AdminUser | null> {
    return this.users.get(email) ?? null;
  }

  async createSession(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<AdminSession> {
    const session: AdminSession = {
      id: "sess-1",
      ...input,
      createdAt: new Date(),
    };
    this.sessions.set(input.tokenHash, session);
    return session;
  }

  async findValidSessionWithUser(tokenHash: string): Promise<AuthenticatedAdmin | null> {
    const s = this.sessions.get(tokenHash);
    if (!s || s.expiresAt.getTime() <= Date.now()) return null;
    const user = Array.from(this.users.values()).find((u) => u.id === s.userId);
    if (!user) return null;
    return {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }

  async deleteSessionByTokenHash(tokenHash: string): Promise<void> {
    this.sessions.delete(tokenHash);
  }

  async hasActiveApiKeyHash(keyHash: string): Promise<boolean> {
    return this.apiKeyHashes.has(keyHash);
  }
}

describe("Auth & External API Key security", () => {
  it("hashes and verifies passwords with scrypt timing-safe comparison", () => {
    const hasher = new ScryptPasswordHasher();
    const stored = hashPassword("ValaSecure2026!");
    expect(hasher.verify("ValaSecure2026!", stored)).toBe(true);
    expect(hasher.verify("wrong-password", stored)).toBe(false);
    expect(hasher.verify("ValaSecure2026!", "malformed-hash")).toBe(false);
  });

  it("logs in an admin, verifies session token, and rejects invalid credentials", async () => {
    const repo = new InMemoryAuthRepo();
    const hasher = new ScryptPasswordHasher();
    const tokens = new CryptoTokenService("test-secret-key");

    repo.users.set("admin@valapos.com", {
      id: "user-1",
      email: "admin@valapos.com",
      name: "Admin VALA",
      passwordHash: hashPassword("SecretPass123!"),
      role: "admin",
      createdAt: new Date(),
    });

    const loginUC = new LoginAdminUseCase(repo, hasher, tokens);
    const verifyUC = new VerifyAdminSessionUseCase(repo, tokens);

    await expect(
      loginUC.execute({ email: "admin@valapos.com", password: "BadPassword" }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    const session = await loginUC.execute({
      email: "admin@valapos.com",
      password: "SecretPass123!",
    });

    const verified = await verifyUC.execute(session.rawToken);
    expect(verified?.email).toBe("admin@valapos.com");
    expect(await verifyUC.execute("tampered-token-value-invalid")).toBeNull();
  });

  it("authenticates external Bearer API keys via env key or DB hash", async () => {
    const repo = new InMemoryAuthRepo();
    const tokens = new CryptoTokenService("test-secret-key");
    const dbKey = "vala_ext_db_key_987654321";
    repo.apiKeyHashes.add(tokens.hashToken(dbKey));

    const verifyApiKey = new VerifyExternalApiKeyUseCase(
      repo,
      tokens,
      "vala_ext_env_key_123456789",
    );

    expect(await verifyApiKey.execute("Bearer vala_ext_env_key_123456789")).toBe(true);
    expect(await verifyApiKey.execute(`Bearer ${dbKey}`)).toBe(true);
    expect(await verifyApiKey.execute("Bearer wrong_key_123456789")).toBe(false);
    expect(await verifyApiKey.execute("Basic abc123")).toBe(false);
    expect(await verifyApiKey.execute(null)).toBe(false);
  });
});
