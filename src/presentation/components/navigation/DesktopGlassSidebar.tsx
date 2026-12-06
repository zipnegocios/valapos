"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Home,
  LayoutGrid,
  Lock,
  Radio,
  Search,
  Store,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildWhatsappUrl, formatBs } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import {
  VALA_NAV_HARDWARE_MODELS,
  VALA_NAV_SECTIONS,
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

function SectionIcon({ id, className }: { id: NavSectionId; className?: string }) {
  switch (id) {
    case "hero":
      return <Home className={className} />;
    case "como-funciona":
      return <ArrowLeftRight className={className} />;
    case "pilares":
      return <LayoutGrid className={className} />;
    case "negocios":
      return <Store className={className} />;
    case "hardware":
      return <SmartPosDeviceIcon className={className} />;
    case "vali-ia":
      return <ValiNodeIcon className={className} />;
    case "preguntas":
      return <HelpCircle className={className} />;
  }
}

export function DesktopGlassSidebar({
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
  const [expanded, setExpanded] = useState(false);
  const [panelView, setPanelView] = useState<"main" | "channels">("main");
  const [hardwareOpen, setHardwareOpen] = useState(true);
  const [query, setQuery] = useState("");
  const sidebarRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);

  // Close expanded drawer on Escape or outside click
  useEffect(() => {
    if (!expanded) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (panelView === "channels") {
          setPanelView("main");
        } else if (query) {
          setQuery("");
        } else {
          setExpanded(false);
        }
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setExpanded(false);
        setPanelView("main");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [expanded, panelView, query]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return VALA_NAV_SECTIONS;
    return VALA_NAV_SECTIONS.filter(
      (item) =>
        item.label.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const filteredModels = useMemo(() => {
    if (!normalizedQuery) return VALA_NAV_HARDWARE_MODELS;
    return VALA_NAV_HARDWARE_MODELS.filter(
      (m) =>
        m.name.toLowerCase().includes(normalizedQuery) ||
        m.shortSpec.toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const mainSections = filteredSections.filter((s) => s.group === "main");
  const exploreSections = filteredSections.filter((s) => s.group === "explore");

  const handleOpenSearch = () => {
    setPanelView("main");
    setExpanded(true);
    setTimeout(() => searchInputRef.current?.focus(), 220);
  };

  const handleOpenChannels = () => {
    setPanelView("channels");
    setExpanded(true);
  };

  const handleToggleExpand = () => {
    setExpanded((prev) => {
      if (prev) setPanelView("main");
      return !prev;
    });
  };

  const handleNavigateAnchor = (href: string) => {
    setExpanded(false);
    setPanelView("main");
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {expanded && (
        <div
          aria-hidden="true"
          onClick={() => {
            setExpanded(false);
            setPanelView("main");
          }}
          className="fixed inset-0 z-30 hidden bg-[#0F0729]/18 backdrop-blur-[2px] transition-opacity duration-200 md:block"
        />
      )}
      <aside
        ref={sidebarRef}
        aria-label="Navegación lateral flotante VALA POS"
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 md:block"
      >
        <div
          className={`vala-liquid-glass relative flex max-h-[calc(100dvh-2rem)] flex-col text-white backdrop-blur-2xl backdrop-saturate-150 transition-[width,border-radius] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            expanded ? "w-[280px] rounded-[28px] p-3.5" : "w-[68px] rounded-[34px] px-2 py-3"
          }`}
        >
        {/* Specular Floating Expand / Collapse Toggle Button on Right Border */}
        <button
          type="button"
          onClick={handleToggleExpand}
          aria-expanded={expanded}
          aria-label={expanded ? "Colapsar menú de navegación" : "Expandir menú de navegación"}
          className="group absolute -right-5 top-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-offset-2"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[var(--vala-indigo)] shadow-[0_6px_18px_rgba(15,7,41,0.45)] transition-transform duration-200 group-hover:scale-110">
            {expanded ? (
              <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
            ) : (
              <ChevronRight className="h-4 w-4 stroke-[2.5]" />
            )}
          </span>
          {!expanded && (
            <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+4px)] whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              Expandir
            </span>
          )}
        </button>

        {/* ===================== COLLAPSED RAIL MODE ===================== */}
        {!expanded && (
          <nav
            aria-label="Navegación principal compacta"
            className="flex flex-col items-center gap-1.5"
          >
            {/* Circular Brand Mark */}
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                handleNavigateAnchor("#hero");
              }}
              aria-label="VALA POS — Inicio"
              className="group relative mb-1 inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[var(--vala-cyan)] via-[var(--vala-cyan)] to-[var(--vala-violet)] text-[#0F0729] shadow-[0_0_24px_-4px_rgba(107,227,242,0.75)] transition-transform hover:scale-105"
            >
              <ValaBoltIcon className="h-5 w-5" />
              <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                VALA POS
              </span>
            </a>

            {/* Quick Search Icon */}
            <button
              type="button"
              onClick={handleOpenSearch}
              aria-label="Buscar sección o modelo Newland"
              className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/12 hover:text-white"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.8]" />
              <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                Buscar
              </span>
            </button>

            <span aria-hidden="true" className="my-0.5 h-px w-7 bg-white/15" />

            {/* Section Rail Icons */}
            {VALA_NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigateAnchor(item.href);
                  }}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={`group relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-all ${
                    isActive
                      ? "vala-liquid-glass-active text-[var(--vala-cyan-bright)]"
                      : "text-white/80 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  <SectionIcon id={item.id} className="h-[18px] w-[18px] stroke-[1.8]" />
                  {item.id === "hardware" && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--vala-cyan-bright)]"
                    />
                  )}
                  <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span>{item.label}</span>
                    {item.id === "hardware" && (
                      <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--vala-cyan-bright)]">
                        3
                      </span>
                    )}
                  </span>
                </a>
              );
            })}

            <span aria-hidden="true" className="my-0.5 h-px w-7 bg-white/15" />

            {/* Channels & Demo Drill-Down Trigger */}
            <button
              type="button"
              onClick={handleOpenChannels}
              aria-label="Abrir canales de atención, tasa BCV y demo"
              className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/12 hover:text-white"
            >
              <Radio className="h-[18px] w-[18px] stroke-[1.8]" />
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-400"
              />
              <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span>Canales y Demo</span>
                <span className="rounded-md bg-[var(--vala-cyan)]/20 px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--vala-cyan-bright)]">
                  BCV
                </span>
              </span>
            </button>

            {/* Official WhatsApp Direct Link */}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Hablar por WhatsApp"
              className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#25D366] transition-colors hover:bg-white/12"
            >
              <WhatsAppIcon className="h-[19px] w-[19px]" />
              <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                WhatsApp directo
              </span>
            </a>

            {/* Bottom Solid Accent CTA (Open Guided Acquisition) */}
            <button
              type="button"
              onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
              aria-label="Empezar solicitud guiada"
              className="group vala-btn-cyan relative mt-1 inline-flex h-11 w-11 items-center justify-center rounded-full"
            >
              <ValaBoltIcon className="h-5 w-5" />
              <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                Empezar ahora
              </span>
            </button>
          </nav>
        )}

        {/* ===================== EXPANDED PANEL: MAIN VIEW ===================== */}
        {expanded && panelView === "main" && (
          <div className="flex min-h-0 flex-col">
            {/* Brand Header */}
            <div className="flex items-center gap-3 px-1 pb-3">
              <a
                href="#hero"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigateAnchor("#hero");
                }}
                className="flex flex-col"
              >
                <ValaLogo variant="light" />
                <span className="mt-1 text-[11px] font-medium text-white/65">
                  POS Móvil · USD y Bolívares
                </span>
              </a>
            </div>

            {/* Translucent Quick Search Bar */}
            <div className="relative mb-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ir a sección o modelo..."
                aria-label="Filtrar secciones de navegación"
                className="min-h-[40px] w-full rounded-xl border border-white/15 bg-white/8 pl-9 pr-8 text-xs font-medium text-white placeholder:text-white/55 focus:border-[var(--vala-cyan-bright)]/60 focus:bg-white/12 focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-white/15 bg-white/8 px-1.5 py-0.5 text-[10px] font-bold text-white/60"
                >
                  ESC
                </span>
              )}
            </div>

            {/* Scrollable Navigation Groups */}
            <nav
              aria-label="Navegación principal expandida"
              className="no-scrollbar flex-1 space-y-3 overflow-y-auto pr-0.5"
            >
              {mainSections.length > 0 && (
                <div>
                  <p className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                    Principal
                  </p>
                  <ul className="space-y-0.5">
                    {mainSections.map((item) => {
                      const isActive = activeSection === item.id;
                      return (
                        <li key={item.id}>
                          <a
                            href={item.href}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavigateAnchor(item.href);
                            }}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex min-h-[40px] items-center gap-3 rounded-xl px-2.5 text-sm font-semibold transition-all ${
                              isActive
                                ? "vala-liquid-glass-active text-white"
                                : "text-white/80 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            <SectionIcon
                              id={item.id}
                              className={`h-4 w-4 shrink-0 stroke-[1.8] ${
                                isActive ? "text-[var(--vala-cyan-bright)]" : "text-white/70"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {(exploreSections.length > 0 || filteredModels.length > 0) && (
                <div>
                  <p className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                    Soluciones
                  </p>
                  <ul className="space-y-0.5">
                    {exploreSections.map((item) => {
                      const isActive = activeSection === item.id;
                      if (item.id === "hardware") {
                        return (
                          <li key={item.id}>
                            <div className="flex items-center">
                              <a
                                href={item.href}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleNavigateAnchor(item.href);
                                }}
                                aria-current={isActive ? "page" : undefined}
                                className={`flex min-h-[40px] flex-1 items-center gap-3 rounded-xl px-2.5 text-sm font-semibold transition-all ${
                                  isActive
                                    ? "vala-liquid-glass-active text-white"
                                    : "text-white/80 hover:bg-white/10 hover:text-white"
                                }`}
                              >
                                <SmartPosDeviceIcon
                                  className={`h-4 w-4 shrink-0 ${
                                    isActive
                                      ? "text-[var(--vala-cyan-bright)]"
                                      : "text-white/70"
                                  }`}
                                />
                                <span className="truncate">{item.label}</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => setHardwareOpen((v) => !v)}
                                aria-expanded={hardwareOpen}
                                aria-label={
                                  hardwareOpen
                                    ? "Ocultar modelos Newland"
                                    : "Mostrar modelos Newland"
                                }
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
                              >
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform duration-200 ${
                                    hardwareOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            </div>

                            {/* Tree Sub-items with thin glass vertical guide */}
                            {(hardwareOpen || Boolean(normalizedQuery)) &&
                              filteredModels.length > 0 && (
                                <ul className="ml-5 mt-1 space-y-0.5 border-l border-white/18 pl-3">
                                  {filteredModels.map((model) => (
                                    <li key={model.id}>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setExpanded(false);
                                          modal?.openAcquisitionModal({
                                            initialWantsPos: true,
                                            initialModel: model.id,
                                            source: "web_landing",
                                          });
                                        }}
                                        className="flex min-h-[38px] w-full items-center justify-between rounded-lg px-2 text-left text-xs font-semibold text-white/78 transition-colors hover:bg-white/10 hover:text-white"
                                      >
                                        <span className="inline-flex items-center gap-2">
                                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--vala-cyan-bright)]" />
                                          {model.name}
                                        </span>
                                        <span className="text-[10px] font-bold text-[var(--vala-cyan-bright)]">
                                          Solicitar
                                        </span>
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                          </li>
                        );
                      }

                      return (
                        <li key={item.id}>
                          <a
                            href={item.href}
                            onClick={(e) => {
                              e.preventDefault();
                              handleNavigateAnchor(item.href);
                            }}
                            aria-current={isActive ? "page" : undefined}
                            className={`flex min-h-[40px] items-center gap-3 rounded-xl px-2.5 text-sm font-semibold transition-all ${
                              isActive
                                ? "vala-liquid-glass-active text-white"
                                : "text-white/80 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            <SectionIcon
                              id={item.id}
                              className={`h-4 w-4 shrink-0 stroke-[1.8] ${
                                isActive ? "text-[var(--vala-cyan-bright)]" : "text-white/70"
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Direct Channels & Private Demo Group */}
              <div>
                <p className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                  Atención
                </p>
                <div className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => setPanelView("channels")}
                    className="flex min-h-[40px] w-full items-center justify-between rounded-xl px-2.5 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Radio className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                      <span>Canales y Tasa BCV</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[var(--vala-cyan-bright)]">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </button>

                  <Link
                    href="/simulador"
                    onClick={() => setExpanded(false)}
                    className="flex min-h-[40px] items-center justify-between rounded-xl px-2.5 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <span className="inline-flex items-center gap-3">
                      <DemoLockIcon className="h-4 w-4 text-white/70" />
                      <span>Solicitar demo</span>
                    </span>
                    <span className="rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] font-bold text-white/80">
                      Privada
                    </span>
                  </Link>
                </div>
              </div>
            </nav>

            {/* Bottom Solid Accent CTA */}
            <div className="mt-3 border-t border-white/12 pt-3">
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  modal?.openAcquisitionModal({ source: "web_landing" });
                }}
                className="vala-btn-cyan flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-xs font-extrabold"
              >
                <ValaBoltIcon className="h-4 w-4" />
                Empezar solicitud guiada
              </button>
              <p className="mt-2 text-center text-[10px] font-medium text-white/55">
                Solutions Systems 2526 C.A
              </p>
            </div>
          </div>
        )}

        {/* ===================== EXPANDED PANEL: DRILL-DOWN CHANNELS VIEW ===================== */}
        {expanded && panelView === "channels" && (
          <div className="animate-vala-slide-panel flex min-h-0 flex-col">
            <div className="flex items-center gap-2.5 border-b border-white/12 pb-3">
              <button
                type="button"
                onClick={() => setPanelView("main")}
                aria-label="Volver al menú principal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/18 bg-white/10 text-white transition-colors hover:bg-white/18"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-white">Canales y Demo</p>
                <p className="text-[11px] text-white/65">Respuesta comercial directa</p>
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              {/* Live Official BCV Card */}
              <div className="rounded-2xl border border-white/14 bg-white/8 p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[var(--vala-cyan-bright)]">
                  Tasa de referencia BCV hoy
                </p>
                <p className="tabular-nums-strict mt-1 text-lg font-extrabold text-white">
                  1 USD = {formatBs(bcvRate)}
                </p>
                <p className="mt-0.5 text-[11px] text-white/65">
                  Sincronizada diariamente con fuente oficial.
                </p>
              </div>

              {/* Official WhatsApp Row */}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-white/12 bg-white/8 px-3 py-2.5 transition-colors hover:bg-white/14"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F7A43] text-white">
                  <WhatsAppIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-white">WhatsApp directo</p>
                  <p className="truncate text-[11px] text-white/70">Habla con un asesor ahora</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-white/60" />
              </a>

              {/* Private Smart POS Demo Row */}
              <Link
                href="/simulador"
                onClick={() => {
                  setExpanded(false);
                  setPanelView("main");
                }}
                className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-white/12 bg-white/8 px-3 py-2.5 transition-colors hover:bg-white/14"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--vala-violet)]/45 text-[var(--vala-cyan-bright)]">
                  <DemoLockIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-white">Demo Smart POS</p>
                  <p className="truncate text-[11px] text-white/70">
                    Solicitar acceso privado autorizado
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-white/60" />
              </Link>

              {/* Internal Admin Access */}
              <Link
                href="/admin"
                onClick={() => {
                  setExpanded(false);
                  setPanelView("main");
                }}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 text-[var(--vala-cyan-bright)]" />
                  Panel administrativo
                </span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 border-t border-white/12 pt-3">
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  setPanelView("main");
                  modal?.openAcquisitionModal({ source: "web_landing" });
                }}
                className="vala-btn-cyan flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-xs font-extrabold"
              >
                <ValaBoltIcon className="h-4 w-4" />
                Empezar solicitud guiada
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
    </>
  );
}
