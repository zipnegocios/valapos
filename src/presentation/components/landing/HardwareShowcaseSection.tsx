"use client";

import {
  Cpu,
  MonitorSmartphone,
  Nfc,
  Wifi,
} from "lucide-react";
import { useState } from "react";
import type { AcquisitionNewlandModelId } from "@/domain/data/acquisition-flow";
import type { MediaSlotKey, ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";
import {
  SmartPosDeviceIcon,
  WhatsAppIcon,
} from "@/presentation/components/shared/ValaIcons";

interface NewlandHotspot {
  id: string;
  label: string;
  title: string;
  detail: string;
  icon: typeof MonitorSmartphone;
  desktopPos: string;
}

interface NewlandModel {
  id: "n950s" | "n750" | "n950k";
  name: string;
  tagline: string;
  slotKey: MediaSlotKey;
  verifiedSpecs: string[];
  hotspots: NewlandHotspot[];
}

const NEWLAND_MODELS: NewlandModel[] = [
  {
    id: "n950s",
    name: "Newland N950S",
    tagline: "Pantalla táctil a color todo-en-uno con 2 GB RAM, NFC y Dual SIM",
    slotKey: "hardware_n950s",
    verifiedSpecs: [
      "Sistema Operativo Android 12",
      "Pantalla a color y táctil",
      "Memoria de 2 GB de RAM",
      "Lector de tarjetas NFC",
      "Dual SIM (Digitel – Movistar – Movilnet), Wi-Fi, 3G/4G y sincronización automática",
    ],
    hotspots: [
      {
        id: "nfc",
        label: "NFC",
        title: "Lector de tarjetas NFC",
        detail: "Lectura rápida de tarjetas contactless integrada en la parte superior del terminal.",
        icon: Nfc,
        desktopPos: "top-[16%] left-[52%]",
      },
      {
        id: "screen",
        label: "Pantalla",
        title: "Pantalla a color y táctil",
        detail: "Interfaz ágil sobre Android 12 con 2 GB de RAM para cobrar, gestionar catálogo y consultar ventas.",
        icon: MonitorSmartphone,
        desktopPos: "top-[52%] left-[48%]",
      },
      {
        id: "connectivity",
        label: "Dual SIM",
        title: "Dual SIM, Wi-Fi y 3G/4G",
        detail: "Compatible con Digitel, Movistar y Movilnet, más Wi-Fi y sincronización automática para trabajar con continuidad.",
        icon: Wifi,
        desktopPos: "top-[36%] left-[72%]",
      },
      {
        id: "ecosystem",
        label: "Android 12",
        title: "Android 12 + 2 GB de RAM",
        detail: "Plataforma fluida y estable para ejecutar VALA POS en mostrador o atención en mesa con sincronización automática.",
        icon: Cpu,
        desktopPos: "top-[24%] left-[32%]",
      },
    ],
  },
  {
    id: "n750",
    name: "Newland N750",
    tagline: "Ligero, inalámbrico y enfocado en cobros contactless sobre Android 12",
    slotKey: "hardware_n750",
    verifiedSpecs: [
      "Sistema Operativo Android 12",
      "Lector de tarjetas contactless",
      "Comunicación inalámbrica, Wi-Fi y 3G/4G",
      "Conectividad Dual SIM (Digitel – Movistar – Movilnet)",
    ],
    hotspots: [
      {
        id: "contactless",
        label: "Contactless",
        title: "Lector contactless integrado",
        detail: "Aproxime tarjetas sin contacto para agilizar el cobro en mostrador o reparto.",
        icon: Nfc,
        desktopPos: "top-[18%] left-[52%]",
      },
      {
        id: "android",
        label: "Android 12",
        title: "Sistema Operativo Android 12",
        detail: "Plataforma moderna y estable compatible con VALA POS para operaciones comerciales diarias.",
        icon: Cpu,
        desktopPos: "top-[52%] left-[48%]",
      },
      {
        id: "wireless",
        label: "4G / Wi-Fi",
        title: "Dual SIM + Wi-Fi + 3G/4G",
        detail: "Opera con Digitel, Movistar o Movilnet y comunicación inalámbrica flexible.",
        icon: Wifi,
        desktopPos: "top-[38%] left-[72%]",
      },
      {
        id: "portable",
        label: "Portátil",
        title: "Ergonomía inalámbrica",
        detail: "Ideal para atender directamente en mesas, barras, mostradores pequeños o puntos móviles.",
        icon: MonitorSmartphone,
        desktopPos: "top-[74%] left-[40%]",
      },
    ],
  },
  {
    id: "n950k",
    name: "Newland N950K",
    tagline: "Pantalla táctil a color + teclado físico para equipos de alto ritmo",
    slotKey: "hardware_n950k",
    verifiedSpecs: [
      "Sistema Operativo Android 12",
      "Pantalla a color y táctil + teclado físico",
      "Lector de tarjetas NFC",
      "Dual SIM (Digitel – Movistar – Movilnet), Wi-Fi, 3G/4G y sincronización automática",
    ],
    hotspots: [
      {
        id: "nfc",
        label: "NFC",
        title: "Lector NFC superior",
        detail: "Lectura rápida de tarjetas sin contacto en la zona superior del equipo.",
        icon: Nfc,
        desktopPos: "top-[16%] left-[58%]",
      },
      {
        id: "screen",
        label: "Táctil",
        title: "Pantalla a color y táctil",
        detail: "Visualiza montos en USD/Bs, QR de Pago Móvil y el catálogo con claridad.",
        icon: MonitorSmartphone,
        desktopPos: "top-[40%] left-[48%]",
      },
      {
        id: "keypad",
        label: "Teclado",
        title: "Teclado físico táctil",
        detail: "Combina comodidad táctil en pantalla con teclado físico numérico para ingreso rápido de PIN y montos.",
        icon: Cpu,
        desktopPos: "top-[74%] left-[44%]",
      },
      {
        id: "connectivity",
        label: "Dual SIM",
        title: "Dual SIM, Wi-Fi y 3G/4G",
        detail: "Conectividad con Digitel, Movistar y Movilnet más sincronización automática.",
        icon: Wifi,
        desktopPos: "top-[50%] left-[74%]",
      },
    ],
  },
];

export function HardwareShowcaseSection({
  mediaBySlot,
  whatsappNumber,
}: {
  mediaBySlot: Record<MediaSlotKey, ResolvedMediaSlot>;
  whatsappNumber: string;
}) {
  const modal = useAcquisitionModal();
  const [selectedModelId, setSelectedModelId] = useState<NewlandModel["id"]>("n950s");
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);

  const model =
    NEWLAND_MODELS.find((m) => m.id === selectedModelId) ?? NEWLAND_MODELS[0];
  const activeHotspot = model.hotspots[activeHotspotIdx] ?? model.hotspots[0];
  const slot = mediaBySlot[model.slotKey];

  const handleSelectModel = (id: NewlandModel["id"]) => {
    setSelectedModelId(id);
    setActiveHotspotIdx(0);
  };

  const hardwareWaHref = buildWhatsappUrl(
    whatsappNumber,
    `Hola equipo VALA POS, me interesa conocer disponibilidad y detalles del terminal ${model.name} para mi negocio.`,
  );

  return (
    <section
      id="hardware"
      className="py-16 sm:py-22"
      aria-labelledby="hardware-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-violet)]">
              Flexibilidad total de equipo y banco asociado
            </p>
            <h2
              id="hardware-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
            >
              Trabaja con tu banco asociado en Smart POS Newland o en tu propio Android
            </h2>
            <p className="mt-2.5 text-base text-[var(--vala-muted)]">
              Selecciona el banco de tu preferencia dentro de los bancos asociados al sistema (como Mercantil o Provincial) y elige el terminal Newland ideal, o instala VALA POS directo en tu smartphone o tablet Android.
            </p>
          </div>

          {/* Model Selector Tabs */}
          <div
            role="tablist"
            aria-label="Modelos de terminales Smart POS Newland"
            className="flex flex-wrap gap-2"
          >
            {NEWLAND_MODELS.map((m) => {
              const active = m.id === model.id;
              return (
                <button
                  key={m.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls={`hardware-panel-${m.id}`}
                  onClick={() => handleSelectModel(m.id)}
                  className={`min-h-[44px] rounded-xl px-4 text-sm font-extrabold transition-all ${
                    active
                      ? "bg-[var(--vala-indigo)] text-white shadow-md"
                      : "border border-[var(--vala-indigo)]/15 bg-white text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/5"
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Showcase Card */}
        <div
          id={`hardware-panel-${model.id}`}
          role="tabpanel"
          className="vala-card mt-8 grid grid-cols-1 items-center gap-8 rounded-[2rem] p-5 sm:p-8 lg:grid-cols-12"
        >
          {/* Left Visual Stage with Desktop Interactive Hotspots */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-[1.75rem] border border-[var(--vala-indigo)]/10 bg-[#F6F7FB]">
              <MediaSlotRenderer
                slot={slot}
                className="aspect-square w-full object-contain"
              />

              {/* Desktop Interactive Hotspots (never obscure mobile visual) */}
              <div className="hidden md:block">
                {model.hotspots.map((spot, idx) => {
                  const isActive = idx === activeHotspotIdx;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveHotspotIdx(idx)}
                      aria-label={`Ver detalle: ${spot.title}`}
                      aria-pressed={isActive}
                      className={`absolute ${spot.desktopPos} -translate-x-1/2 -translate-y-1/2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold shadow-lg transition-transform ${
                        isActive
                          ? "scale-110 bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)] ring-4 ring-[var(--vala-cyan)]/35"
                          : "bg-white/95 text-[var(--vala-indigo)] ring-2 ring-[var(--vala-indigo)]/15 hover:scale-105"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive ? "bg-[var(--vala-cyan-bright)]" : "bg-[var(--vala-violet)]"
                        }`}
                      />
                      {spot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Synchronized Swipeable Hotspot Pills (below image, never blocking visual) */}
            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 md:hidden">
              {model.hotspots.map((spot, idx) => {
                const isActive = idx === activeHotspotIdx;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotIdx(idx)}
                    className={`min-h-[44px] shrink-0 rounded-xl px-3.5 text-xs font-extrabold ${
                      isActive
                        ? "bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)]"
                        : "border border-[var(--vala-indigo)]/12 bg-white text-[var(--vala-indigo)]"
                    }`}
                  >
                    {idx + 1}. {spot.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Synchronized Hotspot Detail + Verified Tech Specs */}
          <div className="lg:col-span-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
              Terminal compatible · Ecosistema disponible
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-[var(--vala-indigo)] sm:text-3xl">
              {model.name}
            </h3>
            <p className="mt-2 text-sm text-[var(--vala-muted)] sm:text-base">
              {model.tagline}
            </p>

            {/* Active Hotspot Card */}
            <div
              key={`${model.id}-${activeHotspot.id}`}
              className="animate-vala-pop mt-5 rounded-2xl border border-[var(--vala-violet)]/25 bg-[var(--vala-indigo)] p-4 text-white"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--vala-cyan)]/20 text-[var(--vala-cyan-bright)]">
                  <activeHotspot.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                    Punto destacado
                  </p>
                  <p className="text-base font-extrabold">{activeHotspot.title}</p>
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-white/85">
                {activeHotspot.detail}
              </p>
            </div>

            {/* Verified Specs Checklist */}
            <div className="mt-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-muted)]">
                Especificaciones verificadas
              </p>
              <ul className="mt-2.5 space-y-2">
                {model.verifiedSpecs.map((spec) => (
                  <li
                    key={spec}
                    className="flex items-start gap-2 rounded-xl bg-[var(--vala-canvas)] px-3.5 py-2 text-sm font-medium text-[var(--vala-ink)]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--vala-violet)]" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const modelKey: AcquisitionNewlandModelId =
                    model.id === "n950s"
                      ? "newland_n950s"
                      : model.id === "n750"
                        ? "newland_n750"
                        : "newland_n950k";
                  modal?.openAcquisitionModal({
                    initialWantsPos: true,
                    initialModel: modelKey,
                    source: "web_landing",
                  });
                }}
                className="vala-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 text-sm font-bold"
              >
                <SmartPosDeviceIcon className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                Solicitar {model.name}
              </button>
              <a
                href={hardwareWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[var(--vala-indigo)]/15 bg-white px-4 text-sm font-bold text-[var(--vala-indigo)] hover:border-[#15803D]/40"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#15803D]" />
                WhatsApp
              </a>
            </div>
            <p className="mt-2.5 text-xs text-[var(--vala-muted)]">
              También compatible con tu smartphone o tablet Android.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
