import crypto from "node:crypto";
import type { IPasswordHasher, ITokenService } from "@/application/use-cases/auth/auth-use-cases";

const SCRYPT_KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export class ScryptPasswordHasher implements IPasswordHasher {
  verify(password: string, storedHash: string): boolean {
    const parts = storedHash.split(":");
    if (parts.length !== 3 || parts[0] !== "scrypt") {
      return false;
    }
    const [, salt, hashHex] = parts;
    const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
    const storedBuf = Buffer.from(hashHex, "hex");
    if (derived.length !== storedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, storedBuf);
  }
}

export class CryptoTokenService implements ITokenService {
  constructor(private readonly secret: string) {}

  generateRawToken(): string {
    return crypto.randomBytes(32).toString("base64url");
  }

  hashToken(rawToken: string): string {
    return crypto.createHmac("sha256", this.secret).update(rawToken).digest("hex");
  }

  constantTimeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a, "utf8");
    const bufB = Buffer.from(b, "utf8");
    if (bufA.length !== bufB.length) {
      return false;
    }
    return crypto.timingSafeEqual(bufA, bufB);
  }
}
