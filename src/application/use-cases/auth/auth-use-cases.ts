import { adminLoginSchema } from "@/application/dto/cms-dto";
import type { AuthenticatedAdmin } from "@/domain/entities/admin-user";
import { UnauthorizedError, ValidationError } from "@/domain/errors/domain-error";
import type { IAuthRepository } from "@/domain/repositories/auth-repository";

export interface IPasswordHasher {
  verify(password: string, hash: string): boolean;
}

export interface ITokenService {
  generateRawToken(): string;
  hashToken(rawToken: string): string;
  constantTimeCompare(a: string, b: string): boolean;
}

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export class LoginAdminUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(rawInput: unknown): Promise<{
    rawToken: string;
    expiresAt: Date;
    admin: AuthenticatedAdmin;
  }> {
    const parsed = adminLoginSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ValidationError("Credenciales inválidas", {
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const user = await this.authRepo.findUserByEmail(parsed.data.email.toLowerCase());
    if (!user || !this.passwordHasher.verify(parsed.data.password, user.passwordHash)) {
      throw new UnauthorizedError("Correo o contraseña incorrectos");
    }

    const rawToken = this.tokenService.generateRawToken();
    const tokenHash = this.tokenService.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    await this.authRepo.createSession({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    return {
      rawToken,
      expiresAt,
      admin: {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}

export class VerifyAdminSessionUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(rawToken: string | undefined | null): Promise<AuthenticatedAdmin | null> {
    if (!rawToken || rawToken.trim().length < 16) {
      return null;
    }
    const tokenHash = this.tokenService.hashToken(rawToken);
    return this.authRepo.findValidSessionWithUser(tokenHash);
  }
}

export class LogoutAdminUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly tokenService: ITokenService,
  ) {}

  async execute(rawToken: string | undefined | null): Promise<void> {
    if (!rawToken) return;
    const tokenHash = this.tokenService.hashToken(rawToken);
    await this.authRepo.deleteSessionByTokenHash(tokenHash);
  }
}

export class VerifyExternalApiKeyUseCase {
  constructor(
    private readonly authRepo: IAuthRepository,
    private readonly tokenService: ITokenService,
    private readonly envApiKey: string | undefined,
  ) {}

  async execute(authHeader: string | null): Promise<boolean> {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return false;
    }
    const presented = authHeader.slice("Bearer ".length).trim();
    if (presented.length < 12) {
      return false;
    }

    if (this.envApiKey && this.envApiKey.length >= 12) {
      if (this.tokenService.constantTimeCompare(presented, this.envApiKey)) {
        return true;
      }
    }

    const keyHash = this.tokenService.hashToken(presented);
    return this.authRepo.hasActiveApiKeyHash(keyHash);
  }
}
