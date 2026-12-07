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
import { buildWhatsappUrl } from "@/domain/services/currency";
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

const SECTION_TONES: Record<
  NavSectionId,
  { tone: string; orbText: string; glow: string }
> = {
  hero: { tone: "#8B5CF6", orbText: "#ffffff", glow: "rgba(139, 92, 246, 0.58)" },
  "como-funciona": { tone: "#A855F7", orbText: "#ffffff", glow: "rgba(168, 85, 247, 0.56)" },
  negocios: { tone: "#7C3AED", orbText: "#ffffff", glow: "rgba(124, 58, 237, 0.58)" },
  pilares: { tone: "#22D3EE", orbText: "#090418", glow: "rgba(34, 211, 238, 0.58)" },
  "vali-ia": { tone: "#C084FC", orbText: "#12072D", glow: "rgba(192, 132, 252, 0.56)" },
  hardware: { tone: "#6366F1", orbText: "#ffffff", glow: "rgba(99, 102, 241, 0.56)" },
  preguntas: { tone: "#25D366", orbText: "#052010", glow: "rgba(37, 211, 102, 0.52)" },
};

// Vertical Liquid Rail Geometry (zero clamping on all 7 section slots!)
const RAIL_W = 66;
const RAIL_R = 20;
const RAIL_PAD_Y = 18;
const RAIL_SLOT_H = 44;
const RAIL_TRACK_H = RAIL_PAD_Y * 2 + VALA_NAV_SECTIONS.length * RAIL_SLOT_H; // 344px

function getVerticalSlotY(idx: number): number {
  return RAIL_PAD_Y + (idx + 0.5) * RAIL_SLOT_H;
}

/**
 * Exact vertical liquid curved socket along the right edge of the Desktop rail,
 * hugging the floating luminous orb identically to the Mobile Liquid Glass Dock.
 */
function buildVerticalLiquidSocketPath(w: number, h: number, cy: number, lean: number): string {
  const r = RAIL_R;
  const half = 24;
  const depth = 19;
  const clampedCy = Math.max(r + half + 1, Math.min(h - r - half - 1, cy));
  const top = Math.max(r + 1, clampedCy - half + lean * 4);
  const bottom = Math.min(h - r - 1, clampedCy + half + lean * 4);
  const innerX = w - depth;

  return [
    `M ${r},0`,
    `L ${w - r},0`,
    `A ${r},${r} 0 0 1 ${w},${r}`,
    `L ${w},${top.toFixed(1)}`,
    `C ${w},${(top + 9).toFixed(1)} ${innerX.toFixed(1)},${(clampedCy - 15).toFixed(1)} ${innerX.toFixed(1)},${clampedCy.toFixed(1)}`,
    `C ${innerX.toFixed(1)},${(clampedCy + 15).toFixed(1)} ${w},${(bottom - 9).toFixed(1)} ${w},${bottom.toFixed(1)}`,
    `L ${w},${h - r}`,
    `A ${r},${r} 0 0 1 ${w - r},${h}`,
    `L ${r},${h}`,
    `A ${r},${r} 0 0 1 0,${h - r}`,
    `L 0,${r}`,
    `A ${r},${r} 0 0 1 ${r},0`,
    "Z",
  ].join(" ");
}

