"use client";

import type { AnimationItem } from "lottie-web";
import { useEffect, useRef, useState } from "react";

export type ValaBoltTone = "brand" | "cyan" | "white" | "current";

export interface ValaBoltLottieProps {
  tone?: ValaBoltTone;
  loop?: boolean;
  className?: string;
}

type LottieRgba = [number, number, number, number];

interface TonePalette {
  base: LottieRgba;
  glow: LottieRgba;
  core: LottieRgba;
  spark: LottieRgba;
}

const PALETTES: Record<Exclude<ValaBoltTone, "current">, TonePalette> = {
  brand: {
    base: [0.149, 0.067, 0.514, 1], // #261183 official VALA indigo
    glow: [0.486, 0.227, 0.929, 1], // #7C3AED electric violet
    core: [0.42, 0.89, 0.949, 1], // #6BE3F2 cyan discharge
    spark: [0.298, 0.114, 0.584, 1], // #4C1D95 deep violet spark
  },
  cyan: {
    base: [0.42, 0.89, 0.949, 1], // #6BE3F2 VALA cyan bright
    glow: [0.769, 0.71, 0.992, 1], // #C4B5FD soft lavender glow
    core: [1, 1, 1, 1], // #FFFFFF white-hot core
    spark: [0.647, 0.953, 0.988, 1], // #A5F3FC electric cyan spark
  },
  white: {
    base: [1, 1, 1, 1],
    glow: [0.42, 0.89, 0.949, 1],
    core: [1, 1, 1, 1],
    spark: [0.647, 0.953, 0.988, 1],
  },
};

type LottiePlayer = typeof import("lottie-web/build/player/lottie_light").default;

let lottiePlayerPromise: Promise<LottiePlayer> | null = null;
let boltAnimationJsonPromise: Promise<Record<string, unknown>> | null = null;

function loadLottieLight(): Promise<LottiePlayer> {
  if (!lottiePlayerPromise) {
    lottiePlayerPromise = import("lottie-web/build/player/lottie_light").then(
      (mod) => mod.default ?? (mod as unknown as LottiePlayer),
    );
  }
  return lottiePlayerPromise;
}

function loadBoltAnimationJson(): Promise<Record<string, unknown>> {
  if (!boltAnimationJsonPromise) {
    boltAnimationJsonPromise = fetch("/animations/vala-bolt-energized.json").then(
      (res) => {
        if (!res.ok) throw new Error(`Lottie asset HTTP ${res.status}`);
        return res.json() as Promise<Record<string, unknown>>;
      },
    );
  }
  return boltAnimationJsonPromise;
}

function parseComputedColor(element: HTMLElement): LottieRgba | null {
  try {
    const color = window.getComputedStyle(element).color;
    const match = color.match(
      /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i,
    );
    if (!match) return null;
    return [
      Number(match[1]) / 255,
      Number(match[2]) / 255,
      Number(match[3]) / 255,
      1,
    ];
  } catch {
    return null;
  }
}

function resolvePalette(tone: ValaBoltTone, element: HTMLElement): TonePalette {
  if (tone !== "current") return PALETTES[tone];
  const computed = parseComputedColor(element);
  if (!computed) return PALETTES.cyan;
  const luma = 0.299 * computed[0] + 0.587 * computed[1] + 0.114 * computed[2];
  return luma < 0.45
    ? { ...PALETTES.brand, base: computed }
    : { ...PALETTES.cyan, base: computed };
}

function cloneWithPalette(
  baseJson: Record<string, unknown>,
  palette: TonePalette,
): Record<string, unknown> {
  const cloned = structuredClone(baseJson) as {
    layers?: Array<{ shapes?: Array<{ it?: Array<Record<string, unknown>> }> }>;
  };

  for (const layer of cloned.layers ?? []) {
    for (const shapeGroup of layer.shapes ?? []) {
      for (const item of shapeGroup.it ?? []) {
        const name = item.nm;
        const colorProp = item.c as { k?: LottieRgba } | undefined;
        if (!colorProp) continue;
        if (name === "vala-base-fill") colorProp.k = [...palette.base];
        else if (name === "vala-glow-stroke") colorProp.k = [...palette.glow];
        else if (name === "vala-core-stroke") colorProp.k = [...palette.core];
        else if (name === "vala-spark-stroke") colorProp.k = [...palette.spark];
      }
    }
  }

  return cloned as unknown as Record<string, unknown>;
}

