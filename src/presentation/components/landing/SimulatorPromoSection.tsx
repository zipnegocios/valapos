import Link from "next/link";
import { ArrowRight, CheckCircle2, Play, Sparkles } from "lucide-react";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { formatBs, formatUsd } from "@/domain/services/currency";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";

export function SimulatorPromoSection({
  previewSlot,
  bcvRate,
}: {
  previewSlot: ResolvedMediaSlot;
  bcvRate: number;
}) {
  return (
    <section className="py-14 sm:py-20" aria-labelledby="simulator-promo-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[var(--vala-indigo)] via-[#221057] to-[#0E1E3E] px-6 py-10 text-white shadow-[0_32px_80px_-24px_rgba(27,14,68,0.55)] sm:px-10 sm:py-14 lg:px-14">
          {/* Ambient Cyan/Violet Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[var(--vala-cyan)]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-[var(--vala-violet)]/30 blur-3xl"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Copy + Luminous CTA */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--vala-cyan)]/35 bg-[var(--vala-cyan)]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                <Sparkles className="h-3.5 w-3.5" />
                Sin descargas ni registro
              </span>

              <h2
                id="simulator-promo-heading"
                className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
              >
                Prueba VALA POS ahora mismo desde tu navegador
              </h2>

              <p className="mt-4 text-base leading-relaxed text-white/80">
                Abre nuestro simulador interactivo: arma una venta en USD y Bs, registra un Pago Móvil, mira cómo baja tu stock en vivo, revisa el cierre de caja y hazle preguntas a <strong className="font-bold text-[var(--vala-cyan-bright)]">VALI IA</strong>.
              </p>

              <ul className="mt-5 grid grid-cols-1 gap-2 text-sm text-white/85 sm:grid-cols-2">
                {[
                  "Cobro dual USD / Bs editable",
                  "Descuento de stock y gasto",
                  "Vista rápida de mesa / KDS",
                  "Cierre de caja + chat VALI IA",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <div className="relative inline-flex">
                  <span
                    aria-hidden="true"
                    className="animate-vala-pulse-ring absolute inset-0 rounded-2xl bg-[var(--vala-cyan)]/45"
                  />
                  <Link
                    href="/simulador"
                    className="vala-btn-cyan relative inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl px-7 text-base font-extrabold"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Abrir simulador interactivo
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Tilted Interactive-Look Mockup or Custom R2 Video/Screenshot */}
            <div className="lg:col-span-6">
              {previewSlot.url ? (
                <div className="overflow-hidden rounded-[1.5rem] border border-white/15 bg-black/25 shadow-2xl lg:rotate-1">
                  <MediaSlotRenderer
                    slot={previewSlot}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              ) : (
                <div className="mx-auto max-w-lg rounded-[1.75rem] border border-white/18 bg-[#120933]/90 p-5 shadow-2xl backdrop-blur lg:rotate-[1.5deg]">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <span className="text-xs font-bold text-white/65">
                      Simulador Web · VALA POS
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/12 bg-white/8 p-3">
                      <p className="text-[11px] font-semibold text-white/65">Carrito actual</p>
                      <p className="tabular-nums-strict mt-1 text-xl font-extrabold text-white">
                        {formatUsd(19.5)}
                      </p>
                      <p className="tabular-nums-strict text-xs font-semibold text-[var(--vala-cyan-bright)]">
                        {formatBs(19.5 * bcvRate)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/12 bg-white/8 p-3">
                      <p className="text-[11px] font-semibold text-white/65">Estado del turno</p>
                      <p className="mt-1 text-sm font-extrabold text-emerald-300">
                        Caja activa · 14 ventas
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/70">
                        Stock y gastos al día
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 rounded-xl border border-[var(--vala-cyan)]/30 bg-[var(--vala-cyan)]/10 p-3.5">
                    <p className="text-xs font-extrabold text-[var(--vala-cyan-bright)]">
                      VALI IA · Consulta en vivo
                    </p>
                    <p className="mt-1 text-xs text-white/90">
                      &ldquo;¿Cuánto cobré hoy por Pago Móvil y cuál fue el producto más vendido?&rdquo;
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
