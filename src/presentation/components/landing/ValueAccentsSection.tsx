"use client";

import { Layers, Users } from "lucide-react";
import { useState } from "react";
import { formatBs, formatUsd } from "@/domain/services/currency";
import { ValiNodeIcon } from "@/presentation/components/shared/ValaIcons";

const VALI_PROMPTS = [
  {
    q: "¿Qué está pasando en mi restaurante ahora?",
    a: (rate: number) =>
      `Tienes 4 mesas abiertas, 2 pedidos despachados en cocina y ventas del día por ${formatUsd(268.0)} (${formatBs(268.0 * rate)}). ¿Deseas que envíe el resumen detallado a tu correo?`,
  },
  {
    q: "¿Cuánto llevo en gastos de Servicios e Insumos?",
    a: (rate: number) =>
      `Esta semana registraste ${formatUsd(92.0)} (${formatBs(92.0 * rate)}) en Servicios, Insumos y Transporte con comprobantes guardados, dejando un balance positivo de ${formatUsd(418.5)}.`,
  },
  {
    q: "¿Qué productos están bajos y qué fiados faltan?",
    a: () =>
      "Alerta de stock mínimo en Café Molido 500g (4 und.) y Refresco 1.5L (6 und.). Además hay 3 cuentas por cobrar (fiados) pendientes por un total de $34,50.",
  },
];

export function ValueAccentsSection({ bcvRate }: { bcvRate: number }) {
  const [promptIdx, setPromptIdx] = useState(0);
  const activePrompt = VALI_PROMPTS[promptIdx] ?? VALI_PROMPTS[0];

  return (
    <section id="vali-ia" className="py-16 sm:py-22" aria-labelledby="accents-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-violet)]">
            Tu negocio clarito a cualquier hora
          </p>
          <h2
            id="accents-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Pregunta por tu comercio sin llamar al empleado y recibe alertas a tiempo
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Card 1: Bancos asociados, Multiusuario y Alertas */}
          <article className="vala-glass-surface vala-hover-lift rounded-[2rem] p-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)] shadow-md">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold text-[var(--vala-indigo)]">
              Tu banco asociado, equipo por roles y alertas en vivo
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--vala-muted)]">
              Trabaja con el banco asociado de tu preferencia y da acceso a tu equipo sin compartir claves bancarias. Recibe alertas oportunas de inventario bajo y actividad relevante en tu negocio.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-lg bg-white/80 px-2.5 py-1 text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/10">
                Bancos asociados
              </span>
              <span className="rounded-lg bg-white/80 px-2.5 py-1 text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/10">
                Roles de usuario
              </span>
              <span className="rounded-lg bg-white/80 px-2.5 py-1 text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/10">
                Alertas activas
              </span>
            </div>
          </article>

          {/* Card 2: Módulo de Gastos y Cuentas Fiadas */}
          <article className="vala-glass-surface vala-hover-lift rounded-[2rem] p-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--vala-violet)] to-[var(--vala-indigo)] text-white shadow-md">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold text-[var(--vala-indigo)]">
              Registro de gastos por categoría y cuentas por cobrar (fiados)
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--vala-muted)]">
              Clasifica cada salida en Servicios, Alquiler, Impuestos, Insumos, Mantenimiento, Nómina, Marketing, Transporte u Otros, y mantén al día las cuentas fiadas de tus clientes para conocer tu balance real.
            </p>
            <div className="vala-glass-subcard mt-5 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--vala-indigo)]">
                <span>Balance diario · Ingresos vs Gastos</span>
                <span className="tabular-nums-strict text-emerald-700">Al día</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--vala-indigo)]/10">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[var(--vala-violet)] to-[var(--vala-cyan)]" />
              </div>
            </div>
          </article>

          {/* Card 3: VALI IA Interactive Animated Chat Bubble (Dark Purple Liquid Glass Accent) */}
          <article className="vala-liquid-glass rounded-[2rem] p-6 text-white">
            <div className="flex items-center justify-between border-b border-white/12 pb-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--vala-cyan)]/20 text-[var(--vala-cyan-bright)]">
                <ValiNodeIcon className="h-6 w-6" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                VALI IA · Asistente 24/7
              </span>
            </div>

            <h3 className="mt-5 text-xl font-extrabold">
              Pregúntale a VALI IA qué pasa en tu local a cualquier hora
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              VALI IA explora toda la operación registrada en tu negocio para responderte en lenguaje natural sin tener que llamar al empleado, e incluso enviarte el reporte al correo electrónico.
            </p>

            {/* Interactive prompt chips */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {VALI_PROMPTS.map((item, idx) => (
                <button
                  key={item.q}
                  type="button"
                  onClick={() => setPromptIdx(idx)}
                  className={`min-h-[44px] rounded-xl px-3 py-1.5 text-left text-xs font-bold transition-colors ${
                    idx === promptIdx
                      ? "bg-[var(--vala-cyan)] text-[#0F0729]"
                      : "bg-white/10 text-white/85 hover:bg-white/18"
                  }`}
                >
                  {item.q}
                </button>
              ))}
            </div>

            {/* Animated Answer Bubble */}
            <div
              key={promptIdx}
              className="animate-vala-pop mt-3.5 rounded-2xl border border-[var(--vala-cyan)]/30 bg-white/10 p-3.5 text-xs leading-relaxed text-white/95"
            >
              <p className="font-bold text-[var(--vala-cyan-bright)]">VALI IA responde:</p>
              <p className="tabular-nums-strict mt-1">{activePrompt.a(bcvRate)}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
