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
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#C4B5FD]">
            Adiós al lápiz, al papel y a los captures
          </p>
          <h2
            id="chaos-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
          >
            Lo que hoy te quita tiempo en el mostrador, VALA POS lo resuelve en un solo sitio
          </h2>
          <p className="mt-3 text-base text-white/80 sm:text-lg">
            Desliza para comparar el día a día tradicional frente a operar tu negocio con <strong className="font-semibold text-white">VALA POS</strong>.
          </p>
        </div>

        {/* Interactive Before ↔ With VALA Tactile Glass Slider Stage */}
        <div className="vala-glass-surface mt-10 rounded-[2rem] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSliderValue(15)}
                className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-colors sm:text-sm ${
                  !isValaDominant
                    ? "bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/50"
                    : "bg-white/8 text-white/75 hover:bg-white/12"
                }`}
              >
                Antes (manual)
              </button>
              <button
                type="button"
                onClick={() => setSliderValue(85)}
                className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-colors sm:text-sm ${
                  isValaDominant
                    ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/30"
                    : "bg-white/8 text-white/75 hover:bg-white/12"
                }`}
              >
                Con VALA POS
              </button>
            </div>
            <span className="text-xs font-semibold text-white/75">
              Desliza el control para comparar
            </span>
          </div>

          {/* Visual Comparison Canvas */}
          <div className="relative overflow-hidden rounded-2xl border border-white/14">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Left Panel: Chaos State (Frosted Warm Dark Amber Glass) */}
              <div
                className="relative bg-gradient-to-br from-[#2B1726]/90 via-[#221226]/90 to-[#190D24]/95 p-5 sm:p-7 transition-opacity duration-300"
                style={{ opacity: Math.max(0.38, 1 - sliderValue / 145) }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/18 px-3 py-1 text-xs font-extrabold text-amber-200">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Operación manual
                  </span>
                  <span className="text-xs font-semibold text-amber-200/80">Sin trazabilidad</span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-amber-300/20 bg-white/8 p-3.5">
                    <p className="text-xs font-bold text-amber-200">Cuaderno de ventas — Turno tarde</p>
                    <p className="mt-1 text-xs text-white/80">
                      &ldquo;2 combos + 1 refresco — pagó mitad $ y mitad Pago Móvil (ref en el teléfono del dueño)&rdquo;
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-rose-300/20 bg-white/8 p-3">
                      <p className="text-[11px] font-bold text-rose-200">Pago Móvil</p>
                      <p className="tabular-nums-strict mt-0.5 text-sm font-extrabold text-white">
                        Esperando capture...
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-300/20 bg-white/8 p-3">
                      <p className="text-[11px] font-bold text-amber-200">Gastos y fiados</p>
                      <p className="mt-0.5 text-sm font-extrabold text-white">
                        Anotados en papelitos
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Panel: With VALA State */}
              <div
                className="relative bg-gradient-to-br from-[#2B146B]/85 via-[#1C0E4D]/90 to-[#0E2042]/90 p-5 text-white sm:p-7 transition-opacity duration-300"
                style={{ opacity: Math.max(0.42, sliderValue / 100) }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--vala-cyan)]/20 px-3 py-1 text-xs font-extrabold text-[var(--vala-cyan-bright)]">
                    <ValaBoltIcon className="h-3.5 w-3.5" />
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
            <div className="border-t border-white/12 bg-black/25 px-4 py-3.5 sm:px-6">
              <label htmlFor="chaos-vala-range" className="sr-only">
                Comparar operación manual antes frente a VALA POS
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-amber-200">Antes</span>
                <input
                  id="chaos-vala-range"
                  type="range"
                  min={0}
                  max={100}
                  value={sliderValue}
                  onChange={(e) => setSliderValue(Number(e.target.value))}
                  className="h-3 flex-1 cursor-pointer appearance-none rounded-full bg-gradient-to-r from-amber-400 via-[#8B5CF6] to-[var(--vala-cyan)] accent-[var(--vala-cyan-bright)]"
                />
                <span className="text-xs font-bold text-[var(--vala-cyan-bright)]">Con VALA</span>
              </div>
            </div>
          </div>

          {/* 4 Pain-to-Relief Glass Cards */}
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
                        ? "bg-[#7C3AED]/35 text-[var(--vala-cyan-bright)] ring-1 ring-[#C4B5FD]/30"
                        : "bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/30"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-white">
                    {isValaDominant ? item.valaTitle : item.chaosTitle}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/78">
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
