"use client";

import { Bell, ShieldCheck, Users } from "lucide-react";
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
      `Alerta de stock mínimo en Café Molido 500g (4 und.) y Refresco 1.5L (6 und.). Además hay 3 cuentas por cobrar (fiados) pendientes por un total de ${formatUsd(34.5)}.`,
  },
];

export function ValueAccentsSection({ bcvRate }: { bcvRate: number }) {
  const [promptIdx, setPromptIdx] = useState(0);
  const activePrompt = VALI_PROMPTS[promptIdx] ?? VALI_PROMPTS[0];

  return (
    <section id="vali-ia" className="py-16 sm:py-22" aria-labelledby="accents-heading">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-violet)]">
            Tu negocio clarito a cualquier hora
          </p>
          <h2
            id="accents-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Pregunta por tu comercio sin llamar al empleado y recibe alertas a tiempo
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)]">
            Delega la caja con permisos por rol y consulta ventas, inventario o cierres al instante con VALI IA.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Card 1: Bancos asociados, Multiusuario y Alertas */}
          <article className="vala-glass-surface vala-hover-lift flex flex-col justify-between rounded-[2rem] p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)] shadow-md">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-[var(--vala-indigo)]">
                Tu banco asociado, equipo por roles y alertas en vivo
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--vala-muted)]">
                Trabaja con el banco asociado de tu preferencia y da acceso a tu equipo sin compartir claves bancarias ni reportes sensibles.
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
            </div>

            <div className="mt-6 space-y-2.5 border-t border-[var(--vala-indigo)]/10 pt-4">
              <div className="vala-glass-subcard flex items-start gap-3 rounded-xl p-3">
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="text-xs font-extrabold text-[var(--vala-indigo)]">
                    Stock bajo · Café Molido 500g
                  </p>
                  <p className="text-[11px] text-[var(--vala-muted)]">
                    Quedan 4 und. en Estante A2 · Hace 8 min
                  </p>
                </div>
              </div>
              <div className="vala-glass-subcard flex items-start gap-3 rounded-xl p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs font-extrabold text-[var(--vala-indigo)]">
                    Turno cerrado · Cajero 1
                  </p>
                  <p className="tabular-nums-strict text-[11px] text-[var(--vala-muted)]">
                    {`Cuadre conciliado: ${formatUsd(412.5)} (${formatBs(412.5 * bcvRate)})`}
                  </p>
                </div>
              </div>
            </div>
          </article>

          {/* Card 2: VALI IA Interactive Animated Chat Bubble (Dark Purple Liquid Glass Accent) */}
          <article className="vala-liquid-glass flex flex-col justify-between rounded-[2rem] p-6 text-white sm:p-7 lg:col-span-7">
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
