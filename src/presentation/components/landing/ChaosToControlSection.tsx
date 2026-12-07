"use client";

import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ClipboardList,
  NotebookPen,
  Receipt,
} from "lucide-react";
import { useState } from "react";
import { formatBs, formatUsd } from "@/domain/services/currency";
import { ValaBoltIcon } from "@/presentation/components/shared/ValaIcons";

const PAIN_POINTS = [
  {
    icon: Calculator,
    chaosTitle: "Esperando el capture de Pago Móvil",
    chaosDesc: "Pegado al teléfono revisando el banco en plena cola, o sin poder darle claves bancarias a quien atiende caja.",
    valaTitle: "Pago Móvil validado con tu banco asociado",
    valaDesc: "Validación automática compatible con los bancos asociados al sistema: confirmas al instante sin compartir claves.",
  },
  {
    icon: NotebookPen,
    chaosTitle: "Lápiz, papel y sistemas por separado",
    chaosDesc: "El punto de venta por un lado, el cuaderno de inventario por otro y la calculadora sacando cuentas a tasa de ayer.",
    valaTitle: "Solución 360° integrada en un solo equipo",
    valaDesc: "Ventas USD/Bs a tasa BCV, descuento vivo de stock y alertas de inventario bajo en un mismo flujo ágil.",
  },
  {
    icon: Receipt,
    chaosTitle: "Gastos del negocio regados sin soporte",
    chaosDesc: "Pagas servicios, alquiler, insumos, transporte o nómina en efectivo y al final del mes no sabes dónde quedó la ganancia.",
    valaTitle: "Módulo de registro de gastos por categoría",
    valaDesc: "Registra Servicios, Alquiler, Impuestos, Insumos, Mantenimiento, Nómina, Marketing o Transporte con foto del recibo.",
  },
  {
    icon: ClipboardList,
    chaosTitle: "Fiados en papelitos y cierres eternos",
    chaosDesc: "Cuentas por cobrar anotadas en cuadernos sueltos y horas perdidas cuadrando la caja al terminar la jornada.",
    valaTitle: "Fiados claros y cierre directo al correo",
    valaDesc: "Lleva el control de clientes con saldo pendiente y recibe tu cierre diario conciliado en PDF y Excel.",
  },
];

