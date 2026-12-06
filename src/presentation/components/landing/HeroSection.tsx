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
  const [deviceMode, setDeviceMode] = useState<HeroDeviceMode>("smartpos");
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
    setTilt({ x: relX * 12, y: relY * 12 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);
  const sampleUsd = 18.5;
  const sampleBs = sampleUsd * bcvRate;

  return (
    <section
      id="hero"
      className="relative overflow-hidden pb-14 pt-6 sm:pb-20 sm:pt-10 lg:pb-24 lg:pt-14"
    >
      {/* Zero-cost CSS radial-gradient halos */}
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
        {/* Left Copy Column — Direct Venezuelan 360° narrative */}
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
              Empezar solicitud guiada
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              href="/simulador"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[var(--vala-indigo)]/15 bg-white px-5 text-base font-bold text-[var(--vala-indigo)] shadow-sm transition-colors hover:border-[var(--vala-violet)]/40 hover:bg-[var(--vala-violet)]/5"
            >
              <SmartPosDeviceIcon className="h-4 w-4 text-[var(--vala-violet)]" />
              Solicitar demo Smart POS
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

        {/* Right Interactive 360° Device Slider Stage (Smart POS <-> Smartphone / Tablet) */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          className="relative lg:col-span-6"
        >
          <div className="relative mx-auto max-w-xl rounded-[2rem] border border-white/80 bg-gradient-to-br from-[#EEF0FA] via-white to-[#E6F7FA] p-3.5 shadow-[0_28px_70px_-24px_rgba(27,14,68,0.28)] sm:p-5">
            {/* Frosted Glass Device Switcher Slider */}
            <div className="mb-3.5 flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--vala-indigo)]/75">
                Instalable donde prefieras
              </p>

              <div
                role="tablist"
                aria-label="Cambiar vista de dispositivo compatible con VALA POS"
                className="vala-liquid-glass inline-grid grid-cols-2 rounded-2xl p-1 text-white"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={deviceMode === "smartpos"}
                  onClick={() => setDeviceMode("smartpos")}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold transition-all ${
                    deviceMode === "smartpos"
                      ? "bg-[var(--vala-cyan)] text-[#0F0729] shadow-sm"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  <SmartPosDeviceIcon className="h-3.5 w-3.5" />
                  Smart POS
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={deviceMode === "mobile_tablet"}
                  onClick={() => setDeviceMode("mobile_tablet")}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold transition-all ${
                    deviceMode === "mobile_tablet"
                      ? "bg-[var(--vala-cyan)] text-[#0F0729] shadow-sm"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  <Tablet className="h-3.5 w-3.5" />
                  Teléfono / Tablet
                </button>
              </div>
            </div>

            {/* Interactive Visual Canvas */}
            <div
              className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#F3F5FC] via-[#EEF1FA] to-[#E2F5F9] p-4 sm:p-6"
              style={{
                transform: `translate3d(${tilt.x * 0.35}px, ${tilt.y * 0.35}px, 0)`,
                transition: "transform 220ms ease-out",
              }}
            >
              {deviceMode === "smartpos" ? (
                heroSlot.isCustom && heroSlot.url ? (
                  <MediaSlotRenderer
                    slot={heroSlot}
                    priority
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <HeroSmartPosMockup sampleUsd={sampleUsd} sampleBs={sampleBs} />
                )
              ) : (
                <HeroMobileTabletMockup sampleUsd={sampleUsd} sampleBs={sampleBs} />
              )}
            </div>

            {/* Tactile Range Slider Indicator (also lets users slide seamlessly between both modes) */}
            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <span
                className={`text-[11px] font-extrabold ${
                  deviceMode === "smartpos"
                    ? "text-[var(--vala-indigo)]"
                    : "text-[var(--vala-muted)]"
                }`}
              >
                Smart POS Newland
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={1}
                value={deviceMode === "smartpos" ? 0 : 1}
                onChange={(e) =>
                  setDeviceMode(Number(e.target.value) === 0 ? "smartpos" : "mobile_tablet")
                }
                aria-label="Deslizar entre Smart POS y Smartphone o Tablet Android"
                className="h-2 w-24 cursor-pointer appearance-none rounded-full bg-[var(--vala-indigo)]/15 accent-[var(--vala-violet)] sm:w-32"
              />
              <span
                className={`text-[11px] font-extrabold ${
                  deviceMode === "mobile_tablet"
                    ? "text-[var(--vala-indigo)]"
                    : "text-[var(--vala-muted)]"
                }`}
              >
                Teléfono o Tablet Android
              </span>
            </div>

            {/* Floating Badge 1: Live Official BCV Reference Rate */}
            <div
              className="absolute -left-2 top-20 z-10 sm:-left-5 sm:top-22"
              style={{
                transform: `translate3d(${-tilt.x * 0.65}px, ${-tilt.y * 0.55 - scrollShift}px, 0)`,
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
              className="absolute -bottom-4 right-2 z-10 max-w-[245px] sm:-bottom-5 sm:-right-4"
              style={{
                transform: `translate3d(${tilt.x * 0.8}px, ${tilt.y * 0.7 + scrollShift}px, 0)`,
                transition: "transform 180ms ease-out",
              }}
            >
              <div className="vala-glass-pill animate-vala-float-delayed rounded-2xl px-3.5 py-3">
                <div className="flex items-center justify-between gap-2.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Pago Móvil OK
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
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Dibujo/mockup a medida de terminal Smart POS con el logotipo oficial de VALA dentro de la pantalla.
 */
function HeroSmartPosMockup({
  sampleUsd,
  sampleBs,
}: {
  sampleUsd: number;
  sampleBs: number;
}) {
  return (
    <div
      key="hero-smartpos-mockup"
      className="animate-vala-pop relative flex h-full w-full items-center justify-center"
    >
      {/* Subtle ambient glow behind terminal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-56 w-56 rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.5054 0.2552 288.49 / 0.22) 0%, transparent 70%)",
        }}
      />

      {/* Smart POS Hardware Chassis */}
      <div className="relative w-[198px] rounded-[28px] border border-white/15 bg-gradient-to-b from-[#231942] via-[#17112E] to-[#0E0A1F] p-2.5 shadow-[0_26px_54px_-14px_rgba(16,8,44,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] sm:w-[216px]">
        {/* Thermal Receipt Slot */}
        <div className="mx-auto mb-1.5 h-1.5 w-16 rounded-full bg-black/75 shadow-inner" />

        {/* Contactless NFC Top Cap */}
        <div className="mb-2 flex items-center justify-between px-2">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--vala-cyan-bright)]/60" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
          </div>
          <span className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-white/60">
            NFC · SMART POS
          </span>
        </div>

        {/* Side Physical Keys */}
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-20 h-9 w-[3px] rounded-r bg-[#36295F]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-16 h-6 w-[3px] rounded-l bg-[#36295F]"
        />

        {/* Luminous Smart POS Screen with Official VALA Logo */}
        <div className="relative flex aspect-[9/13.5] w-full flex-col justify-between overflow-hidden rounded-[18px] border border-white/15 bg-gradient-to-br from-[#1D0F4D] via-[#2B1572] to-[#0F2447] p-3.5 text-white shadow-inner">
          {/* Status bar */}
          <div className="flex items-center justify-between text-[9px] font-bold text-white/70">
            <span>4G · Wi-Fi</span>
            <span>Dual SIM</span>
          </div>

          {/* Official VALA Brand Centerpiece inside Screen */}
          <div className="my-auto flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 p-2 shadow-[0_8px_24px_-6px_rgba(107,227,242,0.55)]">
              <img
                src="/brand/isotipo-vala.png"
                alt="Isotipo oficial VALA POS en pantalla Smart POS"
                width={36}
                height={36}
                className="h-8 w-8 object-contain"
              />
            </div>
            <img
              src="/brand/logo-vala.png"
              alt="VALA POS en Smart POS Newland"
              width={96}
              height={28}
              className="mt-2.5 h-5 w-auto object-contain brightness-0 invert"
            />
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--vala-cyan-bright)]">
              Solución 360° en POS
            </span>
          </div>

          {/* Mini Live Ticket Inside Screen */}
          <div className="rounded-xl border border-white/15 bg-white/10 p-2">
            <div className="flex items-center justify-between text-[9px] text-white/75">
              <span>Cobro activo</span>
              <span className="font-bold text-emerald-300">Validado</span>
            </div>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="tabular-nums-strict text-xs font-extrabold text-white">
                {formatUsd(sampleUsd)}
              </span>
              <span className="tabular-nums-strict text-[9px] font-semibold text-[var(--vala-cyan-bright)]">
                {formatBs(sampleBs)}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom EMV Chip Card Slot */}
        <div className="mt-2 flex flex-col items-center gap-1">
          <div className="h-1 w-14 rounded-full bg-black/75 ring-1 ring-white/10" />
          <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-white/45">
            Newland · Android 12
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Dibujo/mockup a medida de Tablet + Smartphone Android con el logotipo oficial de VALA en ambas pantallas.
 */
function HeroMobileTabletMockup({
  sampleUsd,
  sampleBs,
}: {
  sampleUsd: number;
  sampleBs: number;
}) {
  return (
    <div
      key="hero-mobile-tablet-mockup"
      className="animate-vala-pop relative flex h-full w-full items-center justify-center"
    >
      {/* Ambient cyan/violet halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-60 w-60 rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.7148 0.1257 215.22 / 0.24) 0%, transparent 72%)",
        }}
      />

      {/* Landscape Android Tablet Mockup (Back-Left) */}
      <div className="relative -ml-8 -mt-4 w-[250px] rounded-[22px] border border-white/20 bg-gradient-to-b from-[#231942] to-[#120C29] p-2 shadow-[0_24px_50px_-14px_rgba(16,8,44,0.55)] sm:w-[300px]">
        <div className="flex aspect-[16/10.5] w-full flex-col justify-between overflow-hidden rounded-[15px] border border-white/15 bg-gradient-to-br from-[#1B0E44] via-[#28146B] to-[#0E2244] p-3.5 text-white">
          <div className="flex items-center justify-between border-b border-white/12 pb-2">
            <div className="flex items-center gap-2">
              <img
                src="/brand/isotipo-vala.png"
                alt="Isotipo oficial VALA en Tablet Android"
                width={22}
                height={22}
                className="h-5 w-5 object-contain"
              />
              <img
                src="/brand/logo-vala.png"
                alt="Logotipo oficial VALA POS en Tablet"
                width={76}
                height={22}
                className="h-4 w-auto object-contain brightness-0 invert"
              />
            </div>
            <span className="text-[9px] font-bold text-[var(--vala-cyan-bright)]">
              Tablet Android
            </span>
          </div>

          <div className="my-2 grid grid-cols-3 gap-2">
            {[
              { label: "Ventas", value: formatUsd(sampleUsd) },
              { label: "Stock", value: "Activo" },
              { label: "VALI IA", value: "En línea" },
            ].map((tile) => (
              <div
                key={tile.label}
                className="rounded-lg border border-white/12 bg-white/10 p-2"
              >
                <p className="text-[8px] font-semibold uppercase text-white/65">
                  {tile.label}
                </p>
                <p className="tabular-nums-strict mt-0.5 text-[10px] font-extrabold text-white">
                  {tile.value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5 text-[9px]">
            <span className="font-semibold text-white/80">Gastos · Fiados · Cierre</span>
            <span className="font-extrabold text-emerald-300">Sincronizado</span>
          </div>
        </div>
      </div>

      {/* Portrait Android Smartphone Mockup (Foreground Right) */}
      <div className="absolute bottom-3 right-3 w-[118px] rounded-[24px] border border-white/25 bg-gradient-to-b from-[#2A1E52] to-[#110B26] p-1.5 shadow-[0_24px_48px_-10px_rgba(12,6,36,0.75)] sm:bottom-4 sm:right-6 sm:w-[132px]">
        {/* Front camera dot */}
        <div
          aria-hidden="true"
          className="mx-auto mb-1 h-1 w-7 rounded-full bg-white/20"
        />
        <div className="flex aspect-[9/16] w-full flex-col items-center justify-between overflow-hidden rounded-[17px] border border-white/15 bg-gradient-to-b from-[#22115B] via-[#1B0E44] to-[#0D2142] p-2.5 text-center text-white">
          <span className="text-[8px] font-bold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
            Tu Teléfono
          </span>

          <div className="flex flex-col items-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 p-1.5">
              <img
                src="/brand/isotipo-vala.png"
                alt="Isotipo oficial VALA en Smartphone Android"
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
              />
            </div>
            <img
              src="/brand/logo-vala.png"
              alt="Logotipo oficial VALA POS en Smartphone"
              width={72}
              height={20}
              className="mt-2 h-3.5 w-auto object-contain brightness-0 invert"
            />
          </div>

          <div className="w-full rounded-lg border border-[var(--vala-cyan)]/35 bg-[var(--vala-cyan)]/15 px-1.5 py-1">
            <p className="tabular-nums-strict text-[9px] font-extrabold text-white">
              {formatUsd(sampleUsd)}
            </p>
            <p className="tabular-nums-strict truncate text-[8px] font-semibold text-[var(--vala-cyan-bright)]">
              {formatBs(sampleBs)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
