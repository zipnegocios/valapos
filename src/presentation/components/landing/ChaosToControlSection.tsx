"use client";

import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardList,
  MailCheck,
  PackageCheck,
  Receipt,
} from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { formatBs } from "@/domain/services/currency";
import { ValaBoltIcon } from "@/presentation/components/shared/ValaIcons";

type ComparisonMode = "manual" | "vala";

function PaperSheetIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </svg>
  );
}

function SpreadsheetGridIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
      <path d="M9 3v18" />
      <path d="M15 9v12" />
    </svg>
  );
}

export function ChaosToControlSection({ bcvRate }: { bcvRate: number }) {
  const [mode, setMode] = useState<ComparisonMode>("manual");
  const [hasInteracted, setHasInteracted] = useState(false);
  const manualTabRef = useRef<HTMLButtonElement>(null);
  const valaTabRef = useRef<HTMLButtonElement>(null);

  const isVala = mode === "vala";

  const selectMode = (nextMode: ComparisonMode) => {
    setHasInteracted(true);
    setMode(nextMode);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      if (e.key === "Home" || (e.key === "ArrowLeft" && mode === "vala") || (e.key === "ArrowRight" && mode === "vala")) {
        selectMode("manual");
        manualTabRef.current?.focus();
      } else {
        selectMode("vala");
        valaTabRef.current?.focus();
      }
    }
  };

  const blocks = [
    {
      id: "cobro",
      category: "Cobro en caja",
      manualIcon: AlertTriangle,
      valaIcon: CheckCircle2,
      manualText:
        "Calculando precios a tasa BCV y validando capturas —hasta por WhatsApp— mientras el cliente espera impaciente",
      manualTag: "Sin trazabilidad",
      valaHeadline: "Venta #1042 · $24.00",
      valaText: "Conversión automática a Bs (tasa BCV) y pago registrado al instante.",
      valaTag: "Orden en vivo",
      valaMeta: formatBs(24.0 * bcvRate),
    },
    {
      id: "inventario",
      category: "Inventario",
      manualIcon: ClipboardList,
      valaIcon: PackageCheck,
      manualText: "Creo que quedan 3 cajas... toca contar al cerrar",
      manualTag: null,
      valaHeadline: "Stock al día",
      valaText: "Cada venta descuenta tus productos automáticamente.",
      valaTag: null,
      valaMeta: null,
    },
    {
      id: "gastos",
      category: "Gastos del día",
      manualIcon: Receipt,
      valaIcon: Camera,
      manualText: "Papelitos y facturas arrugadas en la gaveta",
      manualTag: null,
      valaHeadline: "Gastos con foto",
      valaText: "$12.50 en insumos registrado con foto del recibo.",
      valaTag: null,
      valaMeta: null,
    },
    {
      id: "cierre",
      category: "Cierre del turno",
      manualIcon: AlertTriangle,
      valaIcon: MailCheck,
      manualText: "2 horas sacando cuentas y el Excel no cuadra",
      manualTag: null,
      valaHeadline: "Cierre listo en tu correo",
      valaText: "Resumen claro en PDF y Excel de lo que vendiste y ganaste.",
      valaTag: null,
      valaMeta: null,
    },
  ];

  return (
    <section
      id="como-funciona"
      className="relative py-16 sm:py-20 lg:py-24"
      aria-labelledby="chaos-heading"
    >
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 md:px-0">
        {/* Encabezado */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="chaos-heading"
            className="text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Tu negocio en un solo lugar, sin enredos.
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)] sm:text-lg">
            Deja atrás el cuaderno, las hojas sueltas y el Excel que nunca cuadra.
          </p>
        </div>

        {/* Toggle / Segmented Control único (100% manual, ícono arriba + texto abajo) */}
        <div className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label="Comparar operación manual frente a VALA POS"
            className="vala-glass-surface grid w-full max-w-md grid-cols-2 gap-1.5 rounded-2xl p-1.5 sm:w-auto sm:min-w-[380px]"
          >
            <button
              ref={manualTabRef}
              id="tab-manual"
              type="button"
              role="tab"
              aria-selected={!isVala}
              aria-controls="comparison-panel"
              tabIndex={!isVala ? 0 : -1}
              onClick={() => selectMode("manual")}
              onKeyDown={handleTabKeyDown}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-center text-xs font-bold transition-all duration-200 motion-reduce:transition-none sm:px-5 sm:text-sm ${
                !isVala
                  ? "bg-amber-100/95 text-amber-950 shadow-sm ring-1 ring-amber-400/50"
                  : "text-[var(--vala-muted)] hover:bg-white/60 hover:text-[var(--vala-indigo)]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <PaperSheetIcon />
                <span aria-hidden="true" className="text-[11px] font-semibold opacity-60">
                  +
                </span>
                <SpreadsheetGridIcon />
              </span>
              <span className="leading-tight">A papel y Excel</span>
            </button>

            <button
              ref={valaTabRef}
              id="tab-vala"
              type="button"
              role="tab"
              aria-selected={isVala}
              aria-controls="comparison-panel"
              tabIndex={isVala ? 0 : -1}
              onClick={() => selectMode("vala")}
              onKeyDown={handleTabKeyDown}
              className={`relative flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-center text-xs font-bold transition-all duration-200 motion-reduce:transition-none sm:px-5 sm:text-sm ${
                isVala
                  ? "bg-[var(--vala-indigo)] text-white shadow-md shadow-[var(--vala-indigo)]/25"
                  : "text-[var(--vala-indigo)] hover:bg-white/70"
              }`}
            >
              {!isVala && !hasInteracted && (
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 flex h-2.5 w-2.5"
                >
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--vala-accent,var(--vala-cyan))] opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--vala-accent,var(--vala-cyan))]" />
                </span>
              )}
              <ValaBoltIcon
                tone={isVala ? "cyan" : "brand"}
                className="h-5 w-5 shrink-0"
              />
              <span className="leading-tight">Con VALA POS</span>
            </button>
          </div>
        </div>

        {/* Tarjeta única que muta */}
        <div
          id="comparison-panel"
          role="tabpanel"
          aria-labelledby={isVala ? "tab-vala" : "tab-manual"}
          className={`mt-6 rounded-[1.75rem] border p-4 transition-colors duration-300 motion-reduce:transition-none sm:p-6 ${
            isVala
              ? "border-[var(--vala-indigo)]/20 bg-gradient-to-br from-[#2B146B]/95 via-[#1C0E4D]/95 to-[#0E2042]/95 text-white shadow-[0_24px_48px_-20px_rgba(38,17,131,0.45)]"
              : "border-amber-300/60 bg-gradient-to-br from-amber-50/90 via-orange-50/75 to-stone-100/90 text-amber-950 shadow-[0_18px_36px_-22px_rgba(146,64,14,0.25)]"
          }`}
        >
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
            {blocks.map((block) => {
              const Icon = isVala ? block.valaIcon : block.manualIcon;
              const tag = isVala ? block.valaTag : block.manualTag;

              return (
                <article
                  key={block.id}
                  className={`flex min-h-[144px] flex-col justify-between rounded-2xl border p-4 transition-all duration-300 motion-reduce:transition-none sm:min-h-[152px] sm:p-5 ${
                    isVala
                      ? "border-white/15 bg-white/10 backdrop-blur-sm"
                      : "border-amber-300/60 bg-white/80 backdrop-blur-sm"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                        isVala ? "text-[var(--vala-cyan-bright)]" : "text-amber-900/80"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      {block.category}
                    </span>

                    {tag && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isVala
                            ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/30"
                            : "bg-amber-500/15 text-amber-950 ring-1 ring-amber-400/40"
                        }`}
                      >
                        {tag}
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    {isVala ? (
                      <>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="tabular-nums-strict text-base font-extrabold text-white sm:text-[17px]">
                            {block.valaHeadline}
                          </h3>
                          {block.valaMeta && (
                            <span className="tabular-nums-strict text-xs font-semibold text-[var(--vala-cyan-bright)]">
                              {block.valaMeta}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                          {block.valaText}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-medium leading-relaxed text-amber-950/90 sm:text-[15px]">
                        &ldquo;{block.manualText}&rdquo;
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Fila minimalista de cierre */}
        <p className="mt-6 text-center text-xs font-semibold tracking-wide text-[var(--vala-muted)] sm:text-sm">
          Sin calculadora{" "}
          <span aria-hidden="true" className="mx-2 text-[var(--vala-indigo)]/35">
            ·
          </span>{" "}
          Sin papelitos{" "}
          <span aria-hidden="true" className="mx-2 text-[var(--vala-indigo)]/35">
            ·
          </span>{" "}
          Cierre en minutos
        </p>
      </div>
    </section>
  );
}