const TOUCH_GROW_HOLD_MS = 520;

export function ValaBoltSvg({
  tone = "current",
  className = "h-4 w-4",
}: ValaBoltLottieProps) {
  const fillColor =
    tone === "brand"
      ? "var(--vala-indigo, #261183)"
      : tone === "cyan"
        ? "var(--vala-cyan-bright, #6BE3F2)"
        : tone === "white"
          ? "#FFFFFF"
          : "currentColor";

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M7 12H31L44.6 36.5L31.5 53.5L7 12Z" fill={fillColor} />
      <path
        d="M68 12H93L64.6 43.3H82.3L26.3 91.8L50.7 53.8H35.8L68 12Z"
        fill={fillColor}
      />
    </svg>
  );
}

/**
 * Isotipo vectorial oficial de VALA potenciado con Lottie (lottie_light SVG).
 * - Bucle infinito mientras es visible en el viewport (pausa automáticamente fuera de pantalla).
 * - Carga diferida fuera del hilo crítico inicial (requestIdleCallback) para proteger TBT/Lighthouse.
 * - Hover y touch/clic en el icono o en su botón/enlace padre activan estado "grow" suave sin interrumpir el bucle Lottie.
 * - Renderiza el SVG oficial estático en SSR y con prefers-reduced-motion (CLS = 0).
 */
