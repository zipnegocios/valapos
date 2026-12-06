"use client";

import Link from "next/link";
import {
  ArrowLeftRight,
  ChevronRight,
  Compass,
  HelpCircle,
  Home,
  LayoutGrid,
  Radio,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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

type DockTabId = "inicio" | "explorar" | "empezar" | "pos" | "contacto";

interface DockTabConfig {
  id: DockTabId;
  label: string;
  tone: string;
  orbText: string;
  glowRgba: string;
}

const DOCK_TABS: DockTabConfig[] = [
  {
    id: "inicio",
    label: "Inicio",
    tone: "#8B5CF6",
    orbText: "#ffffff",
    glowRgba: "rgba(139, 92, 246, 0.55)",
  },
  {
    id: "explorar",
    label: "Explorar",
    tone: "#A855F7",
    orbText: "#ffffff",
    glowRgba: "rgba(168, 85, 247, 0.58)",
  },
  {
    id: "empezar",
    label: "Empezar",
    tone: "#22D3EE",
    orbText: "#090418",
    glowRgba: "rgba(34, 211, 238, 0.6)",
  },
  {
    id: "pos",
    label: "POS",
    tone: "#7C3AED",
    orbText: "#ffffff",
    glowRgba: "rgba(124, 58, 237, 0.58)",
  },
  {
    id: "contacto",
    label: "Contacto",
    tone: "#25D366",
    orbText: "#052010",
    glowRgba: "rgba(37, 211, 102, 0.52)",
  },
];

const DOCK_HEIGHT = 66;
const DOCK_RADIUS = 24;

function buildLiquidSocketPath(w: number, h: number, cx: number, lean: number): string {
  const safeW = Math.max(240, w);
  const r = DOCK_RADIUS;
  const half = 42;
  const depth = 25;
  const clampedCx = Math.max(r + half + 2, Math.min(safeW - r - half - 2, cx));
  const left = clampedCx - half + lean * 5;
  const right = clampedCx + half + lean * 5;
  const ls = Math.max(r + 2, left);
  const rs = Math.min(safeW - r - 2, right);

  return [
    `M ${r},0`,
    `L ${ls.toFixed(1)},0`,
    `C ${(ls + 15).toFixed(1)},0 ${(clampedCx - 25).toFixed(1)},${depth} ${clampedCx.toFixed(1)},${depth}`,
    `C ${(clampedCx + 25).toFixed(1)},${depth} ${(rs - 15).toFixed(1)},0 ${rs.toFixed(1)},0`,
    `L ${(safeW - r).toFixed(1)},0`,
    `A ${r},${r} 0 0 1 ${safeW},${r}`,
    `L ${safeW},${h - r}`,
    `A ${r},${r} 0 0 1 ${(safeW - r).toFixed(1)},${h}`,
    `L ${r},${h}`,
    `A ${r},${r} 0 0 1 0,${h - r}`,
    `L 0,${r}`,
    `A ${r},${r} 0 0 1 ${r},0`,
    "Z",
  ].join(" ");
}

function TabIcon({ id, className }: { id: DockTabId; className?: string }) {
  switch (id) {
    case "inicio":
      return <Home className={className} />;
    case "explorar":
      return <Compass className={className} />;
    case "empezar":
      return <ValaBoltIcon className={className} />;
    case "pos":
      return <SmartPosDeviceIcon className={className} />;
    case "contacto":
      return <Radio className={className} />;
  }
}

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
  const dockRef = useRef<HTMLDivElement>(null);

  const [dockWidth, setDockWidth] = useState(356);
  const [activeIndex, setActiveIndex] = useState(0);
  const [openCardTab, setOpenCardTab] = useState<Exclude<DockTabId, "inicio"> | null>(null);
  const [exploreSubTab, setExploreSubTab] = useState<"sections" | "sectors">("sections");
  const [selectedPosIdx, setSelectedPosIdx] = useState(0);

  // Spring physics state for the floating orb & liquid SVG socket
  const orbXRef = useRef<number>(356 * 0.1);
  const velocityRef = useRef<number>(0);
  const pointerDownRef = useRef<boolean>(false);
  const pointerStartXRef = useRef<number>(0);
  const draggingRef = useRef<boolean>(false);
  const dragMovedRef = useRef<boolean>(false);
  const [orbRender, setOrbRender] = useState({ x: 356 * 0.1, lean: 0 });

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);
  const activeTab = DOCK_TABS[activeIndex] ?? DOCK_TABS[0];
  const selectedModel = VALA_NAV_HARDWARE_MODELS[selectedPosIdx] ?? VALA_NAV_HARDWARE_MODELS[0];

  const getSlotCenterX = useCallback(
    (idx: number, width = dockWidth) => ((idx + 0.5) / DOCK_TABS.length) * width,
    [dockWidth],
  );

  // Observe dock width cleanly across mobile viewport widths
  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextW = Math.round(el.getBoundingClientRect().width);
      if (nextW > 200) {
        setDockWidth(nextW);
        if (!draggingRef.current) {
          const cx = ((activeIndex + 0.5) / DOCK_TABS.length) * nextW;
          orbXRef.current = cx;
          setOrbRender({ x: cx, lean: 0 });
        }
      }
    };

    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeIndex]);

  // Sync active tab with scroll-spy when no upward card is open
  useEffect(() => {
    if (openCardTab !== null || draggingRef.current) return;
    if (activeSection === "hero") setActiveIndex(0);
    else if (activeSection === "hardware") setActiveIndex(3);
  }, [activeSection, openCardTab]);

  // Spring physics loop for orb glide & SVG curved notch morphing
  useEffect(() => {
    if (draggingRef.current) return;
    const targetX = getSlotCenterX(activeIndex);
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      orbXRef.current = targetX;
      velocityRef.current = 0;
      setOrbRender({ x: targetX, lean: 0 });
      return;
    }

    let rafId = 0;
    const tick = () => {
      const dx = targetX - orbXRef.current;
      velocityRef.current = (velocityRef.current + dx * 0.2) * 0.68;
      orbXRef.current += velocityRef.current;
      const lean = Math.max(-1, Math.min(1, velocityRef.current / 22));
      setOrbRender({ x: orbXRef.current, lean });

      if (Math.abs(dx) > 0.35 || Math.abs(velocityRef.current) > 0.2) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        orbXRef.current = targetX;
        velocityRef.current = 0;
        setOrbRender({ x: targetX, lean: 0 });
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeIndex, getSlotCenterX]);

  // Close upward card on Escape
  useEffect(() => {
    if (!openCardTab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenCardTab(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openCardTab]);

  const navigateToAnchor = (href: string) => {
    setOpenCardTab(null);
    setTimeout(() => {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleSelectTab = (idx: number, fromDrag = false) => {
    const tab = DOCK_TABS[idx];
    if (!tab) return;
    setActiveIndex(idx);

    if (tab.id === "inicio") {
      setOpenCardTab(null);
      if (!fromDrag) {
        navigateToAnchor("#hero");
      }
      return;
    }

    const tabId = tab.id;
    if (fromDrag) {
      setOpenCardTab(tabId);
      return;
    }

    // Tapping an already open upward card collapses it cleanly
    setOpenCardTab((cur) => (cur === tabId ? null : tabId));
  };

  // Dragging the orb horizontally across the dock (only captures pointer after >8px drag so taps never get swallowed)
  const handleDockPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dockRef.current) return;
    pointerDownRef.current = true;
    pointerStartXRef.current = e.clientX;
    draggingRef.current = false;
    dragMovedRef.current = false;
  };

  const handleDockPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current || !dockRef.current) return;
    if (!draggingRef.current) {
      if (Math.abs(e.clientX - pointerStartXRef.current) < 8) return;
      draggingRef.current = true;
      dragMovedRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if pointer cannot be captured
      }
    }

    const rect = dockRef.current.getBoundingClientRect();
    const relX = Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left));
    const delta = relX - orbXRef.current;
    const lean = Math.max(-1, Math.min(1, delta / 18));
    orbXRef.current = relX;
    setOrbRender({ x: relX, lean });

    const hoveredIdx = Math.max(
      0,
      Math.min(DOCK_TABS.length - 1, Math.floor((relX / rect.width) * DOCK_TABS.length)),
    );
    if (hoveredIdx !== activeIndex) {
      setActiveIndex(hoveredIdx);
      const nextTab = DOCK_TABS[hoveredIdx];
      if (nextTab && nextTab.id !== "inicio") {
        setOpenCardTab(nextTab.id);
      } else {
        setOpenCardTab(null);
      }
    }
  };

  const handleDockPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    const wasDragging = draggingRef.current;
    draggingRef.current = false;
    if (wasDragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      handleSelectTab(activeIndex, true);
      // Reset drag flag on next frame so subsequent taps work immediately
      window.requestAnimationFrame(() => {
        dragMovedRef.current = false;
      });
    }
  };

  const dockPath = buildLiquidSocketPath(dockWidth, DOCK_HEIGHT, orbRender.x, orbRender.lean);

  return (
    <>
      {/* 1. Minimal Dark Frosted Top Brand Strip (Mobile only) */}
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
            <ValaLogo variant="light" />
          </a>

          <div className="flex items-center gap-2.5">
            <span className="tabular-nums-strict text-[11px] font-bold text-[#C4B5FD]">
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

      {/* Subtle tap-outside dismissal layer behind the upward glass popover */}
      {openCardTab && (
        <div
          aria-hidden="true"
          onClick={() => setOpenCardTab(null)}
          className="fixed inset-0 z-30 bg-[#050210]/45 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* 2. Floating Liquid Glass Dock + Upward-Sliding Frosted Glass Popover Card (Mobile only) */}
      <div className="vala-mobile-tabbar-safe fixed inset-x-3 z-40 mx-auto max-w-[420px] md:hidden">
        {/* UPWARD FROSTED GLASS CARD ANCHORED DIRECTLY ABOVE THE DOCK */}
        {openCardTab && (
          <div
            role="dialog"
            aria-modal="false"
            aria-label={
              openCardTab === "explorar"
                ? "Explorar secciones y comercios VALA POS"
                : openCardTab === "empezar"
                  ? "Empezar solicitud guiada VALA POS"
                  : openCardTab === "pos"
                    ? "Terminales Smart POS Newland"
                    : "Canales de contacto, BCV y Demo"
            }
            className="vala-dock-popover animate-vala-sheet-up relative mb-6 overflow-hidden rounded-[26px] p-4 text-white"
          >
            {/* Dynamic Top Color Bloom Matching Active Orb */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full blur-2xl transition-colors duration-300"
              style={{ background: activeTab.glowRgba }}
            />

            {/* Compact Popover Header */}
            <div className="relative flex items-center justify-between border-b border-white/12 pb-2.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: activeTab.tone,
                    boxShadow: `0 0 10px ${activeTab.tone}`,
                  }}
                />
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/85">
                  {openCardTab === "explorar"
                    ? "VALA POS · Explorar"
                    : openCardTab === "empezar"
                      ? "VALA POS · Solicitud rápida"
                      : openCardTab === "pos"
                        ? "Smart POS Newland · 3 Modelos"
                        : "Canales · Tasa BCV"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenCardTab(null)}
                aria-label="Cerrar tarjeta de navegación"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white/85 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* UPWARD CARD 1: EXPLORAR (inline Secciones | Tu comercio pill switcher) */}
            {openCardTab === "explorar" && (
              <div className="relative mt-3 space-y-3">
                <div
                  role="tablist"
                  aria-label="Subcategorías de exploración"
                  className="grid grid-cols-2 gap-1.5 rounded-xl bg-white/6 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={exploreSubTab === "sections"}
                    onClick={() => setExploreSubTab("sections")}
                    className={`min-h-[40px] rounded-lg text-xs font-extrabold transition-all ${
                      exploreSubTab === "sections"
                        ? "bg-[#A855F7] text-white shadow-sm"
                        : "text-white/75"
                    }`}
                  >
                    Secciones
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={exploreSubTab === "sectors"}
                    onClick={() => setExploreSubTab("sectors")}
                    className={`min-h-[40px] rounded-lg text-xs font-extrabold transition-all ${
                      exploreSubTab === "sectors"
                        ? "bg-[#A855F7] text-white shadow-sm"
                        : "text-white/75"
                    }`}
                  >
                    Tu comercio
                  </button>
                </div>

                {exploreSubTab === "sections" ? (
                  <div className="space-y-1.5">
                    {[
                      { href: "#como-funciona", label: "Dolores que resuelve", icon: ArrowLeftRight },
                      { href: "#pilares", label: "Pago Móvil, gastos y fiados", icon: LayoutGrid },
                      { href: "#vali-ia", label: "VALI IA y alertas en vivo", icon: ValiNodeIcon },
                      { href: "#preguntas", label: "Preguntas frecuentes", icon: HelpCircle },
                    ].map((row) => {
                      const Icon = row.icon;
                      return (
                        <button
                          key={row.href}
                          type="button"
                          onClick={() => navigateToAnchor(row.href)}
                          className="flex min-h-[46px] w-full items-center justify-between rounded-xl border border-white/10 bg-white/6 px-3 text-left text-xs font-bold text-white/95 transition-colors hover:bg-white/12"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Icon className="h-4 w-4 text-[#C4B5FD]" />
                            <span>{row.label}</span>
                          </span>
                          <ChevronRight className="h-4 w-4 text-white/55" />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="max-h-[220px] space-y-1.5 overflow-y-auto pr-0.5">
                    {VALA_NAV_BUSINESS_SECTORS.map((sector) => (
                      <button
                        key={sector.id}
                        type="button"
                        onClick={() => navigateToAnchor(sector.href)}
                        className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/10 bg-white/6 px-3 py-2 text-left transition-colors hover:bg-white/12"
                      >
                        <span className="min-w-0 pr-2">
                          <span className="block truncate text-xs font-extrabold text-white">
                            {sector.label}
                          </span>
                          <span className="block truncate text-[11px] text-white/70">
                            {sector.detail}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#C4B5FD]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* UPWARD CARD 2: EMPEZAR */}
            {openCardTab === "empezar" && (
              <div className="relative mt-3 space-y-2.5">
                <p className="text-xs leading-relaxed text-white/80">
                  Responde 3 preguntas rápidas para elegir entre Smart POS con tu banco asociado o instalación en tu teléfono/tablet Android.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpenCardTab(null);
                    modal?.openAcquisitionModal({ source: "web_landing" });
                  }}
                  className="vala-btn-cyan flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-extrabold"
                >
                  <ValaBoltIcon className="h-4 w-4" />
                  Empezar solicitud guiada
                </button>
                <Link
                  href="/simulador"
                  onClick={() => setOpenCardTab(null)}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-4 text-xs font-bold text-white"
                >
                  <DemoLockIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                  Solicitar demo privada Smart POS
                </Link>
              </div>
            )}

            {/* UPWARD CARD 3: SMART POS NEWLAND (inline model tabs like Prompts card) */}
            {openCardTab === "pos" && (
              <div className="relative mt-3 space-y-3">
                <div
                  role="tablist"
                  aria-label="Modelos Newland disponibles"
                  className="grid grid-cols-3 gap-1.5 rounded-xl bg-white/6 p-1"
                >
                  {VALA_NAV_HARDWARE_MODELS.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      role="tab"
                      aria-selected={selectedPosIdx === idx}
                      onClick={() => setSelectedPosIdx(idx)}
                      className={`min-h-[40px] rounded-lg text-xs font-extrabold transition-all ${
                        selectedPosIdx === idx
                          ? "bg-[#7C3AED] text-white shadow-sm"
                          : "text-white/75"
                      }`}
                    >
                      {m.name.replace("Newland ", "")}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/6 p-3">
                  <p className="text-sm font-extrabold text-white">{selectedModel.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/78">
                    {selectedModel.shortSpec}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenCardTab(null);
                      modal?.openAcquisitionModal({
                        initialWantsPos: true,
                        initialModel: selectedModel.id,
                        source: "web_landing",
                      });
                    }}
                    className="vala-btn-primary inline-flex min-h-[46px] items-center justify-center rounded-xl px-3 text-xs font-extrabold"
                  >
                    Solicitar {selectedModel.name.replace("Newland ", "")}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToAnchor("#hardware")}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-white/16 bg-white/8 px-3 text-xs font-bold text-white"
                  >
                    Ver vitrina
                  </button>
                </div>
              </div>
            )}

            {/* UPWARD CARD 4: CONTACTO, BCV & DEMO */}
            {openCardTab === "contacto" && (
              <div className="relative mt-3 space-y-2.5">
                <div className="flex items-center justify-between rounded-2xl border border-white/12 bg-white/6 px-3.5 py-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                    Tasa oficial BCV
                  </span>
                  <span className="tabular-nums-strict text-sm font-extrabold text-[var(--vala-cyan-bright)]">
                    1 USD = {formatBs(bcvRate)}
                  </span>
                </div>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0F7A43] px-4 text-sm font-extrabold text-white shadow-lg"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Escribir ahora por WhatsApp
                </a>

                <Link
                  href="/simulador"
                  onClick={() => setOpenCardTab(null)}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/16 bg-white/8 px-4 text-xs font-bold text-white"
                >
                  <DemoLockIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                  Solicitar demo privada Smart POS
                </Link>
              </div>
            )}
          </div>
        )}

        {/* LIQUID GLASS DOCK WITH FLOATING LUMINOUS ORB + DYNAMIC SVG SOCKET */}
        <nav
          aria-label="Barra inferior móvil VALA POS"
          className="relative select-none"
        >
          {/* Ambient dynamic glow ring behind the dock */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-2 -bottom-2 -top-4 rounded-full opacity-55 blur-2xl transition-colors duration-300"
            style={{
              background: `radial-gradient(circle at ${orbRender.x}px 40%, ${activeTab.glowRgba} 0%, rgba(124, 58, 237, 0.22) 55%, transparent 80%)`,
            }}
          />

          <div
            ref={dockRef}
            onPointerDown={handleDockPointerDown}
            onPointerMove={handleDockPointerMove}
            onPointerUp={handleDockPointerUp}
            onPointerCancel={handleDockPointerUp}
            style={{ height: `${DOCK_HEIGHT}px`, touchAction: "none" }}
            className="relative w-full"
          >
            {/* Clipped Frosted Glass Dock Body (real backdrop-filter bends around the orb!) */}
            <div
              aria-hidden="true"
              className="vala-dock-grain pointer-events-none absolute inset-0 backdrop-blur-2xl backdrop-saturate-150"
              style={{
                clipPath: `path('${dockPath}')`,
                background:
                  "linear-gradient(180deg, rgba(28, 15, 70, 0.86) 0%, rgba(13, 7, 36, 0.94) 100%)",
              }}
            />

            {/* Specular Liquid Glass Border SVG tracing the dynamic curved socket */}
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${dockWidth} ${DOCK_HEIGHT}`}
              width={dockWidth}
              height={DOCK_HEIGHT}
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="vala-dock-rim" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
                  <stop offset="55%" stopColor="rgba(196,181,253,0.18)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
                </linearGradient>
              </defs>
              <path
                d={dockPath}
                fill="none"
                stroke="url(#vala-dock-rim)"
                strokeWidth="1.25"
              />
            </svg>

            {/* Floating Luminous Orb sitting inside the curved socket */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[-20px] z-20 flex h-[48px] w-[48px] items-center justify-center rounded-full border border-white/40 transition-colors duration-200"
              style={{
                left: 0,
                transform: `translate3d(${(orbRender.x - 24).toFixed(1)}px, 0, 0) rotate(${(
                  orbRender.lean * 9
                ).toFixed(1)}deg)`,
                background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45) 0%, ${activeTab.tone} 65%)`,
                color: activeTab.orbText,
                boxShadow: `0 12px 28px -4px ${activeTab.glowRgba}, 0 0 18px ${activeTab.glowRgba}, inset 0 1px 2px rgba(255,255,255,0.65)`,
              }}
            >
              <TabIcon id={activeTab.id} className="h-5 w-5 stroke-[2.2]" />
            </div>

            {/* 5 Interactive Tab Slots */}
            <div
              role="tablist"
              aria-label="Secciones móviles de VALA POS"
              className="relative z-10 grid h-full grid-cols-5 items-center"
            >
              {DOCK_TABS.map((tab, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      if (dragMovedRef.current) return;
                      handleSelectTab(idx, false);
                    }}
                    className="flex h-full min-h-[48px] flex-col items-center justify-end pb-2.5 text-[11px] font-bold transition-colors focus-visible:outline-offset-[-3px]"
                  >
                    <span
                      className={`mb-1 transition-all duration-200 ${
                        isActive ? "scale-50 opacity-0" : "scale-100 text-white/80 opacity-100"
                      }`}
                    >
                      <TabIcon id={tab.id} className="h-[18px] w-[18px] stroke-[1.8]" />
                    </span>
                    <span
                      className={`leading-none transition-colors duration-200 ${
                        isActive ? "font-extrabold text-white" : "text-white/75"
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
