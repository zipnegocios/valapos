"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Hand,
  Layers,
  RotateCcw,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { REAL_APP_TOUR_FLOWS } from "@/domain/data/manual-vala-tours";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";
import {
  SmartPosDeviceIcon,
  ValaBoltIcon,
  WhatsAppIcon,
} from "@/presentation/components/shared/ValaIcons";
import { SmartPosMockupFrame } from "@/presentation/components/simulator/SmartPosMockupFrame";

export function RealAppTour({
  whatsappNumber,
  accessMode = "authorized_client",
}: {
  whatsappNumber: string;
  accessMode?: "admin" | "authorized_client";
}) {
  const modal = useAcquisitionModal();
  const [flowIdx, setFlowIdx] = useState(0);
  const [screenIdx, setScreenIdx] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const touchStartX = useRef<number | null>(null);

  const activeFlow = REAL_APP_TOUR_FLOWS[flowIdx] ?? REAL_APP_TOUR_FLOWS[0];
  const activeScreen = activeFlow.screens[screenIdx] ?? activeFlow.screens[0];
  const isFirst = screenIdx === 0;
  const isLast = screenIdx === activeFlow.screens.length - 1;

  const selectFlow = useCallback((nextFlowIdx: number) => {
    setDirection("next");
    setFlowIdx(nextFlowIdx);
    setScreenIdx(0);
  }, []);

  const goNext = useCallback(() => {
    setDirection("next");
    if (screenIdx < activeFlow.screens.length - 1) {
      setScreenIdx((prev) => prev + 1);
    } else {
      // Advance smoothly into next flow
      const nextFlow = (flowIdx + 1) % REAL_APP_TOUR_FLOWS.length;
      setFlowIdx(nextFlow);
      setScreenIdx(0);
    }
  }, [activeFlow.screens.length, flowIdx, screenIdx]);

  const goPrev = useCallback(() => {
    setDirection("prev");
    if (screenIdx > 0) {
      setScreenIdx((prev) => prev - 1);
    }
  }, [screenIdx]);

  // Preload next screenshot for instant zero-flicker screen transitions
  useEffect(() => {
    const nextScreen = activeFlow.screens[screenIdx + 1];
    if (!nextScreen) return;
    const img = new window.Image();
    img.src = nextScreen.imagePath;
  }, [activeFlow, screenIdx]);

  // Keyboard navigation on desktop
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (delta < -42) goNext();
    if (delta > 42) goPrev();
  };

  const waHref = buildWhatsappUrl(
    whatsappNumber,
    `Hola equipo VALA POS, acabo de ver el recorrido de pantallas reales (${activeFlow.shortTitle}) y quiero información para mi negocio.`,
  );

  const progressPct = Math.round(((screenIdx + 1) / activeFlow.screens.length) * 100);

  return (
    <div className="min-h-screen bg-[var(--vala-canvas)] text-[var(--vala-ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--vala-indigo)]/10 bg-white/92 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)] px-3 text-xs font-bold text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/6"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Link>
            <div className="hidden sm:block">
              <ValaLogo variant="dark" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-xs font-bold text-[var(--vala-muted)] md:inline-flex">
              <SmartPosDeviceIcon className="h-4 w-4 text-[var(--vala-violet)]" />
              {accessMode === "admin"
                ? "Vista interna administrativa"
                : "Demo autorizada · Pantallas reales"}
            </span>
            <button
              type="button"
              onClick={() =>
                modal?.openAcquisitionModal({ source: "web_simulator" })
              }
              className="vala-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold sm:text-sm"
            >
              Quiero VALA POS
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Intro Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--vala-indigo)]/6 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
              <Layers className="h-3.5 w-3.5 text-[var(--vala-violet)]" />
              Recorrido interactivo real · 12 módulos
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-3xl">
              Explora cómo funciona VALA POS pantalla por pantalla
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--vala-muted)]">
              Toca la pantalla del equipo o desliza para recorrer las capturas reales de la aplicación nativa en cada módulo.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDirection("prev");
              setScreenIdx(0);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-3.5 text-xs font-bold text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/5 md:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar módulo
          </button>
        </div>

        {/* Thumb-swipeable Module Pills */}
        <div
          role="tablist"
          aria-label="Módulos reales de VALA POS"
          className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2"
        >
          {REAL_APP_TOUR_FLOWS.map((flow, idx) => {
            const active = idx === flowIdx;
            return (
              <button
                key={flow.id}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`tour-panel-${flow.id}`}
                onClick={() => selectFlow(idx)}
                className={`min-h-[44px] shrink-0 rounded-2xl px-4 text-xs font-extrabold transition-all sm:text-sm ${
                  active
                    ? "bg-[var(--vala-indigo)] text-white shadow-md"
                    : "border border-[var(--vala-indigo)]/12 bg-white text-[var(--vala-indigo)] hover:border-[var(--vala-violet)]/40"
                }`}
              >
                {flow.shortTitle}
                <span
                  className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-white/20 text-[var(--vala-cyan-bright)]" : "bg-[var(--vala-canvas)] text-[var(--vala-muted)]"
                  }`}
                >
                  {flow.screens.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Stage */}
        <div
          id={`tour-panel-${activeFlow.id}`}
          role="tabpanel"
          className="mt-5 grid grid-cols-1 items-start gap-7 lg:grid-cols-12"
        >
          {/* Left / Center Realistic Smart POS Hardware Mockup with Clickable Screen Transitions */}
          <div className="flex flex-col items-center lg:col-span-5">
            <SmartPosMockupFrame modelLabel="SMART POS · VALA POS">
              {/* Real App Screenshot Viewport */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative aspect-[9/20] w-full overflow-hidden bg-[#16122B]"
              >
                <img
                  key={activeScreen.id}
                  src={activeScreen.imagePath}
                  alt={`${activeFlow.title} — ${activeScreen.title}`}
                  className="animate-vala-pop h-full w-full object-cover object-top select-none"
                />

                {/* Invisible Tap Zones for Natural App-Like Jumping (Left 28% = Prev, Right 72% = Next) */}
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={isFirst}
                  aria-label="Pantalla anterior"
                  className="absolute inset-y-0 left-0 w-[28%] cursor-pointer bg-transparent disabled:cursor-default"
                />
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={`${activeScreen.actionHint} (${isLast ? "Siguiente módulo" : "Siguiente pantalla"})`}
                  className="group absolute inset-y-0 right-0 flex w-[72%] cursor-pointer items-end justify-center bg-transparent pb-4"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#1B0E44]/85 px-3.5 py-1.5 text-[11px] font-extrabold text-[var(--vala-cyan-bright)] shadow-lg backdrop-blur transition-transform group-hover:scale-105">
                    <Hand className="h-3.5 w-3.5" />
                    {activeScreen.actionHint}
                  </span>
                </button>
              </div>
            </SmartPosMockupFrame>

            {/* Tactile Prev / Next Controls Below Smart POS */}
            <div className="mt-2 flex w-full max-w-[348px] items-center justify-between gap-2">
              <button
                type="button"
                onClick={goPrev}
                disabled={isFirst}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[var(--vala-indigo)]/15 bg-white px-4 text-sm font-bold text-[var(--vala-indigo)] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>
              <span className="tabular-nums-strict px-2 text-xs font-extrabold text-[var(--vala-indigo)]">
                {screenIdx + 1} / {activeFlow.screens.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                className="vala-btn-primary inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl px-4 text-sm font-bold"
              >
                {isLast ? "Siguiente flujo" : "Siguiente"}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Contextual Guide, Step List & Conversion Card */}
          <div className="space-y-5 lg:col-span-7">
            {/* Active Screen Guide Card */}
            <div className="vala-card rounded-[2rem] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-[var(--vala-violet)]/10 px-3 py-1 text-xs font-extrabold text-[var(--vala-violet)]">
                  {activeFlow.badge}
                </span>
                <span className="tabular-nums-strict text-xs font-bold text-[var(--vala-muted)]">
                  Pantalla {screenIdx + 1} de {activeFlow.screens.length}
                </span>
              </div>

              <h2 className="mt-3 text-xl font-extrabold text-[var(--vala-indigo)] sm:text-2xl">
                {activeFlow.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--vala-muted)]">
                {activeFlow.summary}
              </p>

              {/* Progress Bar */}
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--vala-indigo)]/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--vala-violet)] to-[var(--vala-cyan)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Active Step Highlight */}
              <div
                key={`${activeScreen.id}-${direction}`}
                className="animate-vala-pop mt-5 rounded-2xl bg-[var(--vala-indigo)] p-4 text-white sm:p-5"
              >
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                  En pantalla ahora · Paso {screenIdx + 1}
                </p>
                <p className="mt-1 text-lg font-extrabold">{activeScreen.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/85">
                  {activeScreen.caption}
                </p>
              </div>

              {/* Direct Step Jump List */}
              <div className="mt-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-muted)]">
                  Saltar a una pantalla de este módulo
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeFlow.screens.map((scr, idx) => {
                    const isCurrent = idx === screenIdx;
                    return (
                      <button
                        key={scr.id}
                        type="button"
                        onClick={() => {
                          setDirection(idx >= screenIdx ? "next" : "prev");
                          setScreenIdx(idx);
                        }}
                        className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-bold transition-all ${
                          isCurrent
                            ? "border-[var(--vala-violet)] bg-[var(--vala-violet)]/8 text-[var(--vala-indigo)]"
                            : "border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/70 text-[var(--vala-ink)]/85 hover:border-[var(--vala-violet)]/40 hover:bg-white"
                        }`}
                      >
                        <span
                          className={`tabular-nums-strict inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${
                            isCurrent
                              ? "bg-[var(--vala-violet)] text-white"
                              : "bg-white text-[var(--vala-indigo)]"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="truncate">{scr.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Conversion Bridge Card */}
            <div className="rounded-[2rem] bg-gradient-to-br from-[var(--vala-indigo)] to-[#251263] p-5 text-white shadow-xl sm:p-6">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                ¿Te gusta lo que ves?
              </p>
              <h3 className="mt-1 text-xl font-extrabold">
                Configura VALA POS para tu negocio en menos de 30 segundos
              </h3>
              <p className="mt-1.5 text-sm text-white/80">
                Indícanos si prefieres trabajar en un punto de venta Smart POS Newland (Mercantil o Provincial) o en tu propia tablet/teléfono Android.
              </p>
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() =>
                    modal?.openAcquisitionModal({ source: "web_simulator" })
                  }
                  className="vala-btn-cyan inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-extrabold"
                >
                  <ValaBoltIcon tone="brand" className="h-4 w-4" />
                  Empezar solicitud guiada
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white hover:bg-white/18"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  Hablar por WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
