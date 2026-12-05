export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function usdToBs(usdAmount: number, rate: number): number {
  if (!Number.isFinite(usdAmount) || !Number.isFinite(rate) || rate <= 0) {
    return 0;
  }
  return roundMoney(usdAmount * rate);
}

export function bsToUsd(bsAmount: number, rate: number): number {
  if (!Number.isFinite(bsAmount) || !Number.isFinite(rate) || rate <= 0) {
    return 0;
  }
  return roundMoney(bsAmount / rate);
}

export function formatUsd(amount: number): string {
  const safe = roundMoney(amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatBs(amount: number): string {
  const safe = roundMoney(amount);
  const formatted = new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return `Bs. ${formatted}`;
}

export interface SalePaymentRecord {
  method: "efectivo_usd" | "pago_movil" | "tarjeta" | "transferencia";
  amountUsd: number;
  tipUsd?: number;
}

export interface ExpenseRecord {
  amountUsd: number;
}

export interface CashCloseSummary {
  grossSalesUsd: number;
  totalTipsUsd: number;
  totalExpensesUsd: number;
  netBalanceUsd: number;
  grossSalesBs: number;
  netBalanceBs: number;
  byMethodUsd: Record<SalePaymentRecord["method"], number>;
}

export function calculateCashCloseSummary(
  sales: SalePaymentRecord[],
  expenses: ExpenseRecord[],
  bcvRate: number,
): CashCloseSummary {
  const byMethodUsd: Record<SalePaymentRecord["method"], number> = {
    efectivo_usd: 0,
    pago_movil: 0,
    tarjeta: 0,
    transferencia: 0,
  };

  let grossSalesUsd = 0;
  let totalTipsUsd = 0;

  for (const sale of sales) {
    const amount = Math.max(0, roundMoney(sale.amountUsd));
    const tip = Math.max(0, roundMoney(sale.tipUsd ?? 0));
    grossSalesUsd = roundMoney(grossSalesUsd + amount);
    totalTipsUsd = roundMoney(totalTipsUsd + tip);
    byMethodUsd[sale.method] = roundMoney(byMethodUsd[sale.method] + amount + tip);
  }

  let totalExpensesUsd = 0;
  for (const expense of expenses) {
    totalExpensesUsd = roundMoney(totalExpensesUsd + Math.max(0, roundMoney(expense.amountUsd)));
  }

  const netBalanceUsd = roundMoney(grossSalesUsd + totalTipsUsd - totalExpensesUsd);

  return {
    grossSalesUsd,
    totalTipsUsd,
    totalExpensesUsd,
    netBalanceUsd,
    grossSalesBs: usdToBs(grossSalesUsd, bcvRate),
    netBalanceBs: usdToBs(netBalanceUsd, bcvRate),
    byMethodUsd,
  };
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `58${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsappUrl(phoneNumber: string, message: string): string {
  const normalized = normalizeWhatsappNumber(phoneNumber);
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  // Protect against spreadsheet formula injection
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
