import { describe, expect, it } from "vitest";
import {
  bsToUsd,
  buildWhatsappUrl,
  calculateCashCloseSummary,
  escapeCsvCell,
  formatBs,
  formatUsd,
  normalizeWhatsappNumber,
  roundMoney,
  usdToBs,
} from "@/domain/services/currency";

describe("domain/services/currency", () => {
  it("converts USD <-> Bs accurately with 2-decimal precision", () => {
    expect(usdToBs(12.5, 64.5)).toBe(806.25);
    expect(bsToUsd(806.25, 64.5)).toBe(12.5);
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
  });

  it("handles invalid or boundary numeric inputs safely", () => {
    expect(usdToBs(10, 0)).toBe(0);
    expect(usdToBs(10, -5)).toBe(0);
    expect(bsToUsd(100, 0)).toBe(0);
    expect(usdToBs(Number.NaN, 64.5)).toBe(0);
    expect(roundMoney(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("formats USD and Bs deterministically", () => {
    expect(formatUsd(18.5)).toBe("$18.50");
    expect(formatBs(1193.25)).toContain("Bs.");
  });

  it("reconciles cash close across payment methods, tips, and expenses", () => {
    const summary = calculateCashCloseSummary(
      [
        { method: "efectivo_usd", amountUsd: 20, tipUsd: 0 },
        { method: "pago_movil", amountUsd: 15.5, tipUsd: 1.55 },
        { method: "tarjeta", amountUsd: 10, tipUsd: 1 },
      ],
      [{ amountUsd: 6.25 }, { amountUsd: 3.75 }],
      64.5,
    );

    expect(summary.grossSalesUsd).toBe(45.5);
    expect(summary.totalTipsUsd).toBe(2.55);
    expect(summary.totalExpensesUsd).toBe(10);
    expect(summary.netBalanceUsd).toBe(38.05);
    expect(summary.byMethodUsd.efectivo_usd).toBe(20);
    expect(summary.byMethodUsd.pago_movil).toBe(17.05);
    expect(summary.byMethodUsd.tarjeta).toBe(11);
    expect(summary.byMethodUsd.transferencia).toBe(0);
    expect(summary.netBalanceBs).toBe(roundMoney(38.05 * 64.5));
  });

  it("normalizes Venezuelan local phone numbers to 58 international format", () => {
    expect(normalizeWhatsappNumber("0412-555-1234")).toBe("584125551234");
    expect(normalizeWhatsappNumber("+58 414 9876543")).toBe("584149876543");
    expect(buildWhatsappUrl("0424-1112233", "Hola VALA")).toBe(
      "https://wa.me/584241112233?text=Hola%20VALA",
    );
  });

  it("escapes CSV cells and prevents spreadsheet formula injection", () => {
    expect(escapeCsvCell("Normal")).toBe("Normal");
    expect(escapeCsvCell('Texto, con "comillas"')).toBe('"Texto, con ""comillas"""');
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell("+123")).toBe("'+123");
    expect(escapeCsvCell(null)).toBe("");
  });
});
