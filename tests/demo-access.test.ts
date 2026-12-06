import { describe, expect, it } from "vitest";
import {
  createDemoAccessToken,
  verifyDemoAccessToken,
} from "@/infrastructure/security/demo-access";

describe("Signed Smart POS Demo Access Tokens", () => {
  it("creates and verifies a valid token for a lead", () => {
    const leadId = "11111111-2222-3333-4444-555555555555";
    const { token, expiresAt } = createDemoAccessToken(leadId, 7);

    expect(token).toContain(".");
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());

    const payload = verifyDemoAccessToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.leadId).toBe(leadId);
    expect(payload?.exp).toBe(expiresAt.getTime());
  });

  it("rejects tampered tokens and malformed values", () => {
    const { token } = createDemoAccessToken("lead-abc", 7);
    const [encoded, sig] = token.split(".");
    const tamperedSig = `${sig?.slice(0, -1) ?? ""}X`;

    expect(verifyDemoAccessToken(`${encoded}.${tamperedSig}`)).toBeNull();
    expect(verifyDemoAccessToken("invalid-token")).toBeNull();
    expect(verifyDemoAccessToken("")).toBeNull();
    expect(verifyDemoAccessToken(null)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const { token } = createDemoAccessToken("lead-expired", -1);
    expect(verifyDemoAccessToken(token)).toBeNull();
  });
});
