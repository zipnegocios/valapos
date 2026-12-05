import type { AdminSession, AdminUser, AuthenticatedAdmin } from "../entities/admin-user";

export interface IAuthRepository {
  findUserByEmail(email: string): Promise<AdminUser | null>;
  createSession(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<AdminSession>;
  findValidSessionWithUser(tokenHash: string): Promise<AuthenticatedAdmin | null>;
  deleteSessionByTokenHash(tokenHash: string): Promise<void>;
  hasActiveApiKeyHash(keyHash: string): Promise<boolean>;
}
