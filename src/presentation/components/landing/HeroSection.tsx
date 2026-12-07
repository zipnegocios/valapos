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

export function HeroSection({
  heroSlot,
  bcvRate,
}: {
  heroSlot: ResolvedMediaSlot;
  bcvRate: number;
  whatsappNumber?: string;
  whatsappMessage?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const [deviceMode, setDeviceMode] = useState<HeroDeviceMode>("smartpos");
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scrollShift, setScrollShift] = useState(0);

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
      className="relative overflow-x-clip pb-10 pt-4 sm:pb-14 sm:pt-7 lg:pb-16 lg:pt-10"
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

      <div className="relative grid w-full grid-cols-1 items-center gap-10 px-4 sm:px-6 md:px-0 lg:grid-cols-12 lg:gap-12">
        {/* Left Copy Column — Clean single-CTA discovery Hero with animated VALA logo */}
        <div className="lg:col-span-6">
          <div className="mb-2 sm:mb-3">
            <picture>
              <source
                media="(prefers-reduced-motion: reduce)"
                srcSet="/brand/logo-vala.png"
              />
              <img
                src="/brand/logo-vala-animated.webp"
                alt="VALA POS"
                width={594}
                height={321}
                fetchPriority="high"
                decoding="async"
                className="-ml-3 -mt-2 h-[108px] w-auto select-none object-contain sm:-ml-4 sm:h-[126px] lg:-ml-5 lg:h-[144px]"
              />
            </picture>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight text-[var(--vala-indigo)] sm:text-5xl lg:text-[3.45rem] xl:text-[3.75rem]">
            Tu negocio en orden{" "}
            <span className="bg-gradient-to-r from-[var(--vala-violet)] via-[var(--vala-indigo)] to-[var(--vala-cyan)] bg-clip-text text-transparent">
              sin lápiz ni papel
            </span>
            , en tu Smart POS o en tu teléfono.
          </h1>

          {/* Single Discovery CTA scrolling smoothly to #como-funciona */}
          <div className="mt-7 flex items-center">
            <button
              type="button"
              onClick={scrollToSolution}
              className="vala-btn-primary inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-2xl px-7 text-base font-bold"
            >
              <ValaBoltIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
              Ver cómo resuelve mi día
              <ArrowDown className="h-4 w-4" />
            </button>
          </div>

          {/* Clean 2-Item Capability Micro-bar (Smart POS o tu Android + Bancos asociados) */}
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[var(--vala-indigo)]/10 pt-5 text-sm text-[var(--vala-ink)]/85">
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
                    className="relative z-10 w-[80%] max-w-[430px] select-none object-contain drop-shadow-[0_24px_38px_rgba(27,14,68,0.26)] sm:w-[82%]"
                  />
                  <img
                    src="/visuals/hero-smartphone-real.webp"
                    alt="Teléfono inteligente Android con VALA POS instalado"
                    width={502}
                    height={957}
                    loading="eager"
                    decoding="async"
                    className="absolute bottom-3 right-1 z-20 w-[37%] max-w-[190px] select-none object-contain drop-shadow-[0_26px_36px_rgba(15,7,41,0.42)] sm:bottom-4 sm:right-2 sm:w-[36%] sm:max-w-[210px]"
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

            {/* Floating Badge 1: Live Official BCV Reference Rate */}
            <div
              className="pointer-events-none absolute -left-1 top-6 z-30 sm:left-0 sm:top-8"
              style={{
                transform: `translate3d(${-tilt.x * 0.6}px, ${-tilt.y * 0.5 - scrollShift}px, 0)`,
                transition: "transform 180ms ease-out",
              }}
            >
              <div className="vala-glass-pill animate-vala-float rounded-2xl px-3.5 py-2.5 text-[var(--vala-indigo)]">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--vala-indigo)] text-xs font-extrabold text-[var(--vala-cyan-bright)]">
                    BCV
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--vala-muted)]">
                      Tasa oficial hoy
                    </p>
                    <p className="tabular-nums-strict text-sm font-extrabold text-[var(--vala-indigo)]">
                      1 USD = {formatBs(bcvRate)}
                    </p>
                  </div>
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
