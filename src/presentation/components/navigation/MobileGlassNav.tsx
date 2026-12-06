"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  HelpCircle,
  Home,
  LayoutGrid,
  Radio,
  Store,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { buildWhatsappUrl, formatBs } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import {
  VALA_NAV_BUSINESS_SECTORS,
  VALA_NAV_HARDWARE_MODELS,
  type NavSectionId,
} from "@/presentation/components/navigation/vala-nav-data";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";
import {
  DemoLockIcon,
  SmartPosDeviceIcon,
  ValaBoltIcon,
  ValiNodeIcon,
  WhatsAppIcon,
} from "@/presentation/components/shared/ValaIcons";

type RootSheetId = null | "explore" | "hardware" | "contact";
type NestedSheetId = null | "hardware" | "sectors" | "contact";

export function MobileGlassNav({
  activeSection,
  bcvRate,
  whatsappNumber,
  whatsappMessage,
}: {
  activeSection: NavSectionId;
  bcvRate: number;
  whatsappNumber: string;
  whatsappMessage: string;
}) {
  const modal = useAcquisitionModal();
  const [rootSheet, setRootSheet] = useState<RootSheetId>(null);
  const [nestedSheet, setNestedSheet] = useState<NestedSheetId>(null);

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);
  const isSheetOpen = rootSheet !== null;

  useEffect(() => {
    if (!isSheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (nestedSheet) {
          setNestedSheet(null);
        } else {
          setRootSheet(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSheetOpen, nestedSheet]);

  const closeAllSheets = () => {
    setNestedSheet(null);
    setRootSheet(null);
  };

  const navigateToAnchor = (href: string) => {
    closeAllSheets();
    setTimeout(() => {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
  };

  const openRootSheet = (sheet: Exclude<RootSheetId, null>) => {
    setNestedSheet(null);
    setRootSheet((cur) => (cur === sheet ? null : sheet));
  };

  return (
    <>
      {/* 1. Minimal Frosted Glass Top Brand Strip (Mobile only) */}
      <header className="vala-liquid-glass-light sticky top-0 z-30 md:hidden">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              navigateToAnchor("#hero");
            }}
            aria-label="VALA POS — Inicio"
            className="inline-flex min-h-[44px] items-center"
          >
            <ValaLogo variant="dark" />
          </a>

          <div className="flex items-center gap-2">
            <span className="tabular-nums-strict text-[11px] font-extrabold text-[var(--vala-indigo)]">
              BCV {formatBs(bcvRate)}
            </span>
            <button
              type="button"
              onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
              className="vala-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold"
            >
              <ValaBoltIcon className="h-3.5 w-3.5 text-[var(--vala-cyan-bright)]" />
              Empezar
            </button>
          </div>
        </div>
      </header>

      {/* 2. Floating Frosted Glass Bottom Tab Bar (Mobile only) */}
      <nav
        aria-label="Barra inferior móvil VALA POS"
        className="vala-liquid-glass vala-mobile-tabbar-safe fixed inset-x-3 z-40 rounded-[26px] px-1.5 py-1.5 text-white backdrop-blur-2xl backdrop-saturate-150 md:hidden"
      >
        <div className="grid grid-cols-5 items-center gap-0.5">
          <button
            type="button"
            onClick={() => navigateToAnchor("#hero")}
            aria-current={activeSection === "hero" && !isSheetOpen ? "page" : undefined}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold transition-colors ${
              activeSection === "hero" && !isSheetOpen
                ? "vala-liquid-glass-active text-[var(--vala-cyan-bright)]"
                : "text-white/80"
            }`}
          >
            <Home className="h-4 w-4 stroke-[1.9]" />
            <span>Inicio</span>
          </button>

          <button
            type="button"
            onClick={() => openRootSheet("explore")}
            aria-expanded={rootSheet === "explore"}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold transition-colors ${
              rootSheet === "explore"
                ? "vala-liquid-glass-active text-[var(--vala-cyan-bright)]"
                : "text-white/80"
            }`}
          >
            <Compass className="h-4 w-4 stroke-[1.9]" />
            <span>Explorar</span>
          </button>

          {/* Elevated Central VALA Action Button */}
          <button
            type="button"
            onClick={() => {
              closeAllSheets();
              modal?.openAcquisitionModal({ source: "web_landing" });
            }}
            aria-label="Empezar solicitud guiada"
            className="vala-btn-cyan mx-auto flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-extrabold"
          >
            <ValaBoltIcon className="h-4 w-4" />
            <span>Empezar</span>
          </button>

          <button
            type="button"
            onClick={() => openRootSheet("hardware")}
            aria-expanded={rootSheet === "hardware"}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold transition-colors ${
              rootSheet === "hardware"
                ? "vala-liquid-glass-active text-[var(--vala-cyan-bright)]"
                : "text-white/80"
            }`}
          >
            <SmartPosDeviceIcon className="h-4 w-4" />
            <span>POS</span>
          </button>

          <button
            type="button"
            onClick={() => openRootSheet("contact")}
            aria-expanded={rootSheet === "contact"}
            className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] font-bold transition-colors ${
              rootSheet === "contact"
                ? "vala-liquid-glass-active text-[var(--vala-cyan-bright)]"
                : "text-white/80"
            }`}
          >
            <Radio className="h-4 w-4 stroke-[1.9]" />
            <span>Contacto</span>
          </button>
        </div>
      </nav>

      {/* 3. Nested Frosted Glass Bottom Sheets Stack (Level 1 + Nested Level 2) */}
      {isSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#09041B]/65 backdrop-blur-[4px] md:hidden"
          onClick={closeAllSheets}
        >
          {/* LEVEL 1 SHEET */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              rootSheet === "explore"
                ? "Explorar VALA POS"
                : rootSheet === "hardware"
                  ? "Terminales Smart POS Newland"
                  : "Canales de contacto y demo"
            }
            onClick={(e) => e.stopPropagation()}
            className={`vala-liquid-glass-sheet animate-vala-sheet-up relative max-h-[82dvh] w-full overflow-y-auto rounded-t-[28px] px-4 pb-8 pt-3 text-white backdrop-blur-2xl backdrop-saturate-150 transition-all duration-300 ${
              nestedSheet ? "pointer-events-none -translate-y-5 scale-[0.94] opacity-70" : ""
            }`}
          >
            {/* Grab Handle */}
            <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/30" />

            {/* Sheet 1 Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--vala-cyan-bright)]">
                  {rootSheet === "explore"
                    ? "Navegación"
                    : rootSheet === "hardware"
                      ? "Ecosistema Newland"
                      : "Atención directa"}
                </p>
                <h2 className="text-lg font-extrabold text-white">
                  {rootSheet === "explore"
                    ? "Explorar VALA POS"
                    : rootSheet === "hardware"
                      ? "Terminales Smart POS"
                      : "Canales y Demo Privada"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAllSheets}
                aria-label="Cerrar panel de navegación"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* LEVEL 1: EXPLORE */}
            {rootSheet === "explore" && (
              <div className="mt-4 space-y-4">
                {/* Nested Drill-Down Triggers */}
                <div>
                  <p className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/55">
                    Submenús interactivos
                  </p>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setNestedSheet("hardware")}
                      className="flex min-h-[54px] w-full items-center justify-between rounded-2xl border border-white/14 bg-white/8 px-3.5 py-2.5 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--vala-violet)]/45 text-[var(--vala-cyan-bright)]">
                          <SmartPosDeviceIcon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-extrabold text-white">
                            Terminales Smart POS Newland
                          </span>
                          <span className="block text-[11px] text-white/70">
                            N950S, N750 y N950K · Ver modelos
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setNestedSheet("sectors")}
                      className="flex min-h-[54px] w-full items-center justify-between rounded-2xl border border-white/14 bg-white/8 px-3.5 py-2.5 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--vala-cyan)]/20 text-[var(--vala-cyan-bright)]">
                          <Store className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-extrabold text-white">
                            Tipos de negocio compatibles
                          </span>
                          <span className="block text-[11px] text-white/70">
                            5 giros comerciales · Ver detalle
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setNestedSheet("contact")}
                      className="flex min-h-[54px] w-full items-center justify-between rounded-2xl border border-white/14 bg-white/8 px-3.5 py-2.5 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                          <DemoLockIcon className="h-4 w-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-extrabold text-white">
                            Canales, Tasa BCV y Demo Privada
                          </span>
                          <span className="tabular-nums-strict block text-[11px] text-white/70">
                            1 USD = {formatBs(bcvRate)} · WhatsApp y Demo
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                    </button>
                  </div>
                </div>

                {/* Direct Section Jumps */}
                <div>
                  <p className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/55">
                    Ir directo a sección
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { href: "#como-funciona", label: "Cómo funciona", icon: ArrowLeftRight },
                      { href: "#pilares", label: "Los 3 pilares", icon: LayoutGrid },
                      { href: "#vali-ia", label: "VALI IA", icon: ValiNodeIcon },
                      { href: "#preguntas", label: "Preguntas", icon: HelpCircle },
                    ].map((link) => {
                      const Icon = link.icon;
                      return (
                        <button
                          key={link.href}
                          type="button"
                          onClick={() => navigateToAnchor(link.href)}
                          className="flex min-h-[46px] items-center gap-2.5 rounded-xl border border-white/12 bg-white/6 px-3 text-xs font-bold text-white/90"
                        >
                          <Icon className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                          <span className="truncate">{link.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* LEVEL 1: HARDWARE */}
            {rootSheet === "hardware" && (
              <HardwareSheetContent
                onSelectModel={(modelId) => {
                  closeAllSheets();
                  modal?.openAcquisitionModal({
                    initialWantsPos: true,
                    initialModel: modelId,
                    source: "web_landing",
                  });
                }}
                onViewShowcase={() => navigateToAnchor("#hardware")}
              />
            )}

            {/* LEVEL 1: CONTACT */}
            {rootSheet === "contact" && (
              <ContactSheetContent
                bcvRate={bcvRate}
                waHref={waHref}
                onClose={closeAllSheets}
                onStartAcquisition={() => {
                  closeAllSheets();
                  modal?.openAcquisitionModal({ source: "web_landing" });
                }}
              />
            )}
          </div>

          {/* LEVEL 2 NESTED SHEET (slides over recessed Level 1 Sheet) */}
          {nestedSheet && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={
                nestedSheet === "hardware"
                  ? "Modelos Smart POS Newland"
                  : nestedSheet === "sectors"
                    ? "Giros de negocio compatibles"
                    : "Canales, BCV y Demo"
              }
              onClick={(e) => e.stopPropagation()}
              className="vala-liquid-glass-sheet animate-vala-sheet-up absolute inset-x-0 bottom-0 z-10 max-h-[78dvh] w-full overflow-y-auto rounded-t-[28px] px-4 pb-8 pt-3 text-white backdrop-blur-2xl backdrop-saturate-150"
            >
              <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/35" />

              <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-3">
                <button
                  type="button"
                  onClick={() => setNestedSheet(null)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 text-xs font-extrabold text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Volver
                </button>
                <p className="truncate text-sm font-extrabold text-white">
                  {nestedSheet === "hardware"
                    ? "Smart POS Newland"
                    : nestedSheet === "sectors"
                      ? "Tipos de negocio"
                      : "Canales y Demo"}
                </p>
                <button
                  type="button"
                  onClick={closeAllSheets}
                  aria-label="Cerrar panel anidado"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {nestedSheet === "hardware" && (
                <HardwareSheetContent
                  onSelectModel={(modelId) => {
                    closeAllSheets();
                    modal?.openAcquisitionModal({
                      initialWantsPos: true,
                      initialModel: modelId,
                      source: "web_landing",
                    });
                  }}
                  onViewShowcase={() => navigateToAnchor("#hardware")}
                />
              )}

              {nestedSheet === "sectors" && (
                <div className="mt-4 space-y-2.5">
                  {VALA_NAV_BUSINESS_SECTORS.map((sector) => (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => navigateToAnchor(sector.href)}
                      className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-white/14 bg-white/8 px-3.5 py-2.5 text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-white">{sector.label}</p>
                        <p className="text-xs text-white/75">{sector.detail}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                    </button>
                  ))}
                </div>
              )}

              {nestedSheet === "contact" && (
                <ContactSheetContent
                  bcvRate={bcvRate}
                  waHref={waHref}
                  onClose={closeAllSheets}
                  onStartAcquisition={() => {
                    closeAllSheets();
                    modal?.openAcquisitionModal({ source: "web_landing" });
                  }}
                />
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function HardwareSheetContent({
  onSelectModel,
  onViewShowcase,
}: {
  onSelectModel: (id: (typeof VALA_NAV_HARDWARE_MODELS)[number]["id"]) => void;
  onViewShowcase: () => void;
}) {
  return (
    <div className="mt-4 space-y-3">
      {VALA_NAV_HARDWARE_MODELS.map((model) => (
        <div
          key={model.id}
          className="rounded-2xl border border-white/14 bg-white/8 p-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-white">{model.name}</p>
              <p className="mt-0.5 text-xs text-white/75">{model.shortSpec}</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectModel(model.id)}
              className="vala-btn-cyan inline-flex min-h-[44px] shrink-0 items-center rounded-xl px-3.5 text-xs font-extrabold"
            >
              Solicitar
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={onViewShowcase}
        className="flex min-h-[46px] w-full items-center justify-center rounded-2xl border border-white/16 bg-white/10 text-xs font-extrabold text-white"
      >
        Ver vitrina técnica en la página
      </button>
    </div>
  );
}

function ContactSheetContent({
  bcvRate,
  waHref,
  onClose,
  onStartAcquisition,
}: {
  bcvRate: number;
  waHref: string;
  onClose: () => void;
  onStartAcquisition: () => void;
}) {
  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-2xl border border-white/14 bg-white/8 p-3.5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--vala-cyan-bright)]">
          Tasa de referencia BCV hoy
        </p>
        <p className="tabular-nums-strict mt-1 text-xl font-extrabold text-white">
          1 USD = {formatBs(bcvRate)}
        </p>
      </div>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#0F7A43] px-4 text-sm font-extrabold text-white shadow-lg"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Escribir ahora por WhatsApp
      </a>

      <Link
        href="/simulador"
        onClick={onClose}
        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-white/18 bg-white/10 px-4 text-sm font-bold text-white"
      >
        <DemoLockIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
        Solicitar demo privada Smart POS
      </Link>

      <button
        type="button"
        onClick={onStartAcquisition}
        className="vala-btn-cyan flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold"
      >
        <ValaBoltIcon className="h-4 w-4" />
        Empezar solicitud guiada
      </button>
    </div>
  );
}
