"use client";

import { Wifi } from "lucide-react";

/**
 * Mockup realista estilo Smart POS Newland (cabezal térmico superior,
 * zona NFC contactless con LEDs de estado, ranura de ticket, botones laterales,
 * lector de chip inferior y pantalla táctil HD).
 */
export function SmartPosMockupFrame({
  children,
  modelLabel = "SMART POS · VALA",
  compact = false,
}: {
  children: React.ReactNode;
  modelLabel?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative mx-auto select-none ${
        compact ? "w-full max-w-[290px]" : "w-full max-w-[348px]"
      }`}
    >
      {/* Left Hardware Power & Volume Buttons */}
      <span
        aria-hidden="true"
        className="absolute -left-[5px] top-[32%] h-9 w-[5px] rounded-l-md bg-gradient-to-b from-[#3E4457] to-[#232736] shadow-sm"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[5px] top-[44%] h-14 w-[5px] rounded-l-md bg-gradient-to-b from-[#3E4457] to-[#232736] shadow-sm"
      />

      {/* Right Magnetic Stripe Card Reader Channel */}
      <span
        aria-hidden="true"
        className="absolute -right-[5px] top-[24%] h-[52%] w-[6px] rounded-r-lg border-y border-r border-white/10 bg-gradient-to-b from-[#2B3042] via-[#1B1F2D] to-[#2B3042] shadow-md"
      />

      {/* Main Sculpted Smart POS Chassis */}
      <div className="relative overflow-hidden rounded-[2.45rem] border border-white/15 bg-gradient-to-b from-[#3B4054] via-[#252838] to-[#171926] p-2.5 shadow-[0_34px_75px_-22px_rgba(15,7,41,0.68),inset_0_1px_1px_rgba(255,255,255,0.22)]">
        {/* Top Printer & Contactless NFC Head */}
        <div className="relative mb-2 rounded-t-[1.85rem] rounded-b-xl border border-white/10 bg-gradient-to-b from-[#454B61] via-[#313649] to-[#222536] px-4 pb-2.5 pt-3 shadow-inner">
          {/* Contactless NFC EMV 4-LED Status Strip */}
          <div className="mb-1.5 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--vala-cyan-bright)]/65" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
          </div>

          {/* Contactless NFC Emblem */}
          <div className="flex items-center justify-center gap-2 text-white/75">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/8">
              <Wifi className="h-3.5 w-3.5 rotate-90 text-[var(--vala-cyan-bright)]" />
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/65">
              NFC · Contactless
            </span>
          </div>

          {/* Thermal Paper Exit Slot with Subtle Serrated Edge */}
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-2 w-[82%] rounded-full border-t border-white/10 bg-[#0D0F18] shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]"
          />
        </div>

        {/* Recessed HD Touchscreen Display Bezel */}
        <div className="relative rounded-[1.5rem] border border-white/12 bg-[#0B0D16] p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
          {/* Subtle Top Glass Specular Glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-1.5 z-20 h-6 rounded-t-[1.25rem] bg-gradient-to-b from-white/10 to-transparent"
          />
          <div className="relative overflow-hidden rounded-[1.2rem] bg-[#141126]">
            {children}
          </div>
        </div>

        {/* Bottom Smart POS Chin + EMV Chip Card Slot */}
        <div className="mt-2.5 flex flex-col items-center pb-1">
          <div className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-[var(--vala-cyan)]" />
            <span className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-white/50">
              {modelLabel}
            </span>
            <span className="h-1 w-1 rounded-full bg-[var(--vala-violet)]" />
          </div>

          {/* Bottom EMV Chip Card Insertion Slot */}
          <div
            aria-hidden="true"
            className="mt-2 h-1.5 w-24 rounded-full border-b border-white/10 bg-[#0B0C14] shadow-[inset_0_2px_3px_rgba(0,0,0,0.95)]"
          />
        </div>
      </div>

      {/* Grounded Studio Drop Shadow */}
      <div
        aria-hidden="true"
        className="mx-auto mt-3 h-4 w-[78%] rounded-full bg-[var(--vala-indigo)]/25 blur-xl"
      />
    </div>
  );
}
