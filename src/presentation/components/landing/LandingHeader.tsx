"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";
import {
  SmartPosDeviceIcon,
  ValaBoltIcon,
  WhatsAppIcon,
} from "@/presentation/components/shared/ValaIcons";

const NAV_LINKS = [
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#negocios", label: "Negocios" },
  { href: "#hardware", label: "Hardware" },
  { href: "#preguntas", label: "Preguntas" },
] as const;

export function LandingHeader({
  whatsappNumber,
  whatsappMessage,
}: {
  whatsappNumber: string;
  whatsappMessage: string;
}) {
  const modal = useAcquisitionModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/96">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-lg focus-visible:outline-offset-4"
          aria-label="VALA POS — Inicio"
        >
          <ValaLogo variant="dark" />
        </Link>

        {/* Desktop Nav (max 4 concise links) */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold text-[var(--vala-ink)]/80 transition-colors hover:bg-[var(--vala-indigo)]/5 hover:text-[var(--vala-indigo)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/simulador"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-4 text-sm font-bold text-[var(--vala-indigo)] transition-colors hover:border-[var(--vala-violet)]/40 hover:bg-[var(--vala-violet)]/5"
          >
            <SmartPosDeviceIcon className="h-4 w-4 text-[var(--vala-violet)]" />
            Solicitar demo
          </Link>
          <button
            type="button"
            onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
            className="vala-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold"
          >
            <ValaBoltIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
            Empezar ahora
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
            className="vala-btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
          >
            <ValaBoltIcon className="h-3.5 w-3.5 text-[var(--vala-cyan-bright)]" />
            Empezar
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--vala-indigo)]/15 bg-white text-[var(--vala-indigo)]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[var(--vala-indigo)]/10 bg-white px-4 py-4 shadow-xl md:hidden"
        >
          <nav aria-label="Navegación móvil" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-semibold text-[var(--vala-indigo)] hover:bg-[var(--vala-canvas)]"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[var(--vala-indigo)]/10 pt-3">
              <Link
                href="/simulador"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-4 text-sm font-bold text-[var(--vala-indigo)]"
              >
                <SmartPosDeviceIcon className="h-4 w-4 text-[var(--vala-violet)]" />
                Solicitar demo Smart POS
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  modal?.openAcquisitionModal({ source: "web_landing" });
                }}
                className="vala-btn-primary flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold"
              >
                <ValaBoltIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                Empezar solicitud guiada
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#15803D]/25 bg-emerald-50 px-4 text-sm font-bold text-emerald-950"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#15803D]" />
                Escribir por WhatsApp
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
