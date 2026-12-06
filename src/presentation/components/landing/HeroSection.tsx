"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { buildWhatsappUrl, formatBs, formatUsd } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";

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
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [scrollShift, setScrollShift] = useState(0);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const handleScroll = () => {
      const y = Math.min(window.scrollY, 420);
      setScrollShift(y * 0.045);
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
    setTilt({ x: relX * 14, y: relY * 14 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);
  const sampleUsd = 18.5;
  const sampleBs = sampleUsd * bcvRate;

  return (
    <section
      id="hero"
      className="relative overflow-hidden pb-14 pt-8 sm:pb-20 sm:pt-12 lg:pb-24 lg:pt-16"
    >
      {/* Zero-cost CSS radial-gradient halos (same soft glow, 0ms filter blur cost on mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-12%] h-[420px] w-[420px] rounded-full lg:h-[560px] lg:w-[560px]"
        style={{
          background:
            "radial-gradient(circle, oklch(0.5054 0.2552 288.49 / 0.14) 0%, transparent 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-10%] h-[320px] w-[320px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.7148 0.1257 215.22 / 0.16) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Copy Column — clear reading canvas, zero floating clutter behind text */}
        <div className="lg:col-span-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--vala-violet)]/20 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[var(--vala-indigo)] shadow-sm">
            <span className="inline-flex h-2 w-2 rounded-full bg-[var(--vala-cyan)]" />
            <span>POS móvil USD / Bs para comercios en Venezuela</span>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight text-[var(--vala-indigo)] sm:text-5xl lg:text-[3.45rem]">
            Cobra en{" "}
            <span className="bg-gradient-to-r from-[var(--vala-violet)] via-[var(--vala-indigo)] to-[var(--vala-cyan)] bg-clip-text text-transparent">
              USD y Bolívares
            </span>
            , descuenta tu stock y cuadra tu caja sin dolores de cabeza.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--vala-muted)] sm:text-lg">
            Un solo flujo móvil en tu <strong className="font-semibold text-[var(--vala-indigo)]">Android</strong> o en un{" "}
            <strong className="font-semibold text-[var(--vala-indigo)]">Smart POS Newland</strong>: ventas con tasa de referencia BCV, Pago Móvil con QR, inventario en vivo, registro diario de gastos y cierre de caja directo a tu correo.
          </p>

          {/* Dual CRO CTAs + Quick Direct WhatsApp */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
              className="vala-btn-primary inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl px-6 text-base font-bold"
            >
              <Sparkles className="h-5 w-5" />
              Empezar solicitud guiada
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              href="/simulador"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[var(--vala-indigo)]/15 bg-white px-5 text-base font-bold text-[var(--vala-indigo)] shadow-sm transition-colors hover:border-[var(--vala-violet)]/40 hover:bg-[var(--vala-violet)]/5"
            >
              <Play className="h-4 w-4 fill-[var(--vala-violet)] text-[var(--vala-violet)]" />
              Ver recorrido en Smart POS
            </Link>
          </div>

          <div className="mt-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--vala-indigo)]/80 underline-offset-4 hover:text-[var(--vala-violet)] hover:underline"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              ¿Prefieres escribir directo? Habla ahora por WhatsApp
            </a>
          </div>

          {/* Grounded Trust & Capability Micro-bar */}
          <div className="mt-7 grid grid-cols-1 gap-2.5 border-t border-[var(--vala-indigo)]/10 pt-5 text-sm text-[var(--vala-ink)]/85 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
              <span className="font-medium">Android y Smart POS Newland</span>
            </div>
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 shrink-0 text-[var(--vala-cyan)]" />
              <span className="font-medium">Multibanco y multiusuario</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--vala-indigo)]" />
              <span className="font-medium">Solutions Systems 2526 C.A</span>
            </div>
          </div>
        </div>

        {/* Right Interactive 3D Floating Scene */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          className="relative lg:col-span-6"
        >
          <div className="relative mx-auto max-w-xl rounded-[2rem] border border-white/80 bg-gradient-to-br from-[#EEF0FA] via-white to-[#E6F7FA] p-3 shadow-[0_28px_70px_-24px_rgba(27,14,68,0.28)] sm:p-4">
            {/* Main 3D Clay-Glass Visual (R2-backed slot) */}
            <div
              className="relative overflow-hidden rounded-[1.5rem] bg-[#F5F6FA]"
              style={{
                transform: `translate3d(${tilt.x * 0.4}px, ${tilt.y * 0.4}px, 0)`,
                transition: "transform 220ms ease-out",
              }}
            >
              <MediaSlotRenderer
                slot={heroSlot}
                priority
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            {/* Floating Interactive Badge 1: Live BCV Reference Rate (outer wrapper handles parallax, inner handles float animation) */}
            <div
              className="absolute -left-2 top-5 z-10 sm:-left-5 sm:top-8"
              style={{
                transform: `translate3d(${-tilt.x * 0.7}px, ${-tilt.y * 0.6 - scrollShift}px, 0)`,
                transition: "transform 180ms ease-out",
              }}
            >
              <div className="vala-glass-pill animate-vala-float rounded-2xl px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--vala-indigo)] text-xs font-extrabold text-[var(--vala-cyan-bright)]">
                    BCV
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--vala-muted)]">
                      Tasa de referencia
                    </p>
                    <p className="tabular-nums-strict text-sm font-extrabold text-[var(--vala-indigo)]">
                      1 USD = {formatBs(bcvRate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Interactive Badge 2: Accurate Real-Time Dual Checkout Pill */}
            <div
              className="absolute -bottom-4 right-2 z-10 max-w-[240px] sm:-bottom-5 sm:-right-4"
              style={{
                transform: `translate3d(${tilt.x * 0.85}px, ${tilt.y * 0.75 + scrollShift}px, 0)`,
                transition: "transform 180ms ease-out",
              }}
            >
              <div className="vala-glass-pill animate-vala-float-delayed rounded-2xl px-3.5 py-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Cobro listo
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--vala-muted)]">
                    Stock -1
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <span className="tabular-nums-strict text-lg font-extrabold text-[var(--vala-indigo)]">
                    {formatUsd(sampleUsd)}
                  </span>
                  <span className="tabular-nums-strict text-xs font-bold text-[var(--vala-violet)]">
                    {formatBs(sampleBs)}
                  </span>
                </div>
              </div>
            </div>

            {/* Top-right subtle VALI IA spark pill */}
            <div className="vala-glass-pill absolute right-5 top-5 hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[var(--vala-indigo)] sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-[var(--vala-violet)]" />
              VALI IA integrada
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