export function ValaBoltLottie({
  tone = "current",
  loop = true,
  className = "h-4 w-4",
}: ValaBoltLottieProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const hostRef = useRef<HTMLSpanElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const isVisibleRef = useRef(false);
  const mountedLottieRef = useRef(false);
  const growTimeoutRef = useRef<number | null>(null);
  const [lottieReady, setLottieReady] = useState(false);
  const [isGrown, setIsGrown] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const host = hostRef.current;
    if (!wrapper || !host) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let cancelled = false;
    let loading = false;
    let idleTimer: number | null = null;
    let idleCallbackId: number | null = null;

    const clearIdleHandles = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
      if (
        idleCallbackId !== null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleCallbackId);
        idleCallbackId = null;
      }
    };

    const ensureMountedAndPlay = async () => {
      if (mountedLottieRef.current) {
        if (animRef.current && isVisibleRef.current) {
          animRef.current.play();
        }
        return;
      }
      if (loading || cancelled) return;
      loading = true;

      try {
        const [lottie, baseJson] = await Promise.all([
          loadLottieLight(),
          loadBoltAnimationJson(),
        ]);
        if (cancelled || !hostRef.current) return;

        const palette = resolvePalette(tone, wrapper);
        const tintedData = cloneWithPalette(baseJson, palette);

        const anim = lottie.loadAnimation({
          container: hostRef.current,
          renderer: "svg",
          loop,
          autoplay: false,
          animationData: tintedData,
          rendererSettings: {
            preserveAspectRatio: "xMidYMid meet",
            progressiveLoad: false,
          },
        });

        animRef.current = anim;
        mountedLottieRef.current = true;
        setLottieReady(true);

        if (isVisibleRef.current) {
          anim.play();
        }
      } catch {
        // Keep crisp static SVG fallback silently if asset fails
      } finally {
        loading = false;
      }
    };

    const scheduleIdleMount = () => {
      if (mountedLottieRef.current || loading || idleTimer !== null || idleCallbackId !== null) {
        return;
      }
      // Defer Lottie hydration slightly off the critical initial paint window so Mobile Lighthouse TBT stays ~0ms
      idleTimer = window.setTimeout(() => {
        idleTimer = null;
        if (typeof window.requestIdleCallback === "function") {
          idleCallbackId = window.requestIdleCallback(
            () => {
              idleCallbackId = null;
              if (!cancelled && isVisibleRef.current) {
                void ensureMountedAndPlay();
              }
            },
            { timeout: 1400 },
          );
        } else if (!cancelled && isVisibleRef.current) {
          void ensureMountedAndPlay();
        }
      }, 850);
    };

    // 1. Viewport Observer: mounts lazily off critical path & pauses/resumes infinite loop when leaving/re-entering viewport
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          isVisibleRef.current = true;
          if (mountedLottieRef.current && animRef.current) {
            if (loop) {
              animRef.current.play();
            } else {
              animRef.current.goToAndPlay(0, true);
            }
          } else {
            scheduleIdleMount();
          }
        } else {
          isVisibleRef.current = false;
          if (animRef.current) {
            animRef.current.pause();
          }
        }
      },
      { threshold: 0.15, rootMargin: "24px" },
    );
    observer.observe(wrapper);

    // 2. Grow reaction on hover & touch/click bound to closest interactive parent (<button> / <a>) or wrapper
    //    Keeps the infinite Lottie animation running seamlessly inside the grown state!
    const interactiveTarget =
      wrapper.closest<HTMLElement>(
        "button, a, [role='button'], [data-vala-bolt-trigger]",
      ) ?? wrapper;

    const clearGrowTimeout = () => {
      if (growTimeoutRef.current !== null) {
        window.clearTimeout(growTimeoutRef.current);
        growTimeoutRef.current = null;
      }
    };

    const handlePointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clearGrowTimeout();
      setIsGrown(true);
      if (!mountedLottieRef.current) {
        clearIdleHandles();
        void ensureMountedAndPlay();
      } else if (animRef.current) {
        animRef.current.play();
      }
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clearGrowTimeout();
      setIsGrown(false);
    };

    const handlePointerDown = (event: PointerEvent) => {
      clearGrowTimeout();
      setIsGrown(true);
      if (!mountedLottieRef.current) {
        clearIdleHandles();
        void ensureMountedAndPlay();
      } else if (animRef.current) {
        animRef.current.play();
      }
      // On touch or click, hold the energized grow smoothly then ease back
      if (event.pointerType !== "mouse") {
        growTimeoutRef.current = window.setTimeout(() => {
          setIsGrown(false);
          growTimeoutRef.current = null;
        }, TOUCH_GROW_HOLD_MS);
      }
    };

    interactiveTarget.addEventListener("pointerenter", handlePointerEnter);
    interactiveTarget.addEventListener("pointerleave", handlePointerLeave);
    interactiveTarget.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });

    // 3. Respect live reduced-motion OS toggles
    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        clearIdleHandles();
        clearGrowTimeout();
        setIsGrown(false);
        if (animRef.current) {
          animRef.current.destroy();
          animRef.current = null;
        }
        mountedLottieRef.current = false;
        setLottieReady(false);
      }
    };
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      cancelled = true;
      clearIdleHandles();
      clearGrowTimeout();
      observer.disconnect();
      interactiveTarget.removeEventListener("pointerenter", handlePointerEnter);
      interactiveTarget.removeEventListener("pointerleave", handlePointerLeave);
      interactiveTarget.removeEventListener("pointerdown", handlePointerDown);
      motionQuery.removeEventListener("change", handleMotionChange);
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
      mountedLottieRef.current = false;
    };
  }, [tone, loop]);

  return (
    <span
      ref={wrapperRef}
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transform-none motion-reduce:transition-none ${
        isGrown ? "scale-[1.24]" : "scale-100"
      } ${className}`}
    >
      {/* Static official SVG always reserves exact dimensions (zero CLS) and acts as instant SSR/reduced-motion layer */}
      <span
        className={`inline-flex h-full w-full items-center justify-center ${
          lottieReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <ValaBoltSvg tone={tone} className="h-full w-full" />
      </span>

      {/* Lottie SVG host overlaid cleanly with identical dimensions */}
      <span
        ref={hostRef}
        className={`pointer-events-none absolute inset-0 inline-flex h-full w-full items-center justify-center [&>svg]:h-full [&>svg]:w-full ${
          lottieReady ? "opacity-100" : "opacity-0"
        }`}
      />
    </span>
  );
}
