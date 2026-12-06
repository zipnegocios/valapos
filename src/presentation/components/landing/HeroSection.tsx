"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Tablet,
  Wifi,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { buildWhatsappUrl, formatBs, formatUsd } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";
import {
  SmartPosDeviceIcon,
  ValaBoltIcon,
  WhatsAppIcon,
} from "@/presentation/components/shared/ValaIcons";

type HeroDeviceMode = "smartpos" | "mobile_tablet";

export function HeroSection({
  heroSlot,
  bcvRate,
  whatsappNumber,
  whatsappMessage,
}: {
  heroSlot: ResolvedMediaSlot;
  bcvRate: number;
  whatsappNumber: string;
  whatsappMessage: string;
}) {
  const modal = useAcquisitionModal();
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const [deviceMode, setDeviceMode] = useState<HeroDeviceMode>("smartpos");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scrollShift, setScrollShift] = useState(0);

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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: relX * 10, y: relY * 10 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    swipeStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? swipeStartX.current;
    const delta = endX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) < 42) return;
    setDeviceMode(delta < 0 ? "mobile_tablet" : "smartpos");
  };

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);
  const sampleUsd = 18.5;
  const sampleBs = sampleUsd * bcvRate;

  return (
    <section
      id="hero"
      className="relative overflow-hidden pb-14 pt-6 sm:pb-20 sm:pt-10 lg:pb-24 lg:pt-14"
    >
      {/* Soft VALA purple & cyan halos refracted through the Frosted Glass cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[440px] w-[440px] rounded-full lg:h-[580px] lg:w-[580px]"
        style={{
          background:
            "radial-gradient(circle, rgba(124, 58, 237, 0.16) 0%, transparent 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-10%] h-[340px] w-[340px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Copy Column — Direct Venezuelan 360° narrative on Light Zinc Frosted Glass canvas */}
        <div className="lg:col-span-6">
          <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight text-[var(--vala-indigo)] sm:text-5xl lg:text-[3.35rem]">
            Tu negocio en orden{" "}
            <span className="bg-gradient-to-r from-[var(--vala-violet)] via-[var(--vala-indigo)] to-[var(--vala-cyan)] bg-clip-text text-transparent">
              sin lápiz ni papel
            </span>
            , en tu Smart POS o en tu teléfono.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--vala-muted)] sm:text-lg">
            Una solución 360° de bolsillo para comercios en Venezuela: cobra en{" "}
            <strong className="font-semibold text-[var(--vala-indigo)]">USD y bolívares</strong> con tasa BCV al día, valida{" "}
            <strong className="font-semibold text-[var(--vala-indigo)]">Pago Móvil automáticamente</strong> con los bancos asociados y lleva tu inventario, gastos, fiados y cierre de caja en un solo sitio.
          </p>

          {/* Dual CRO CTAs + Quick Direct WhatsApp */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
              className="vala-btn-primary inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl px-6 text-base font-bold"
            >
              <ValaBoltIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
              Formalizar solicitud
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              href="/simulador"
              className="vala-glass-surface inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-base font-bold text-[var(--vala-indigo)] transition-colors hover:border-[var(--vala-violet)]/35 hover:bg-white/85"
            >
              <SmartPosDeviceIcon className="h-4 w-4 text-[var(--vala-violet)]" />
              Solicitar demostración
            </Link>
          </div>

          <div className="mt-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[var(--vala-indigo)]/85 underline-offset-4 hover:text-[var(--vala-violet)] hover:underline"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#15803D]" />
              ¿Prefieres escribir directo? Habla ahora por WhatsApp
            </a>
          </div>

          {/* Grounded Trust & Capability Micro-bar */}
          <div className="mt-7 grid grid-cols-1 gap-2.5 border-t border-[var(--vala-indigo)]/10 pt-5 text-sm text-[var(--vala-ink)]/85 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
              <span className="font-medium">Smart POS o tu Android</span>
            </div>
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 shrink-0 text-[var(--vala-cyan)]" />
              <span className="font-medium">Bancos asociados</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--vala-indigo)]" />
              <span className="font-medium">Solutions Systems 2526 C.A</span>
            </div>
          </div>
        </div>

        {/* Right Transparent Floating Device Slider Stage (Smart POS <-> Smartphone & Tablet) */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative lg:col-span-6"
        >
          <div className="relative mx-auto flex max-w-xl flex-col items-center">
            {/* Frosted Glass Switcher Buttons (no range input) */}
            <div
              role="tablist"
              aria-label="Cambiar vista de dispositivo compatible con VALA POS"
              className="vala-liquid-glass relative z-20 mb-4 inline-grid grid-cols-2 rounded-2xl p-1 text-white backdrop-blur-2xl backdrop-saturate-150"
            >
              <button
                type="button"
                role="tab"
                aria-selected={deviceMode === "smartpos"}
                onClick={() => setDeviceMode("smartpos")}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold transition-all sm:text-sm ${
                  deviceMode === "smartpos"
                    ? "bg-[var(--vala-cyan)] text-[#0F0729] shadow-sm"
                    : "text-white/85 hover:text-white"
                }`}
              >
                <SmartPosDeviceIcon className="h-4 w-4" />
                Smart POS
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={deviceMode === "mobile_tablet"}
                onClick={() => setDeviceMode("mobile_tablet")}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold transition-all sm:text-sm ${
                  deviceMode === "mobile_tablet"
                    ? "bg-[var(--vala-cyan)] text-[#0F0729] shadow-sm"
                    : "text-white/85 hover:text-white"
                }`}
              >
                <Tablet className="h-4 w-4" />
                Teléfono / Tablet
              </button>
            </div>

            {/* Transparent Horizontal Slider Viewport (shows the real page background behind the devices) */}
            <div className="relative w-full overflow-hidden">
              <div
                className="flex w-[200%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform:
                    deviceMode === "smartpos" ? "translate3d(0%, 0, 0)" : "translate3d(-50%, 0, 0)",
                }}
              >
                {/* SLIDE 1: Transparent Real Newland N950 Smart POS */}
                <div className="relative flex h-[370px] w-1/2 items-center justify-center px-4 py-3 sm:h-[440px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-80 w-80 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, transparent 70%)",
                    }}
                  />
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
                        className="max-h-full w-auto object-contain drop-shadow-[0_26px_38px_rgba(27,14,68,0.28)]"
                      />
                    ) : (
                      <img
                        src="/visuals/hero-smartpos-real.webp"
                        alt="Terminal Smart POS Newland N950 con VALA POS instalado"
                        width={642}
                        height={1016}
                        fetchPriority="high"
                        decoding="async"
                        className="h-full max-h-[340px] w-auto select-none object-contain drop-shadow-[0_28px_36px_rgba(27,14,68,0.28)] sm:max-h-[410px]"
                      />
                    )}
                  </div>
                </div>

                {/* SLIDE 2: Transparent Real Tablet (behind) + Real Smartphone (overlapping in front) */}
                <div className="relative flex h-[370px] w-1/2 items-center justify-center px-2 py-3 sm:h-[440px] sm:px-4">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-80 w-80 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(168, 85, 247, 0.32) 0%, rgba(56, 189, 248, 0.14) 48%, transparent 74%)",
                    }}
                  />
                  <div
                    className="relative flex h-full w-full max-w-[520px] items-center justify-start"
                    style={{
                      transform: `translate3d(${tilt.x * 0.4}px, ${tilt.y * 0.4}px, 0)`,
                      transition: "transform 220ms ease-out",
                    }}
                  >
                    {/* Tablet behind */}
                    <img
                      src="/visuals/hero-tablet-real.webp"
                      alt="Tablet Android con la aplicación VALA POS instalada"
                      width={880}
                      height={773}
                      loading="eager"
                      decoding="async"
                      className="relative z-10 w-[80%] max-w-[410px] select-none object-contain drop-shadow-[0_24px_34px_rgba(27,14,68,0.26)] sm:w-[82%]"
                    />
                    {/* Smartphone overlapping cleanly on top right */}
                    <img
                      src="/visuals/hero-smartphone-real.webp"
                      alt="Teléfono inteligente Android con VALA POS instalado"
                      width={502}
                      height={957}
                      loading="eager"
                      decoding="async"
                      className="absolute bottom-3 right-1 z-20 w-[38%] max-w-[185px] select-none object-contain drop-shadow-[0_26px_32px_rgba(15,7,41,0.42)] sm:bottom-4 sm:right-2 sm:w-[37%] sm:max-w-[205px]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Badge 1: Live Official BCV Reference Rate */}
            <div
              className="pointer-events-none absolute -left-1 top-18 z-30 sm:-left-4 sm:top-20"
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
              className="pointer-events-none absolute -bottom-2 right-0 z-30 max-w-[235px] sm:-bottom-3 sm:right-0"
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
