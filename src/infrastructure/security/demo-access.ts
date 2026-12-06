import crypto from "node:crypto";
import { getAppEnv } from "@/infrastructure/config/env";

export interface DemoAccessTokenPayload {
  leadId: string;
  exp: number;
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`vala-demo-access:${encodedPayload}`)
    .digest("base64url");
}

export function createDemoAccessToken(
  leadId: string,
  validDays = 7,
): { token: string; expiresAt: Date } {
  const env = getAppEnv();
  const expiresAt = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000);
  const payload: DemoAccessTokenPayload = {
    leadId,
    exp: expiresAt.getTime(),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded, env.sessionSecret);
  return {
    token: `${encoded}.${sig}`,
    expiresAt,
  };
}

export function verifyDemoAccessToken(token: string | null | undefined): DemoAccessTokenPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.trim().split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const env = getAppEnv();
  const expectedSig = signPayload(encoded, env.sessionSecret);

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as DemoAccessTokenPayload;
    if (
      typeof parsed.leadId !== "string" ||
      !parsed.leadId ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
