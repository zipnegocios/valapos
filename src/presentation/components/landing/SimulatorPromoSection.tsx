"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Play, Sparkles } from "lucide-react";
import { useState } from "react";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";
import { SmartPosMockupFrame } from "@/presentation/components/simulator/SmartPosMockupFrame";

const PREVIEW_TABS = [
  {
    id: "pago",
    label: "Cobro USD/Bs",
    imagePath: "/manual-vala/09-venta-retail/procesar-pago-3-2.png",
    alt: "Pantalla real de cobro multimoneda USD y Bolívares en VALA POS",
  },
  {
    id: "cierre",
    label: "Conciliación",
    imagePath: "/manual-vala/08-reportes-conciliacion/cierre-y-conciliacion-1.png",
    alt: "Pantalla real de cierre y conciliación en VALA POS",
  },
  {
    id: "vali",
    label: "VALI IA",
    imagePath: "/manual-vala/12-vali-ia/chat-con-vali-ia-todo-referente-a-tu-negocio.png",
    alt: "Pantalla real del asistente VALI IA en VALA POS",
  },
] as const;

export function SimulatorPromoSection({
  previewSlot,
}: {
  previewSlot: ResolvedMediaSlot;
  bcvRate?: number;
}) {
  const [activeTab, setActiveTab] = useState(0);
  const current = PREVIEW_TABS[activeTab] ?? PREVIEW_TABS[0];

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
            {/* Copy + Luminous CTA */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--vala-cyan)]/35 bg-[var(--vala-cyan)]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                <Sparkles className="h-3.5 w-3.5" />
                Capturas reales · Sin descargas
              </span>

              <h2
                id="simulator-promo-heading"
                className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
              >
                Recorre las pantallas reales de VALA POS dentro de un Smart POS
              </h2>

              <p className="mt-4 text-base leading-relaxed text-white/80">
                Navega paso a paso por los 12 módulos reales de la aplicación: venta rápida en USD/Bs, mesas y cocina KDS, inventario por almacén, cierre de caja y el chat con{" "}
                <strong className="font-bold text-[var(--vala-cyan-bright)]">VALI IA</strong>.
              </p>

              <ul className="mt-5 grid grid-cols-1 gap-2 text-sm text-white/85 sm:grid-cols-2">
                {[
                  "Interfaz 100% fiel a la app móvil",
                  "Saltos de pantalla por módulo",
                  "Flujos de Retail y Restaurantes",
                  "Conciliación, Gastos y VALI IA",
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
                    Explorar recorrido en Smart POS
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Real Smart POS Mockup Displaying Real Flutter App Screenshots */}
            <div className="flex flex-col items-center lg:col-span-6">
              {previewSlot.url ? (
                <div className="overflow-hidden rounded-[1.5rem] border border-white/15 bg-black/25 shadow-2xl">
                  <MediaSlotRenderer
                    slot={previewSlot}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              ) : (
                <>
                  <div className="mb-4 flex flex-wrap justify-center gap-2">
                    {PREVIEW_TABS.map((tab, idx) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(idx)}
                        className={`min-h-[44px] rounded-xl px-3.5 text-xs font-extrabold transition-all ${
                          idx === activeTab
                            ? "bg-[var(--vala-cyan)] text-[#0F0729] shadow-md"
                            : "border border-white/20 bg-white/10 text-white/85 hover:bg-white/18"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="w-full max-w-[280px] transition-transform duration-300 lg:rotate-[1.5deg] lg:hover:rotate-0">
                    <SmartPosMockupFrame compact modelLabel="SMART POS · VISTA REAL">
                      <div className="aspect-[9/17] w-full overflow-hidden bg-[#141126]">
                        <img
                          key={current.id}
                          src={current.imagePath}
                          alt={current.alt}
                          loading="lazy"
                          decoding="async"
                          className="animate-vala-pop h-full w-full object-cover object-top"
                        />
                      </div>
                    </SmartPosMockupFrame>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
