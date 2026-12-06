"use client";

import {
  ArrowUpDown,
  Box,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Mail,
  PackageMinus,
  QrCode,
  Receipt,
  RotateCcw,
  Send,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { bsToUsd, formatBs, formatUsd, usdToBs } from "@/domain/services/currency";

const PRESETS_USD = [5, 12.5, 25, 48];
const EXPENSE_CATEGORIES = [
  "Servicios",
  "Alquiler",
  "Impuestos",
  "Insumos",
  "Mantenimiento",
  "Nómina",
  "Marketing",
  "Transporte",
  "Otros",
] as const;

export function PillarsBentoSection({ bcvRate }: { bcvRate: number }) {
  // Pillar 1: Interactive USD <-> Bs Converter + QR view
  const [direction, setDirection] = useState<"usd_to_bs" | "bs_to_usd">("usd_to_bs");
  const [inputAmount, setInputAmount] = useState<string>("12.50");
  const [showQr, setShowQr] = useState(false);

  const numericVal = Math.max(0, Number.parseFloat(inputAmount.replace(",", ".")) || 0);
  const usdValue = direction === "usd_to_bs" ? numericVal : bsToUsd(numericVal, bcvRate);
  const bsValue = direction === "usd_to_bs" ? usdToBs(numericVal, bcvRate) : numericVal;

  // Pillar 2: Interactive Stock -1 & Categorized Expense registration
  const [stockCount, setStockCount] = useState(14);
  const [stockPulse, setStockPulse] = useState(false);
  const [selectedExpenseCat, setSelectedExpenseCat] =
    useState<(typeof EXPENSE_CATEGORIES)[number]>("Servicios");
  const [expenseLogged, setExpenseLogged] = useState(false);

  const handleSimulateSale = () => {
    setStockCount((prev) => (prev > 1 ? prev - 1 : 14));
    setStockPulse(true);
    setTimeout(() => setStockPulse(false), 320);
  };

  // Pillar 3: Daily Email Report Animation
  const [reportState, setReportState] = useState<"idle" | "sending" | "sent">("idle");

  const handleSendReport = () => {
    setReportState("sending");
    setTimeout(() => setReportState("sent"), 650);
  };

  return (
    <section id="pilares" className="py-16 sm:py-22" aria-labelledby="pillars-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-violet)]">
            Cómo te alivia el día
          </p>
          <h2
            id="pillars-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Cobra, registra tus gastos y cuadra tu caja sin complicaciones
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)]">
            Prueba aquí mismo las tres piezas clave del día a día: cobro con tasa BCV, registro de gastos y stock, y cierre directo al correo.
          </p>
        </div>

        {/* Live Interactive Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* PILLAR 1 — Cobro ágil multimoneda (5 cols) */}
          <article className="vala-card flex flex-col justify-between rounded-[2rem] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-[var(--vala-indigo)]/10 pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
                  01 · Cobro multimoneda
                </span>
                <span className="tabular-nums-strict text-xs font-bold text-[var(--vala-violet)]">
                  Tasa ref. {formatBs(bcvRate)}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-extrabold text-[var(--vala-indigo)]">
                Conversor USD ↔ Bs y Pago Móvil validado con bancos asociados
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--vala-muted)]">
                Cobra en efectivo, transferencias, tarjetas o Pago Móvil mostrando QR y validando automáticamente con los bancos asociados al sistema.
              </p>

              {/* Playable Converter Widget */}
              <div className="mt-5 rounded-2xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="pillar-amount"
                    className="text-xs font-bold uppercase tracking-wide text-[var(--vala-muted)]"
                  >
                    {direction === "usd_to_bs" ? "Monto en USD ($)" : "Monto en Bolívares (Bs.)"}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setDirection((d) => (d === "usd_to_bs" ? "bs_to_usd" : "usd_to_bs"));
                      setInputAmount(
                        direction === "usd_to_bs" ? bsValue.toFixed(2) : usdValue.toFixed(2),
                      );
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-bold text-[var(--vala-indigo)] shadow-sm ring-1 ring-[var(--vala-indigo)]/10"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5 text-[var(--vala-violet)]" />
                    Invertir
                  </button>
                </div>

                <input
                  id="pillar-amount"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.50"
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  className="tabular-nums-strict mt-2 w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3.5 py-2.5 text-2xl font-extrabold text-[var(--vala-indigo)] focus:border-[var(--vala-violet)] focus:outline-none"
                />

                {/* Quick presets */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PRESETS_USD.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setDirection("usd_to_bs");
                        setInputAmount(preset.toFixed(2));
                      }}
                      className="tabular-nums-strict min-h-[44px] rounded-lg bg-white px-3 text-xs font-bold text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/10 transition-colors hover:bg-[var(--vala-violet)]/10"
                    >
                      {formatUsd(preset)}
                    </button>
                  ))}
                </div>

                {/* Live Dual Result */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-[var(--vala-indigo)] p-3 text-white">
                    <p className="text-[11px] font-semibold text-white/70">Equivalente USD</p>
                    <p className="tabular-nums-strict mt-0.5 text-lg font-extrabold">
                      {formatUsd(usdValue)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-3 ring-1 ring-[var(--vala-indigo)]/10">
                    <p className="text-[11px] font-semibold text-[var(--vala-muted)]">
                      Equivalente Bs
                    </p>
                    <p className="tabular-nums-strict mt-0.5 text-lg font-extrabold text-[var(--vala-violet)]">
                      {formatBs(bsValue)}
                    </p>
                  </div>
                </div>

                {/* Toggle Pago Móvil QR Preview */}
                <button
                  type="button"
                  onClick={() => setShowQr((s) => !s)}
                  className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--vala-violet)]/25 bg-white px-4 text-xs font-bold text-[var(--vala-indigo)] transition-colors hover:bg-[var(--vala-violet)]/5"
                >
                  <QrCode className="h-4 w-4 text-[var(--vala-violet)]" />
                  {showQr ? "Ocultar vista previa QR" : "Ver QR de Pago Móvil en pantalla"}
                </button>

                {showQr && (
                  <div className="animate-vala-pop mt-3 flex items-center gap-3.5 rounded-xl border border-[var(--vala-cyan)]/40 bg-white p-3">
                    <div
                      aria-hidden="true"
                      className="grid h-16 w-16 shrink-0 grid-cols-5 gap-0.5 rounded-lg bg-[var(--vala-indigo)] p-2"
                    >
                      {[1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1].map(
                        (cell, idx) => (
                          <span
                            key={idx}
                            className={`rounded-[1px] ${
                              cell ? "bg-white" : "bg-[var(--vala-cyan)]/40"
                            }`}
                          />
                        ),
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[var(--vala-indigo)]">
                        QR listo para mostrar al cliente
                      </p>
                      <p className="tabular-nums-strict mt-0.5 text-xs font-bold text-[var(--vala-violet)]">
                        Total: {formatBs(bsValue)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--vala-muted)]">
                        Confirmación automática compatible con bancos asociados.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* PILLAR 2 — Inventario y gastos en vivo (3.5 -> 4 cols) */}
          <article className="vala-card flex flex-col justify-between rounded-[2rem] p-6 lg:col-span-4">
            <div>
              <p className="border-b border-[var(--vala-indigo)]/10 pb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
                02 · Stock, fiados y gastos
              </p>
              <h3 className="mt-4 text-2xl font-extrabold text-[var(--vala-indigo)]">
                Inventario vivo, cuentas fiadas y módulo de registro de gastos
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--vala-muted)]">
                Controla stock por almacén, lleva tus cuentas por cobrar (fiados) y clasifica cada gasto con foto del recibo para ver tu ganancia real.
              </p>

              {/* Playable Stock Box Widget */}
              <div className="mt-5 rounded-2xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--vala-violet)] to-[var(--vala-indigo)] text-white shadow-md transition-transform duration-200 ${
                        stockPulse ? "scale-90" : "scale-100"
                      }`}
                    >
                      <Box className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[var(--vala-indigo)]">
                        Café Molido 500g
                      </p>
                      <p className="text-[11px] text-[var(--vala-muted)]">
                        Almacén Principal · Estante A2
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`tabular-nums-strict inline-block rounded-xl px-2.5 py-1 text-lg font-extrabold ${
                        stockCount <= 5
                          ? "bg-amber-100 text-amber-900"
                          : "bg-white text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/10"
                      }`}
                    >
                      {stockCount}
                    </span>
                    <p className="mt-0.5 text-[10px] font-bold uppercase text-[var(--vala-muted)]">
                      {stockCount <= 5 ? "Stock mínimo" : "Disponibles"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={handleSimulateSale}
                    className="vala-btn-primary flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold"
                  >
                    <PackageMinus className="h-4 w-4" />
                    Simular venta (-1)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStockCount(14)}
                    aria-label="Restablecer stock de ejemplo"
                    className="inline-flex min-h-[44px] w-11 items-center justify-center rounded-xl border border-[var(--vala-indigo)]/15 bg-white text-[var(--vala-indigo)]"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                {/* Categorized Expense Module Demo */}
                <div className="mt-3 border-t border-[var(--vala-indigo)]/10 pt-3">
                  <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--vala-muted)]">
                    Módulo de registro de gastos
                  </p>
                  <div className="mb-2 flex flex-wrap gap-1">
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedExpenseCat(cat);
                          setExpenseLogged(true);
                        }}
                        className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                          selectedExpenseCat === cat && expenseLogged
                            ? "bg-[var(--vala-indigo)] text-white"
                            : "bg-white text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/10 hover:bg-[var(--vala-violet)]/10"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpenseLogged((v) => !v)}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-xl bg-white px-3 text-left text-xs font-bold text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/10 transition-colors hover:bg-[var(--vala-cyan)]/10"
                  >
                    <span className="tabular-nums-strict inline-flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-[var(--vala-cyan)]" />
                      {expenseLogged
                        ? `Gasto en ${selectedExpenseCat} (${formatUsd(18)}) · Foto OK`
                        : `Registrar gasto en ${selectedExpenseCat} con foto`}
                    </span>
                    {expenseLogged && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* PILLAR 3 — Cierre de caja y reportes (3 cols) */}
          <article className="vala-card-dark flex flex-col justify-between rounded-[2rem] p-6 text-white lg:col-span-3">
            <div>
              <p className="border-b border-white/12 pb-3 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                03 · Cierre diario y alertas
              </p>
              <h3 className="mt-4 text-2xl font-extrabold">
                Cierre sin estrés y alertas en tu teléfono
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Concilia por método de pago, banco y usuario. Recibe alertas de stock bajo y actividad del negocio, además de tu PDF y Excel al correo.
              </p>

              {/* Daily Report Dispatch Interactive Demo */}
              <div className="mt-5 space-y-2.5 rounded-2xl border border-white/12 bg-white/8 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
                  <FileText className="h-4 w-4 text-rose-300" />
                  <span>Resumen_Cierre_Hoy.pdf</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-300" />
                  <span>Movimientos_Contable.xlsx</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
                  <TrendingUp className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                  <span>Top 5 productos más vendidos</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSendReport}
                disabled={reportState === "sending"}
                className="vala-btn-cyan mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold"
              >
                <Send className="h-4 w-4" />
                {reportState === "sending"
                  ? "Enviando al correo..."
                  : reportState === "sent"
                    ? "Volver a simular envío"
                    : "Simular envío de cierre"}
              </button>

              {reportState === "sent" && (
                <div className="animate-vala-pop mt-3 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-200">
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>Correo recibido · Cierre del día</span>
                  </div>
                  <p className="tabular-nums-strict mt-1 text-[11px] text-white/85">
                    Ventas conciliadas: {formatUsd(412.5)} ({formatBs(412.5 * bcvRate)}) · 3 adjuntos listos.
                  </p>
                </div>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
