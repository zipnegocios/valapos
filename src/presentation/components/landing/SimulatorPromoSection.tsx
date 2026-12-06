"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";
import {
  DemoLockIcon,
  SmartPosDeviceIcon,
} from "@/presentation/components/shared/ValaIcons";
import { SmartPosMockupFrame } from "@/presentation/components/simulator/SmartPosMockupFrame";

const DEMO_MODULES_OVERVIEW = [
  { code: "01", label: "Cobro USD/Bs y Pago Móvil validado con banco asociado" },
  { code: "02", label: "Mesas, comandas y chat interno mesonero-cocina" },
  { code: "03", label: "Stock por depósito, fiados y gastos por categoría" },
  { code: "04", label: "Cierre de caja, alertas y consultas con VALI IA" },
] as const;

export function SimulatorPromoSection({
  previewSlot,
}: {
  previewSlot: ResolvedMediaSlot;
  bcvRate?: number;
}) {
  return (
    <section className="py-14 sm:py-20" aria-labelledby="simulator-promo-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-[var(--vala-indigo)] via-[#221057] to-[#0E1E3E] px-6 py-10 text-white shadow-[0_32px_80px_-24px_rgba(27,14,68,0.55)] sm:px-10 sm:py-14 lg:px-14">
          {/* Zero-cost CSS radial glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full"
            style={{
              background:
                "radial-gradient(circle, oklch(0.7148 0.1257 215.22 / 0.24) 0%, transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full"
            style={{
              background:
                "radial-gradient(circle, oklch(0.5054 0.2552 288.49 / 0.34) 0%, transparent 70%)",
            }}
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Copy + Private Demo Request CTA */}
            <div className="lg:col-span-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-cyan-bright)]">
                Demostración privada · Acceso autorizado
              </p>

              <h2
                id="simulator-promo-heading"
                className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
              >
                ¿Quieres ver VALA POS por dentro? Solicita acceso a la demo privada
              </h2>

              <p className="mt-4 text-base leading-relaxed text-white/80">
                Para cuidar cada detalle de la experiencia, el recorrido interactivo en Smart POS está reservado bajo autorización administrativa de{" "}
                <strong className="font-semibold text-white">Solutions Systems 2526 C.A</strong>. Pide tu acceso aquí y te enviamos tu enlace personal.
              </p>

              <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-white/85 sm:grid-cols-2">
                {[
                  "12 módulos reales de la app nativa",
                  "Flujos de Retail, Mesas y Cocina KDS",
                  "Conciliación, Gastos y VALI IA",
                  "Enlace privado habilitado por asesor",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/simulador"
                  className="vala-btn-cyan inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl px-7 text-base font-extrabold"
                >
                  <DemoLockIcon className="h-4 w-4" />
                  Solicitar acceso a la demo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Visual: Custom R2 preview OR Locked Private Smart POS Frame (zero exposed screens) */}
            <div className="flex flex-col items-center lg:col-span-6">
              {previewSlot.url ? (
                <div className="overflow-hidden rounded-[1.5rem] border border-white/15 bg-black/25 shadow-2xl">
                  <MediaSlotRenderer
                    slot={previewSlot}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full max-w-[300px]">
                  <SmartPosMockupFrame compact modelLabel="SMART POS · ENTORNO PRIVADO">
                    <div className="flex aspect-[9/16] w-full flex-col justify-between bg-gradient-to-b from-[#170D3B] via-[#1C1147] to-[#0E1834] p-5 text-white">
                      <div className="flex items-center justify-between border-b border-white/12 pb-3">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--vala-cyan-bright)]">
                          <SmartPosDeviceIcon className="h-4 w-4" />
                          VALA POS
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/70">
                          <DemoLockIcon className="h-3.5 w-3.5 text-[var(--vala-cyan-bright)]" />
                          Acceso interno
                        </span>
                      </div>

                      <div className="my-auto space-y-2.5 py-4">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                          Qué incluye la demo autorizada
                        </p>
                        {DEMO_MODULES_OVERVIEW.map((mod) => (
                          <div
                            key={mod.code}
                            className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/6 px-3 py-2.5"
                          >
                            <span className="tabular-nums-strict text-[11px] font-extrabold text-[var(--vala-cyan-bright)]">
                              {mod.code}
                            </span>
                            <span className="text-xs font-medium leading-snug text-white/90">
                              {mod.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-xl border border-[var(--vala-cyan)]/30 bg-[var(--vala-cyan)]/10 p-3 text-center">
                        <p className="text-[11px] font-bold text-white">
                          Habilitación administrativa por enlace seguro
                        </p>
                      </div>
                    </div>
                  </SmartPosMockupFrame>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
