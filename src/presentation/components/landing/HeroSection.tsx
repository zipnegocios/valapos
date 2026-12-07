"use client";

import { ArrowDown, CheckCircle2, Smartphone, Wifi } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { formatBs, formatUsd } from "@/domain/services/currency";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";
import { ValaBoltIcon } from "@/presentation/components/shared/ValaIcons";

type HeroDeviceMode = "smartpos" | "mobile_tablet";

const HERO_SLIDES: Array<{ id: HeroDeviceMode; label: string }> = [
  { id: "smartpos", label: "Ver Smart POS Newland" },
  { id: "mobile_tablet", label: "Ver Teléfono y Tablet Android" },
];

const HERO_ROTATING_PHRASES: ReadonlyArray<{
  id: string;
  lead: string;
  accent: string;
}> = [
  { id: "ordena", lead: "Ordena", accent: "tu negocio" },
  { id: "despacha", lead: "Despacha,", accent: "cobra y cuadra" },
];

const ROTATOR_INTERVAL_MS = 3500;
const BCV_CURRENCY_INTERVAL_MS = 3800;

export function HeroSection({
  heroSlot,
  bcvRate,
  bcvEuroRate = null,
}: {
  heroSlot: ResolvedMediaSlot;
  bcvRate: number;
  bcvEuroRate?: number | null;
  whatsappNumber?: string;
  whatsappMessage?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const [deviceMode, setDeviceMode] = useState<HeroDeviceMode>("smartpos");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [bcvCurrency, setBcvCurrency] = useState<"USD" | "EUR">("USD");
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scrollShift, setScrollShift] = useState(0);

  const hasEuroRate =
    typeof bcvEuroRate === "number" && Number.isFinite(bcvEuroRate) && bcvEuroRate > 0;

  // Alternate official BCV USD & EUR display inside the floating chip (never both at once; respects reduced motion)
  useEffect(() => {
    if (!hasEuroRate) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let timer: number | undefined;
    const startTimer = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = window.setInterval(() => {
        setBcvCurrency((prev) => (prev === "USD" ? "EUR" : "USD"));
      }, BCV_CURRENCY_INTERVAL_MS);
    };

    const handlePreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        if (timer !== undefined) window.clearInterval(timer);
        setBcvCurrency("USD");
      } else {
        startTimer();
      }
    };

    startTimer();
    mediaQuery.addEventListener("change", handlePreferenceChange);
    return () => {
      if (timer !== undefined) window.clearInterval(timer);
      mediaQuery.removeEventListener("change", handlePreferenceChange);
    };
  }, [hasEuroRate]);

  // Smooth rotating Hero H1 every 3.5s (strictly respects prefers-reduced-motion)
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    let timer: number | undefined;
    const startTimer = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = window.setInterval(() => {
        setPhraseIndex((prev) => (prev + 1) % HERO_ROTATING_PHRASES.length);
      }, ROTATOR_INTERVAL_MS);
    };

    const handlePreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        if (timer !== undefined) window.clearInterval(timer);
        setPhraseIndex(0);
      } else {
        startTimer();
      }
    };

    startTimer();
    mediaQuery.addEventListener("change", handlePreferenceChange);
    return () => {
      if (timer !== undefined) window.clearInterval(timer);
      mediaQuery.removeEventListener("change", handlePreferenceChange);
    };
  }, []);

  // Parallax scroll shift (respects prefers-reduced-motion)
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const handleScroll = () => {
      const y = Math.min(window.scrollY, 420);
      setScrollShift(y * 0.04);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Gentle auto-rotation between Smart POS and Tablet+Smartphone (pauses on hover/focus & respects reduced motion)
  useEffect(() => {
    if (paused) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const timer = window.setInterval(() => {
      setDeviceMode((prev) => (prev === "smartpos" ? "mobile_tablet" : "smartpos"));
    }, 4500);

    return () => window.clearInterval(timer);
  }, [paused]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: relX * 10, y: relY * 10 });
  };

  const resetTilt = () => {
    setTilt({ x: 0, y: 0 });
    setPaused(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setPaused(true);
    swipeStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (swipeStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? swipeStartX.current;
      const delta = endX - swipeStartX.current;
      swipeStartX.current = null;
      if (Math.abs(delta) >= 42) {
        setDeviceMode(delta < 0 ? "mobile_tablet" : "smartpos");
      }
    }
    window.setTimeout(() => setPaused(false), 3000);
  };

  const scrollToSolution = () => {
    const target = document.getElementById("como-funciona");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const sampleUsd = 18.5;
  const sampleBs = sampleUsd * bcvRate;

  return (
    <section
      id="hero"
      className="relative overflow-x-clip pb-10 pt-3 sm:pb-14 sm:pt-7 lg:pb-16 lg:pt-10"
    >
      {/* Soft VALA purple & cyan halos refracted through the Frosted Glass cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-8%] h-[460px] w-[460px] rounded-full lg:h-[600px] lg:w-[600px]"
        style={{
          background:
            "radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, transparent 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-8%] h-[360px] w-[360px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, transparent 70%)",
        }}
      />

      <div className="relative grid w-full grid-cols-1 items-center gap-8 px-4 sm:px-6 md:gap-10 md:px-0 lg:grid-cols-12 lg:gap-12">
        {/* Left Copy Column — Mobile-First Hero Header with animated VALA logo, zero-CLS fluid Text Rotator, and fixed subtitle */}
        <div className="min-w-0 lg:col-span-6">
          {/* Brand Lockup: Animated VALA mark + clean VALA POS reaffirmation */}
          <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:mb-3 sm:gap-x-4">
            <picture className="shrink-0">
              <source
                media="(prefers-reduced-motion: reduce)"
                srcSet="/brand/logo-vala.png"
              />
              <img
                src="/brand/logo-vala-animated.webp"
                alt="VALA POS"
                width={360}
                height={195}
                decoding="async"
                style={{ height: "clamp(4.5rem, 9vw, 8.25rem)" }}
                className="-ml-2 -mt-1.5 w-auto select-none object-contain sm:-ml-3.5"
              />
            </picture>
            <div className="flex items-center gap-2.5 pt-2 sm:pt-3">
              <span
                aria-hidden="true"
                className="h-5 w-px bg-[var(--vala-indigo)]/15 sm:h-6"
              />
              <span
                style={{ fontSize: "clamp(0.75rem, 0.68rem + 0.35vw, 0.92rem)" }}
                className="font-extrabold uppercase tracking-[0.2em] text-[var(--vala-indigo)]"
              >
                VALA{" "}
                <span className="text-[var(--vala-primary,var(--vala-violet))]">
                  POS
                </span>
              </span>
            </div>
          </div>

          {/* Fluid H1 with zero-CLS single-cell CSS Grid Text Rotator (fade + vertical slide + subtle blur-in) */}
          <h1
            style={{ fontSize: "clamp(2rem, 1.25rem + 2.5vw, 3.55rem)" }}
            className="max-w-full font-extrabold leading-[1.08] tracking-tight text-[var(--vala-indigo)]"
          >
            <span className="sr-only">
              VALA POS: Ordena tu negocio. Despacha, cobra y cuadra.
            </span>
            <span
              aria-hidden="true"
              className="grid w-full items-center"
            >
              {HERO_ROTATING_PHRASES.map((phrase, idx) => {
                const isActive = idx === phraseIndex;
                return (
                  <span
                    key={phrase.id}
                    className={`col-start-1 row-start-1 block break-words will-change-[transform,opacity,filter] motion-reduce:transform-none motion-reduce:blur-none motion-reduce:transition-none ${
                      isActive
                        ? "visible translate-y-0 opacity-100 blur-0 transition-all delay-150 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        : "pointer-events-none invisible -translate-y-2.5 select-none opacity-0 blur-[4px] transition-all duration-300 ease-out"
                    }`}
                  >
                    {phrase.lead}{" "}
                    <span className="bg-gradient-to-r from-[var(--vala-primary,var(--vala-violet))] via-[var(--vala-indigo)] to-[var(--vala-accent,var(--vala-cyan))] bg-clip-text text-transparent">
                      {phrase.accent}
                    </span>
                  </span>
                );
              })}
            </span>
          </h1>

          {/* Static Fluid Subtitle below H1 (never shifts when H1 rotates) */}
          <p
            style={{ fontSize: "clamp(0.975rem, 0.85rem + 0.55vw, 1.25rem)" }}
            className="mt-3 max-w-[34ch] font-medium leading-[1.45] text-[var(--vala-muted)] sm:mt-4"
          >
            Úsalo en nuestro{" "}
            <strong className="font-semibold text-[var(--vala-indigo)]">
              punto todo-en-uno
            </strong>{" "}
            o empieza ya desde tu celular.
          </p>

          {/* Single Discovery CTA scrolling smoothly to #como-funciona */}
          <div className="mt-5 flex items-center sm:mt-7">
            <button
              type="button"
              onClick={scrollToSolution}
              style={{ fontSize: "clamp(0.9375rem, 0.9rem + 0.2vw, 1.02rem)" }}
              className="vala-btn-primary inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl px-6 font-bold sm:min-h-[54px] sm:px-7"
            >
              <ValaBoltIcon tone="cyan" className="h-[18px] w-[18px] text-[var(--vala-cyan-bright)]" />
              Ver cómo resuelve mi día
              <ArrowDown className="h-4 w-4" />
            </button>
          </div>

          {/* Clean 2-Item Capability Micro-bar (Smart POS o tu Android + Bancos asociados) */}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[var(--vala-indigo)]/10 pt-4 text-sm text-[var(--vala-ink)]/85 sm:mt-7 sm:gap-x-7 sm:pt-5">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
              <span className="font-semibold">Smart POS o tu Android</span>
            </div>
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 shrink-0 text-[var(--vala-cyan)]" />
              <span className="font-semibold">Bancos asociados</span>
            </div>
          </div>
        </div>

        {/* Right Borderless Auto-Rotating Device Showcase (zero rectangular box clip, pure soft shadow + dots) */}
        <div
          ref={stageRef}
          onMouseEnter={() => setPaused(true)}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative lg:col-span-6"
        >
          <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center">
            {/* Ambient organic purple/cyan glow floating freely behind the devices (zero rectangular clip) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500 sm:h-[440px] sm:w-[440px]"
              style={{
                background:
                  deviceMode === "smartpos"
                    ? "radial-gradient(circle, rgba(124, 58, 237, 0.28) 0%, rgba(139, 92, 246, 0.1) 42%, transparent 72%)"
                    : "radial-gradient(circle, rgba(139, 92, 246, 0.26) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 74%)",
              }}
            />

            {/* Borderless Crossfade Device Stage */}
            <div className="relative flex h-[380px] w-full items-center justify-center sm:h-[460px]">
              {/* SLIDE 1: Transparent Real Newland N950 Smart POS */}
              <div
                aria-hidden={deviceMode !== "smartpos"}
                className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  deviceMode === "smartpos"
                    ? "z-10 scale-100 opacity-100"
                    : "pointer-events-none z-0 scale-95 opacity-0"
                }`}
              >
                <div
                  className="relative flex h-full items-center justify-center"
                  style={{
                    transform: `translate3d(${tilt.x * 0.45}px, ${tilt.y * 0.45}px, 0)`,
                    transition: "transform 220ms ease-out",
                  }}
                >
                  {heroSlot.isCustom && heroSlot.url ? (
                    <MediaSlotRenderer
                      slot={heroSlot}
                      priority
                      className="max-h-full w-auto object-contain drop-shadow-[0_28px_40px_rgba(27,14,68,0.28)]"
                    />
                  ) : (
                    <img
                      src="/visuals/hero-smartpos-real.webp"
                      alt="Terminal Smart POS Newland N950 con VALA POS instalado"
                      width={642}
                      height={1016}
                      fetchPriority="high"
                      decoding="async"
                      className="h-full max-h-[355px] w-auto select-none object-contain drop-shadow-[0_28px_40px_rgba(27,14,68,0.28)] sm:max-h-[430px]"
                    />
                  )}
                </div>
              </div>

              {/* SLIDE 2: Transparent Real Tablet (behind) + Real Smartphone (overlapping in front) */}
              <div
                aria-hidden={deviceMode !== "mobile_tablet"}
                className={`absolute inset-0 flex items-center justify-center px-2 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  deviceMode === "mobile_tablet"
                    ? "z-10 scale-100 opacity-100"
                    : "pointer-events-none z-0 scale-95 opacity-0"
                }`}
              >
                <div
                  className="relative flex h-full w-full max-w-[540px] items-center justify-start"
                  style={{
                    transform: `translate3d(${tilt.x * 0.4}px, ${tilt.y * 0.4}px, 0)`,
                    transition: "transform 220ms ease-out",
                  }}
                >
                  <img
                    src="/visuals/hero-tablet-real.webp"
                    alt="Tablet Android con la aplicación VALA POS instalada"
                    width={880}
                    height={773}
                    loading="eager"
                    decoding="async"
                    className="animate-vala-device-down relative z-10 w-[80%] max-w-[430px] select-none object-contain drop-shadow-[0_24px_38px_rgba(27,14,68,0.26)] sm:w-[82%]"
                  />
                  <img
                    src="/visuals/hero-smartphone-real.webp"
                    alt="Teléfono inteligente Android con VALA POS instalado"
                    width={502}
                    height={957}
                    loading="eager"
                    decoding="async"
                    className="animate-vala-device-up absolute bottom-3 right-1 z-20 w-[37%] max-w-[190px] select-none object-contain drop-shadow-[0_26px_36px_rgba(15,7,41,0.42)] sm:bottom-4 sm:right-2 sm:w-[36%] sm:max-w-[210px]"
                  />
                </div>
              </div>
            </div>

            {/* Interactive Dots Indicator underneath (clean, >=44px touch targets) */}
            <div
              role="tablist"
              aria-label="Seleccionar dispositivo en vista previa"
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              className="relative z-20 mt-2 flex items-center justify-center gap-1"
            >
              {HERO_SLIDES.map((slide) => {
                const isActive = deviceMode === slide.id;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={slide.label}
                    onClick={() => setDeviceMode(slide.id)}
                    className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-full focus-visible:outline-offset-2"
                  >
                    <span
                      className={`block h-2.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? "w-8 bg-[var(--vala-violet)] shadow-[0_0_12px_rgba(124,58,237,0.55)]"
                          : "w-2.5 bg-[var(--vala-indigo)]/25 hover:bg-[var(--vala-indigo)]/45"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Floating Badge 1: Live Official BCV Reference Rate with oversized overlapping BCV seal */}
            <div
              className="pointer-events-none absolute left-3 top-6 z-30 sm:left-4 sm:top-8"
              style={{
                transform: `translate3d(${-tilt.x * 0.6}px, ${-tilt.y * 0.5 - scrollShift}px, 0)`,
                transition: "transform 180ms ease-out",
              }}
            >
              <div className="vala-glass-pill animate-vala-float relative flex items-center rounded-2xl py-2.5 pl-[54px] pr-4 text-[var(--vala-indigo)] sm:pl-[62px] sm:pr-4">
                <span className="absolute -left-3.5 top-1/2 inline-flex h-[58px] w-[58px] -translate-y-1/2 items-center justify-center rounded-full border border-white/95 bg-white/95 p-1 shadow-[0_12px_28px_-6px_rgba(27,14,68,0.34)] sm:-left-4 sm:h-[66px] sm:w-[66px]">
                  <img
                    src="/brand/bcv_logo.svg"
                    alt="Banco Central de Venezuela (BCV)"
                    width={66}
                    height={66}
                    decoding="async"
                    className="h-full w-full select-none object-contain"
                  />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--vala-muted)]">
                    Actualización automática
                  </p>
                  {hasEuroRate ? (
                    <div className="tabular-nums-strict grid items-center text-sm font-extrabold text-[var(--vala-indigo)]">
                      <span
                        aria-hidden={bcvCurrency !== "USD"}
                        className={`col-start-1 row-start-1 whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                          bcvCurrency === "USD"
                            ? "visible translate-y-0 opacity-100"
                            : "invisible -translate-y-2 opacity-0"
                        }`}
                      >
                        1 USD = {formatBs(bcvRate)}
                      </span>
                      <span
                        aria-hidden={bcvCurrency !== "EUR"}
                        className={`col-start-1 row-start-1 whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                          bcvCurrency === "EUR"
                            ? "visible translate-y-0 opacity-100"
                            : "invisible translate-y-2 opacity-0"
                        }`}
                      >
                        1 EUR = {formatBs(bcvEuroRate)}
                      </span>
                    </div>
                  ) : (
                    <p className="tabular-nums-strict whitespace-nowrap text-sm font-extrabold text-[var(--vala-indigo)]">
                      1 USD = {formatBs(bcvRate)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Floating Badge 2: Live Dual Checkout & Validated Pago Móvil */}
            <div
              className="pointer-events-none absolute bottom-12 right-0 z-30 max-w-[235px] sm:bottom-14 sm:right-2"
              style={{
                transform: `translate3d(${tilt.x * 0.7}px, ${tilt.y * 0.6 + scrollShift}px, 0)`,
                transition: "transform 180ms ease-out",
              }}
            >
              <div className="vala-glass-pill animate-vala-float-delayed rounded-2xl px-3.5 py-2.5 text-[var(--vala-indigo)]">
                <div className="flex items-center justify-between gap-2.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Pago Móvil OK
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--vala-muted)]">
                    Stock -1
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <span className="tabular-nums-strict text-base font-extrabold text-[var(--vala-indigo)]">
                    {formatUsd(sampleUsd)}
                  </span>
                  <span className="tabular-nums-strict text-xs font-bold text-[var(--vala-violet)]">
                    {formatBs(sampleBs)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