export function DesktopGlassSidebar({
  activeSection,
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
  const trackRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeIndex = Math.max(
    0,
    VALA_NAV_SECTIONS.findIndex((s) => s.id === activeSection),
  );
  const [railIndex, setRailIndex] = useState(activeIndex);

  // Spring physics for the vertical desktop orb & liquid SVG socket
  const orbYRef = useRef<number>(getVerticalSlotY(0));
  const velocityRef = useRef<number>(0);
  const pointerDownRef = useRef<boolean>(false);
  const pointerStartYRef = useRef<number>(0);
  const draggingRef = useRef<boolean>(false);
  const dragMovedRef = useRef<boolean>(false);
  const [orbRender, setOrbRender] = useState({ y: getVerticalSlotY(0), lean: 0 });

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);
  const activeItem = VALA_NAV_SECTIONS[railIndex] ?? VALA_NAV_SECTIONS[0];
  const activeTone = SECTION_TONES[activeItem.id];

  // Sync orb index with scroll-spy when not dragging
  useEffect(() => {
    if (!draggingRef.current) {
      setRailIndex(activeIndex);
    }
  }, [activeIndex]);

  // Vertical spring physics loop
  useEffect(() => {
    if (draggingRef.current) return;
    const targetY = getVerticalSlotY(railIndex);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      orbYRef.current = targetY;
      velocityRef.current = 0;
      setOrbRender({ y: targetY, lean: 0 });
      return;
    }

    let rafId = 0;
    const tick = () => {
      const dy = targetY - orbYRef.current;
      velocityRef.current = (velocityRef.current + dy * 0.2) * 0.68;
      orbYRef.current += velocityRef.current;
      const lean = Math.max(-1, Math.min(1, velocityRef.current / 22));
      setOrbRender({ y: orbYRef.current, lean });

      if (Math.abs(dy) > 0.35 || Math.abs(velocityRef.current) > 0.2) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        orbYRef.current = targetY;
        velocityRef.current = 0;
        setOrbRender({ y: targetY, lean: 0 });
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [railIndex]);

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

  const handleNavigateAnchor = (href: string, idx?: number) => {
    if (typeof idx === "number") setRailIndex(idx);
    setExpanded(false);
    setPanelView("main");
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Vertical drag along the collapsed Desktop Liquid Glass rail
  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    pointerDownRef.current = true;
    pointerStartYRef.current = e.clientY;
    draggingRef.current = false;
    dragMovedRef.current = false;
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current || !trackRef.current) return;
    if (!draggingRef.current) {
      if (Math.abs(e.clientY - pointerStartYRef.current) < 8) return;
      draggingRef.current = true;
      dragMovedRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    const rect = trackRef.current.getBoundingClientRect();
    const minY = getVerticalSlotY(0);
    const maxY = getVerticalSlotY(VALA_NAV_SECTIONS.length - 1);
    const relY = Math.max(minY, Math.min(maxY, e.clientY - rect.top));
    const delta = relY - orbYRef.current;
    const lean = Math.max(-1, Math.min(1, delta / 18));
    orbYRef.current = relY;
    setOrbRender({ y: relY, lean });

    const hoveredIdx = Math.max(
      0,
      Math.min(
        VALA_NAV_SECTIONS.length - 1,
        Math.floor((relY - RAIL_PAD_Y) / RAIL_SLOT_H),
      ),
    );
    if (hoveredIdx !== railIndex) {
      setRailIndex(hoveredIdx);
    }
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    const wasDragging = draggingRef.current;
    draggingRef.current = false;
    if (wasDragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      const chosen = VALA_NAV_SECTIONS[railIndex];
      if (chosen) handleNavigateAnchor(chosen.href, railIndex);
      window.requestAnimationFrame(() => {
        dragMovedRef.current = false;
      });
    }
  };

  const verticalSocketPath = buildVerticalLiquidSocketPath(
    RAIL_W,
    RAIL_TRACK_H,
    orbRender.y,
    orbRender.lean,
  );

  return (
    <>
      {expanded && (
        <div
          aria-hidden="true"
          onClick={() => {
            setExpanded(false);
            setPanelView("main");
          }}
          className="fixed inset-0 z-30 hidden bg-[#0F0729]/22 backdrop-blur-[2px] transition-opacity duration-200 md:block"
        />
      )}
      <aside
        ref={sidebarRef}
        aria-label="Navegación lateral flotante VALA POS"
        className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 md:block"
      >
        {/* ===================== COLLAPSED RAIL MODE (WITH LIQUID ORB + VERTICAL SVG SOCKET) ===================== */}
        {!expanded ? (
          <nav
            aria-label="Navegación principal compacta"
            className="flex flex-col items-center gap-2.5 select-none"
          >
            {/* Top Utility Glass Pill (Brand + Expand Toggle + Quick Search) */}
            <div className="vala-liquid-glass relative flex w-[66px] flex-col items-center gap-1.5 rounded-[26px] px-2 py-2.5 text-white backdrop-blur-2xl backdrop-saturate-150">
              <button
                type="button"
                onClick={handleToggleExpand}
                aria-expanded={expanded}
                aria-label="Expandir menú de navegación"
                className="group absolute -right-5 top-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-offset-2"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[var(--vala-indigo)] shadow-[0_6px_18px_rgba(15,7,41,0.45)] transition-transform duration-200 group-hover:scale-110">
                  <ChevronRight className="h-4 w-4 stroke-[2.5]" />
                </span>
                <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+4px)] whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  Expandir
                </span>
              </button>

              <a
                href="#hero"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigateAnchor("#hero", 0);
                }}
                aria-label="VALA POS — Inicio"
                className="group relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[var(--vala-cyan)] via-[var(--vala-cyan)] to-[var(--vala-violet)] text-[#0F0729] shadow-[0_0_22px_-4px_rgba(107,227,242,0.75)] transition-transform hover:scale-105"
              >
                <ValaBoltIcon tone="brand" className="h-6 w-6" />
                <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  VALA POS
                </span>
              </a>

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
            </div>

            {/* Central Vertical Liquid Glass Track with Floating Luminous Orb + Curved SVG Socket */}
            <div
              ref={trackRef}
              onPointerDown={handleTrackPointerDown}
              onPointerMove={handleTrackPointerMove}
              onPointerUp={handleTrackPointerUp}
              onPointerCancel={handleTrackPointerUp}
              style={{ width: `${RAIL_W}px`, height: `${RAIL_TRACK_H}px`, touchAction: "none" }}
              className="relative"
            >
              {/* Dynamic ambient glow behind vertical rail */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-full opacity-55 blur-xl transition-colors duration-300"
                style={{
                  background: `radial-gradient(circle at 60% ${orbRender.y}px, ${activeTone.glow} 0%, rgba(124, 58, 237, 0.16) 55%, transparent 82%)`,
                }}
              />

              {/* Clipped Frosted Glass Body bending around the active orb */}
              <div
                aria-hidden="true"
                className="vala-dock-grain pointer-events-none absolute inset-0 backdrop-blur-2xl backdrop-saturate-150"
                style={{
                  clipPath: `path('${verticalSocketPath}')`,
                  background:
                    "linear-gradient(180deg, rgba(24, 12, 62, 0.9) 0%, rgba(16, 10, 44, 0.94) 100%)",
                }}
              />

              {/* Specular SVG Rim tracing the vertical liquid notch */}
              <svg
                aria-hidden="true"
                viewBox={`0 0 ${RAIL_W} ${RAIL_TRACK_H}`}
                width={RAIL_W}
                height={RAIL_TRACK_H}
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="vala-vrail-rim" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                    <stop offset="100%" stopColor="rgba(196,181,253,0.44)" />
                  </linearGradient>
                </defs>
                <path
                  d={verticalSocketPath}
                  fill="none"
                  stroke="url(#vala-vrail-rim)"
                  strokeWidth="1.25"
                />
              </svg>

              {/* Floating Luminous Orb nestled inside the right-edge curved socket */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-[-17px] top-0 z-20 flex h-[40px] w-[40px] items-center justify-center rounded-full border border-white/45 transition-colors duration-200"
                style={{
                  transform: `translate3d(0, ${(orbRender.y - 20).toFixed(1)}px, 0) rotate(${(
                    orbRender.lean * 9
                  ).toFixed(1)}deg)`,
                  background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45) 0%, ${activeTone.tone} 65%)`,
                  color: activeTone.orbText,
                  boxShadow: `0 10px 24px -4px ${activeTone.glow}, 0 0 16px ${activeTone.glow}, inset 0 1px 2px rgba(255,255,255,0.65)`,
                }}
              >
                <SectionIcon id={activeItem.id} className="h-[18px] w-[18px] stroke-[2.2]" />
              </div>

              {/* 7 Vertical Section Slots */}
              <div
                style={{ paddingTop: `${RAIL_PAD_Y}px`, paddingBottom: `${RAIL_PAD_Y}px` }}
                className="relative z-10 flex h-full flex-col items-center"
              >
                {VALA_NAV_SECTIONS.map((item, idx) => {
                  const isActive = idx === railIndex;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        if (dragMovedRef.current) return;
                        handleNavigateAnchor(item.href, idx);
                      }}
                      aria-label={item.label}
                      aria-current={isActive ? "page" : undefined}
                      style={{ height: `${RAIL_SLOT_H}px` }}
                      className="group relative flex w-full items-center justify-center rounded-full text-white/80 transition-colors hover:text-white"
                    >
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 ${
                          isActive ? "scale-50 opacity-0" : "scale-100 hover:bg-white/12 opacity-100"
                        }`}
                      >
                        <SectionIcon id={item.id} className="h-[18px] w-[18px] stroke-[1.8]" />
                      </span>
                      <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+26px)] inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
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
              </div>
            </div>

            {/* Bottom Actions Glass Pill (Contacto + WhatsApp + Formalizar) */}
            <div className="vala-liquid-glass flex w-[66px] flex-col items-center gap-1.5 rounded-[26px] px-2 py-2.5 text-white backdrop-blur-2xl backdrop-saturate-150">
              <button
                type="button"
                onClick={handleOpenChannels}
                aria-label="Abrir canales de contacto y demostración"
                className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/12 hover:text-white"
              >
                <Radio className="h-[18px] w-[18px] stroke-[1.8]" />
                <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  Contacto y Demo
                </span>
              </button>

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

              <button
                type="button"
                onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
                aria-label="Formalizar solicitud"
                className="group vala-btn-cyan relative inline-flex h-10 w-10 items-center justify-center rounded-full"
              >
                <ValaBoltIcon tone="brand" loop className="h-[92%] w-[92%]" />
                <span className="vala-liquid-glass-tooltip pointer-events-none absolute left-[calc(100%+14px)] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  Formalizar solicitud
                </span>
              </button>
            </div>
          </nav>
        ) : (
          /* ===================== EXPANDED GLASS PANEL MODE ===================== */
          <div className="vala-liquid-glass relative flex max-h-[calc(100dvh-2rem)] w-[280px] flex-col rounded-[28px] p-3.5 text-white backdrop-blur-2xl backdrop-saturate-150">
            {/* Collapse Toggle Button on Right Border */}
            <button
              type="button"
              onClick={handleToggleExpand}
              aria-expanded={expanded}
              aria-label="Colapsar menú de navegación"
              className="group absolute -right-5 top-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-offset-2"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[var(--vala-indigo)] shadow-[0_6px_18px_rgba(15,7,41,0.45)] transition-transform duration-200 group-hover:scale-110">
                <ChevronLeft className="h-4 w-4 stroke-[2.5]" />
              </span>
            </button>

            {panelView === "main" ? (
              <div className="flex min-h-0 flex-col">
                <div className="flex items-center gap-3 px-1 pb-3">
                  <a
                    href="#hero"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigateAnchor("#hero", 0);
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
                                  handleNavigateAnchor(
                                    item.href,
                                    VALA_NAV_SECTIONS.findIndex((s) => s.id === item.id),
                                  );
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
                                      handleNavigateAnchor(
                                        item.href,
                                        VALA_NAV_SECTIONS.findIndex((s) => s.id === item.id),
                                      );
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
                                  handleNavigateAnchor(
                                    item.href,
                                    VALA_NAV_SECTIONS.findIndex((s) => s.id === item.id),
                                  );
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

                  {/* Direct Channels & Demo Group */}
                  <div>
                    <p className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/50">
                      Contacto
                    </p>
                    <div className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => setPanelView("channels")}
                        className="flex min-h-[40px] w-full items-center justify-between rounded-xl px-2.5 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <span className="inline-flex items-center gap-3">
                          <Radio className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                          <span>Canales y Demostración</span>
                        </span>
                        <ChevronRight className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                      </button>

                      <Link
                        href="/simulador"
                        onClick={() => setExpanded(false)}
                        className="flex min-h-[40px] items-center justify-between rounded-xl px-2.5 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <span className="inline-flex items-center gap-3">
                          <DemoLockIcon className="h-4 w-4 text-white/70" />
                          <span>Solicitar demostración</span>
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
                    <ValaBoltIcon tone="brand" className="h-4 w-4" />
                    Formalizar solicitud
                  </button>
                  <p className="mt-2 text-center text-[10px] font-medium text-white/55">
                    Solutions Systems 2526 C.A
                  </p>
                </div>
              </div>
            ) : (
              /* ===================== EXPANDED DRILL-DOWN CHANNELS VIEW ===================== */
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
                    <p className="text-sm font-extrabold text-white">Contacto</p>
                    <p className="text-[11px] text-white/65">Atención comercial directa</p>
                  </div>
                </div>

                <div className="mt-3 space-y-2.5">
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
                      <p className="text-xs font-extrabold text-white">Solicitar demostración</p>
                      <p className="truncate text-[11px] text-white/70">
                        Acceso autorizado a la demo
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/60" />
                  </Link>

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
                    <ValaBoltIcon tone="brand" className="h-4 w-4" />
                    Formalizar solicitud
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
