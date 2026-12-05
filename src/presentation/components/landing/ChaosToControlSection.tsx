"use client";

import {
  AlertTriangle,
  ArrowLeftRight,
  Calculator,
  CheckCircle2,
  ClipboardList,
  NotebookPen,
  Receipt,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { formatBs, formatUsd } from "@/domain/services/currency";

const PAIN_POINTS = [
  {
    icon: Calculator,
    chaosTitle: "Calculadora en mano en cada cobro",
    chaosDesc: "Sacar cuentas entre USD y Bolívares en hora pico frena la fila y genera errores al dar vuelto.",
    valaTitle: "Conversión dual instantánea",
    valaDesc: "Muestra el total en USD y Bs con la tasa de referencia BCV y acepta pagos combinados sin enredos.",
  },
  {
    icon: NotebookPen,
    chaosTitle: "Cuadernos y notas sueltas de inventario",
    chaosDesc: "Te enteras que se acabó un producto estrella justo cuando el cliente ya lo pidió en mostrador.",
    valaTitle: "Descuento vivo y alerta de stock mínimo",
    valaDesc: "Cada venta rebaja el inventario al instante por almacén y te avisa antes de quedarte sin mercancía.",
  },
  {
    icon: Receipt,
    chaosTitle: "Gastos del día sin respaldo claro",
    chaosDesc: "Sacas efectivo de la caja para hielo, insumos o delivery y al cerrar nadie recuerda dónde quedó.",
    valaTitle: "Egresos registrados con foto del comprobante",
    valaDesc: "Anota gastos en USD o Bs en segundos y guarda la foto del recibo para que el balance cuadre.",
  },
  {
    icon: ClipboardList,
    chaosTitle: "Horas perdidas cuadrando al final del turno",
    chaosDesc: "Sumar capturas de Pago Móvil, vouchers y billetes a las 10 de la noche agota a cualquiera.",
    valaTitle: "Cierre convencional ordenado al correo",
    valaDesc: "Concilia por método de pago, impuestos, propinas y usuario responsable con reporte PDF y Excel.",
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
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--vala-indigo)]/6 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
            <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--vala-violet)]" />
            Del caos diario al control real
          </span>
          <h2
            id="chaos-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Deja atrás el cuaderno, la calculadora y las cuentas a última hora
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)] sm:text-lg">
            Desliza para ver cómo cambia el mostrador de un comercio venezolano cuando pasa de procesos manuales a <strong className="font-semibold text-[var(--vala-indigo)]">VALA POS</strong>.
          </p>
        </div>

        {/* Interactive Before ↔ With VALA Tactile Slider Stage */}
        <div className="mt-10 rounded-[2rem] border border-[var(--vala-indigo)]/10 bg-white p-4 shadow-[0_24px_60px_-28px_rgba(27,14,68,0.22)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSliderValue(15)}
                className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-colors sm:text-sm ${
                  !isValaDominant
                    ? "bg-amber-100 text-amber-950 ring-1 ring-amber-400/60"
                    : "bg-[var(--vala-canvas)] text-[var(--vala-muted)]"
                }`}
              >
                Antes (manual)
              </button>
              <button
                type="button"
                onClick={() => setSliderValue(85)}
                className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition-colors sm:text-sm ${
                  isValaDominant
                    ? "bg-[var(--vala-indigo)] text-white"
                    : "bg-[var(--vala-canvas)] text-[var(--vala-muted)]"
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
          <div className="relative overflow-hidden rounded-2xl border border-[var(--vala-indigo)]/10">
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Left Panel: Chaos State */}
              <div
                className="relative bg-gradient-to-br from-amber-50 via-orange-50/60 to-rose-50/70 p-5 sm:p-7 transition-opacity duration-300"
                style={{ opacity: Math.max(0.35, 1 - sliderValue / 145) }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-900">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Operación manual
                  </span>
                  <span className="text-xs font-semibold text-amber-900/70">Sin trazabilidad</span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-amber-300/60 bg-white/85 p-3.5 shadow-sm">
                    <p className="text-xs font-bold text-amber-900">Cuaderno de ventas — Turno tarde</p>
                    <p className="mt-1 text-xs text-amber-950/75">
                      &ldquo;2 combos + 1 refresco — pagó mitad $ y mitad Pago Móvil (ref en el teléfono del dueño)&rdquo;
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-rose-200 bg-white/85 p-3">
                      <p className="text-[11px] font-bold text-rose-800">Calculadora</p>
                      <p className="tabular-nums-strict mt-0.5 text-sm font-extrabold text-rose-950">
                        ¿Tasa de ayer o hoy?
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-white/85 p-3">
                      <p className="text-[11px] font-bold text-amber-800">Gastos en caja</p>
                      <p className="mt-0.5 text-sm font-extrabold text-amber-950">
                        3 recibos perdidos
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Panel: With VALA State */}
              <div
                className="relative bg-gradient-to-br from-[var(--vala-indigo)] via-[#25135C] to-[#14294A] p-5 text-white sm:p-7 transition-opacity duration-300"
                style={{ opacity: Math.max(0.38, sliderValue / 100) }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--vala-cyan)]/20 px-3 py-1 text-xs font-extrabold text-[var(--vala-cyan-bright)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Con VALA POS
                  </span>
                  <span className="text-xs font-semibold text-white/75">Orden en vivo</span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-white/15 bg-white/10 p-3.5 backdrop-blur">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--vala-cyan-bright)]">Venta #1042 · Multimoneda</span>
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Stock descontado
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
            <div className="border-t border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] px-4 py-3.5 sm:px-6">
              <label htmlFor="chaos-vala-range" className="sr-only">
                Comparar operación manual antes frente a VALA POS
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-amber-800">Antes</span>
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

          {/* 4 Pain-to-Relief Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PAIN_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.chaosTitle}
                  className="vala-hover-lift rounded-2xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/70 p-4"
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
