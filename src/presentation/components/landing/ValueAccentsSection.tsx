"use client";

import { Bot, Layers, Sparkles, Users } from "lucide-react";
import { useState } from "react";
import { formatBs, formatUsd } from "@/domain/services/currency";

const VALI_PROMPTS = [
  {
    q: "¿Cuánto vendí hoy en Pago Móvil?",
    a: (rate: number) =>
      `Según las ventas registradas hoy en tu VALA POS, el total por Pago Móvil suma ${formatUsd(184.0)} (${formatBs(184.0 * rate)}) en 19 transacciones con referencia anotada.`,
  },
  {
    q: "¿Qué productos están cerca de stock mínimo?",
    a: () =>
      "En tu inventario actual hay 2 productos cerca del mínimo configurado: Café Molido 500g (4 und. en Estante A2) y Vaso Térmico 12oz (12 und.).",
  },
  {
    q: "¿Cuál fue el balance entre ingresos y gastos?",
    a: (rate: number) =>
      `Hoy registraste ${formatUsd(412.5)} en ventas y ${formatUsd(38.0)} en gastos con recibo adjunto, dejando un balance operativo diario de ${formatUsd(374.5)} (${formatBs(374.5 * rate)}).`,
  },
];

export function ValueAccentsSection({ bcvRate }: { bcvRate: number }) {
  const [promptIdx, setPromptIdx] = useState(0);
  const activePrompt = VALI_PROMPTS[promptIdx] ?? VALI_PROMPTS[0];

  return (
    <section className="py-16 sm:py-22" aria-labelledby="accents-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full bg-[var(--vala-violet)]/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
            Respaldo operativo real
          </span>
          <h2
            id="accents-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Más visibilidad sobre tu equipo, tus márgenes y tus datos del día
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Card 1: Multiusuario, Multibanco y Trazabilidad */}
          <article className="vala-card vala-hover-lift rounded-[2rem] p-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)] shadow-md">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold text-[var(--vala-indigo)]">
              Multiusuario, multibanco y trazabilidad por turno
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--vala-muted)]">
              Asigna accesos diferenciados para tu equipo y utiliza tu misma empresa en varios dispositivos Android o Smart POS Newland. Cada cobro, gasto y cierre queda asociado al usuario responsable y al banco utilizado.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-lg bg-[var(--vala-canvas)] px-2.5 py-1 text-[var(--vala-indigo)]">
                Roles por usuario
              </span>
              <span className="rounded-lg bg-[var(--vala-canvas)] px-2.5 py-1 text-[var(--vala-indigo)]">
                Multibanco
              </span>
              <span className="rounded-lg bg-[var(--vala-canvas)] px-2.5 py-1 text-[var(--vala-indigo)]">
                Varios dispositivos
              </span>
            </div>
          </article>

          {/* Card 2: Inventario, Almacenes y Márgenes */}
          <article className="vala-card vala-hover-lift rounded-[2rem] p-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--vala-violet)] to-[var(--vala-indigo)] text-white shadow-md">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-extrabold text-[var(--vala-indigo)]">
              Almacenes, estanterías y márgenes claros desde el catálogo
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--vala-muted)]">
              Organiza tus entradas y salidas de mercancía por almacén y estantería, define alertas de stock mínimo y configura costos y precios en tu catálogo para conocer qué productos impulsan realmente tu negocio.
            </p>
            <div className="mt-5 rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] p-3">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--vala-indigo)]">
                <span>Top rotación · Café Especial</span>
                <span className="tabular-nums-strict text-emerald-700">Stock activo</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--vala-indigo)]/10">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[var(--vala-violet)] to-[var(--vala-cyan)]" />
              </div>
            </div>
          </article>

          {/* Card 3: VALI IA Interactive Animated Chat Bubble */}
          <article className="vala-card-dark rounded-[2rem] p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--vala-cyan)]/20 text-[var(--vala-cyan-bright)]">
                <Bot className="h-6 w-6" />
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--vala-cyan)]/15 px-3 py-1 text-[11px] font-extrabold text-[var(--vala-cyan-bright)]">
                <Sparkles className="h-3.5 w-3.5" />
                VALI IA · Asistente 24/7
              </span>
            </div>

            <h3 className="mt-5 text-xl font-extrabold">
              Pregunta por tu negocio en lenguaje natural
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">
              VALI IA es un motor de inteligencia artificial que analiza la información que procesas en tu Smart POS o aplicativo para responder consultas del día a día con base en los datos registrados en el sistema.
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