export function ChaosToControlSection({ bcvRate }: { bcvRate: number }) {
  const [sliderValue, setSliderValue] = useState(72);

  const isValaDominant = sliderValue >= 50;

  return (
    <section
      id="como-funciona"
      className="relative py-16 sm:py-22 lg:py-24"
      aria-labelledby="chaos-heading"
    >
      <div className="w-full px-4 sm:px-6 md:px-0">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-violet)]">
            Adiós al lápiz, al papel y a los captures
          </p>
          <h2
            id="chaos-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Lo que hoy te quita tiempo en el mostrador, VALA POS lo resuelve en un solo sitio
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)] sm:text-lg">
            Desliza para comparar el día a día tradicional frente a operar tu negocio con <strong className="font-semibold text-[var(--vala-indigo)]">VALA POS</strong>.
          </p>
        </div>

        {/* Interactive Before ↔ With VALA Tactile Frosted Glass Slider Stage */}
        <div className="vala-glass-surface mt-10 rounded-[2rem] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSliderValue(15)}
                className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-colors sm:text-sm ${
                  !isValaDominant
                    ? "bg-amber-100 text-amber-950 ring-1 ring-amber-400/60"
                    : "bg-white/70 text-[var(--vala-muted)] ring-1 ring-[var(--vala-indigo)]/10"
                }`}
              >
                Antes (manual)
              </button>
              <button
                type="button"
                onClick={() => setSliderValue(85)}
                className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-colors sm:text-sm ${
                  isValaDominant
                    ? "bg-[var(--vala-indigo)] text-white shadow-md shadow-[var(--vala-indigo)]/25"
                    : "bg-white/70 text-[var(--vala-muted)] ring-1 ring-[var(--vala-indigo)]/10"
                }`}
              >
                Con VALA POS
              </button>
            </div>
            <span className="text-xs font-semibold text-[var(--vala-muted)]">
              Desliza el control para comparar
            </span>
          </div>

          {/* Visual Comparison Canvas */}
          <div className="relative overflow-hidden rounded-2xl border border-[var(--vala-indigo)]/12">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Left Panel: Chaos State (Frosted Warm Light Amber Glass) */}
              <div
                className="relative bg-gradient-to-br from-amber-50/90 via-orange-50/70 to-rose-50/80 p-5 sm:p-7 transition-opacity duration-300"
                style={{ opacity: Math.max(0.38, 1 - sliderValue / 145) }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-950">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Operación manual
                  </span>
                  <span className="text-xs font-semibold text-amber-950/75">Sin trazabilidad</span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-amber-300/60 bg-white/80 p-3.5 shadow-sm backdrop-blur-sm">
                    <p className="text-xs font-bold text-amber-950">Cuaderno de ventas — Turno tarde</p>
                    <p className="mt-1 text-xs text-amber-950/80">
                      &ldquo;2 combos + 1 refresco — pagó mitad $ y mitad Pago Móvil (ref en el teléfono del dueño)&rdquo;
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-rose-200 bg-white/80 p-3 backdrop-blur-sm">
                      <p className="text-[11px] font-bold text-rose-800">Pago Móvil</p>
                      <p className="tabular-nums-strict mt-0.5 text-sm font-extrabold text-rose-950">
                        Esperando capture...
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-white/80 p-3 backdrop-blur-sm">
                      <p className="text-[11px] font-bold text-amber-900">Gastos y fiados</p>
                      <p className="mt-0.5 text-sm font-extrabold text-amber-950">
                        Anotados en papelitos
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Panel: With VALA State (Deep Translucent Purple Glass) */}
              <div
                className="relative bg-gradient-to-br from-[#2B146B]/95 via-[#1C0E4D]/95 to-[#0E2042]/95 p-5 text-white sm:p-7 transition-opacity duration-300"
                style={{ opacity: Math.max(0.42, sliderValue / 100) }}
              >
                <div className="flex items-center justify-between">
                  <span
                    data-vala-bolt-trigger
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--vala-cyan)]/20 px-3 py-1 text-xs font-extrabold text-[var(--vala-cyan-bright)]"
                  >
                    <ValaBoltIcon tone="cyan" className="h-4 w-4" />
                    Con VALA POS
                  </span>
                  <span className="text-xs font-semibold text-white/75">Orden en vivo</span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-white/15 bg-white/12 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--vala-cyan-bright)]">Venta #1042 · Pago Móvil</span>
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Validado con banco
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="tabular-nums-strict text-xl font-extrabold">
                        {formatUsd(24.0)}
                      </span>
                      <span className="tabular-nums-strict text-xs font-semibold text-white/85">
                        {formatBs(24.0 * bcvRate)} · Ref #884120
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-white/12 bg-white/8 p-3">
                      <p className="text-[11px] font-semibold text-white/70">Gastos con respaldo</p>
                      <p className="tabular-nums-strict mt-0.5 text-sm font-extrabold text-[var(--vala-cyan-bright)]">
                        {formatUsd(12.5)} · Foto OK
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/12 bg-white/8 p-3">
                      <p className="text-[11px] font-semibold text-white/70">Cierre del turno</p>
                      <p className="mt-0.5 text-sm font-extrabold text-emerald-300">
                        PDF + Excel listo
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Range Slider Control */}
            <div className="border-t border-[var(--vala-indigo)]/10 bg-white/65 px-4 py-3.5 backdrop-blur-sm sm:px-6">
              <label htmlFor="chaos-vala-range" className="sr-only">
                Comparar operación manual antes frente a VALA POS
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-amber-900">Antes</span>
                <input
                  id="chaos-vala-range"
                  type="range"
                  min={0}
                  max={100}
                  value={sliderValue}
                  onChange={(e) => setSliderValue(Number(e.target.value))}
                  className="h-3 flex-1 cursor-pointer appearance-none rounded-full bg-gradient-to-r from-amber-300 via-[var(--vala-violet)] to-[var(--vala-cyan)] accent-[var(--vala-indigo)]"
                />
                <span className="text-xs font-bold text-[var(--vala-indigo)]">Con VALA</span>
              </div>
            </div>
          </div>

          {/* 4 Pain-to-Relief Frosted Glass Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PAIN_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.chaosTitle}
                  className="vala-glass-subcard vala-hover-lift rounded-2xl p-4"
                >
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                      isValaDominant
                        ? "bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)]"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-[var(--vala-indigo)]">
                    {isValaDominant ? item.valaTitle : item.chaosTitle}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--vala-muted)]">
                    {isValaDominant ? item.valaDesc : item.chaosDesc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
