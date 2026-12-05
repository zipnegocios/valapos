"use client";

import {
  Briefcase,
  CheckCircle2,
  Flame,
  ShoppingBag,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import type { MediaSlotKey, ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { formatBs, formatUsd } from "@/domain/services/currency";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";

interface SectorConfig {
  id: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  slotKey: MediaSlotKey;
  icon: typeof UtensilsCrossed;
  accentGradient: string;
  bullets: string[];
  previewHeader: string;
  previewBadge: string;
  previewRows: Array<{ label: string; meta: string; amountUsd: number }>;
}

const SECTORS: SectorConfig[] = [
  {
    id: "restaurantes",
    tabLabel: "Restaurantes",
    title: "Restaurantes, Cafés y Bares",
    subtitle:
      "Atiende salón y barra sin perder pedidos: mesas abiertas, edición ágil de órdenes, pantalla de cocina (KDS) y cálculo claro de propinas.",
    slotKey: "sector_restaurantes",
    icon: UtensilsCrossed,
    accentGradient: "from-[var(--vala-violet)] to-[var(--vala-indigo)]",
    bullets: [
      "Mapa de mesas activas con órdenes abiertas editables en vivo",
      "Envío de ítems con preparación directo a pantalla de cocina (KDS)",
      "Cálculo ordenado de propinas y división de pagos USD/Bs al cerrar",
    ],
    previewHeader: "Mesa 04 · Terraza",
    previewBadge: "En cocina (KDS)",
    previewRows: [
      { label: "2x Burger Artesanal", meta: "Sin cebolla · Cocina", amountUsd: 18.0 },
      { label: "2x Papelón con limón", meta: "Barra · Listo", amountUsd: 5.0 },
      { label: "Propina sugerida (10%)", meta: "Servicio", amountUsd: 2.3 },
    ],
  },
  {
    id: "comida_rapida",
    tabLabel: "Comida Rápida",
    title: "Comida Rápida y Ambulante",
    subtitle:
      "Atiende filas en segundos con modo Venta Rápida, combos de un toque y portabilidad con Wi-Fi/4G e impresora integrada según modelo en ecosistema Newland.",
    slotKey: "sector_comida_rapida",
    icon: Flame,
    accentGradient: "from-orange-500 to-[var(--vala-violet)]",
    bullets: [
      "Modo Venta Rápida y combos listos en un toque para horas pico",
      "Cobro multimoneda ágil en mostrador, food truck o feria",
      "Portabilidad con conectividad Wi-Fi/4G en Android y Smart POS Newland",
    ],
    previewHeader: "Venta Rápida #219",
    previewBadge: "Mostrador",
    previewRows: [
      { label: "Combo Perro + Papas + Refresco", meta: "Combo 1 toque", amountUsd: 6.5 },
      { label: "Tequeños x6", meta: "Extra caliente", amountUsd: 4.5 },
    ],
  },
  {
    id: "retail",
    tabLabel: "Retail y Tiendas",
    title: "Retail, Ferreterías, Víveres y Licorerías",
    subtitle:
      "Catálogos amplios por unidad o por peso/kilo, almacenes y estanterías, descuento automático de inventario y control por usuario responsable.",
    slotKey: "sector_retail",
    icon: ShoppingBag,
    accentGradient: "from-[var(--vala-cyan)] to-[var(--vala-indigo)]",
    bullets: [
      "Venta por unidad o peso/kilo con cálculo exacto USD/Bs",
      "Inventario de entradas y salidas con almacenes, estanterías y stock mínimo",
      "Control multiusuario en varios dispositivos de tu misma empresa",
    ],
    previewHeader: "Mostrador · Catálogo",
    previewBadge: "Almacén Central",
    previewRows: [
      { label: "Queso blanco duro (0.75 kg)", meta: "Por peso · $6.40/kg", amountUsd: 4.8 },
      { label: "Harina de maíz 1kg x2", meta: "Estante B1 · Stock -2", amountUsd: 3.2 },
    ],
  },
  {
    id: "talleres",
    tabLabel: "Talleres y Especializados",
    title: "Comercios Especializados y Talleres",
    subtitle:
      "Para mascotas, caucheras, viveros y talleres: combina productos físicos con servicios intangibles, arma combos de servicio y respalda cada gasto.",
    slotKey: "sector_talleres",
    icon: Wrench,
    accentGradient: "from-[var(--vala-indigo)] to-[var(--vala-cyan)]",
    bullets: [
      "Catálogo mixto de repuestos/insumos físicos y mano de obra o servicios",
      "Combos de servicio listos para cotizar y cobrar en un flujo limpio",
      "Registro inmediato de gastos operativos con foto del recibo",
    ],
    previewHeader: "Orden de Servicio #084",
    previewBadge: "Producto + Servicio",
    previewRows: [
      { label: "Alineación y balanceo", meta: "Servicio intangible", amountUsd: 20.0 },
      { label: "Válvula reforzada x2", meta: "Stock almacén -2", amountUsd: 6.0 },
    ],
  },
  {
    id: "emprendedores",
    tabLabel: "Emprendedores",
    title: "Servicios y Emprendedores",
    subtitle:
      "Empieza desde tu propio smartphone Android: emite recibos digitales, cobra ordenado en USD/Bs y ten claridad real entre lo que entra y lo que sale.",
    slotKey: "sector_emprendedores",
    icon: Briefcase,
    accentGradient: "from-[var(--vala-violet)] to-[var(--vala-cyan)]",
    bullets: [
      "Arranque ágil desde tu teléfono o tablet Android sin complicaciones",
      "Recibos digitales limpios para enviar por WhatsApp o correo",
      "Visibilidad real diaria entre ingresos multimoneda y gastos del negocio",
    ],
    previewHeader: "Recibo Digital #038",
    previewBadge: "Android Móvil",
    previewRows: [
      { label: "Sesión de asesoría / servicio", meta: "Servicio", amountUsd: 35.0 },
      { label: "Material incluido", meta: "Catálogo", amountUsd: 5.0 },
    ],
  },
];

export function BusinessSelectorSection({
  mediaBySlot,
  bcvRate,
}: {
  mediaBySlot: Record<MediaSlotKey, ResolvedMediaSlot>;
  bcvRate: number;
}) {
  const [activeId, setActiveId] = useState<string>(SECTORS[0].id);
  const current = SECTORS.find((s) => s.id === activeId) ?? SECTORS[0];
  const Icon = current.icon;
  const customSlot = mediaBySlot[current.slotKey];

  const previewTotalUsd = current.previewRows.reduce((acc, r) => acc + r.amountUsd, 0);

  return (
    <section
      id="negocios"
      className="py-16 sm:py-22"
      aria-labelledby="business-selector-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-[var(--vala-indigo)]/6 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
            Se adapta a tu forma de vender
          </span>
          <h2
            id="business-selector-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Un mismo VALA POS, ajustado al ritmo de tu comercio
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)]">
            Toca tu giro de negocio para ver cómo VALA POS organiza tus ventas, inventario y cierre sin complicarte.
          </p>
        </div>

        {/* Thumb-swipeable 5 Sector Tabs */}
        <div
          role="tablist"
          aria-label="Tipos de negocio compatibles con VALA POS"
          className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
        >
          {SECTORS.map((sector) => {
            const TabIcon = sector.icon;
            const active = sector.id === current.id;
            return (
              <button
                key={sector.id}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`sector-panel-${sector.id}`}
                onClick={() => setActiveId(sector.id)}
                className={`inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-2xl px-4 text-sm font-bold transition-all ${
                  active
                    ? "bg-[var(--vala-indigo)] text-white shadow-lg shadow-[var(--vala-indigo)]/25"
                    : "border border-[var(--vala-indigo)]/12 bg-white text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/5"
                }`}
              >
                <TabIcon
                  className={`h-4 w-4 ${active ? "text-[var(--vala-cyan-bright)]" : "text-[var(--vala-violet)]"}`}
                />
                {sector.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Chameleon Stage */}
        <div
          id={`sector-panel-${current.id}`}
          role="tabpanel"
          key={current.id}
          className="vala-card animate-vala-pop mt-6 grid grid-cols-1 items-center gap-8 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-12"
        >
          {/* Left Benefit Story */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${current.accentGradient} text-white shadow-lg`}
              >
                <Icon className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                  Perfil comercial
                </p>
                <h3 className="text-2xl font-extrabold text-[var(--vala-indigo)] sm:text-3xl">
                  {current.title}
                </h3>
              </div>
            </div>

            <p className="mt-4 text-base leading-relaxed text-[var(--vala-muted)]">
              {current.subtitle}
            </p>

            <ul className="mt-6 space-y-3">
              {current.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-sm font-medium text-[var(--vala-ink)]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vala-cyan)]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Contextual App Preview OR Custom R2 Media Slot */}
          <div className="lg:col-span-6">
            {customSlot.url ? (
              <div className="overflow-hidden rounded-[1.5rem] border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] shadow-lg">
                <MediaSlotRenderer
                  slot={customSlot}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[var(--vala-indigo)] via-[#271561] to-[#17284B] p-5 text-white shadow-2xl sm:p-6">
                <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
                  <div>
                    <p className="text-xs font-semibold text-white/65">Vista contextual VALA POS</p>
                    <p className="text-base font-extrabold">{current.previewHeader}</p>
                  </div>
                  <span className="rounded-full bg-[var(--vala-cyan)]/20 px-3 py-1 text-xs font-bold text-[var(--vala-cyan-bright)]">
                    {current.previewBadge}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {current.previewRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/8 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">{row.label}</p>
                        <p className="text-[11px] text-white/65">{row.meta}</p>
                      </div>
                      <span className="tabular-nums-strict shrink-0 text-sm font-extrabold text-[var(--vala-cyan-bright)]">
                        {formatUsd(row.amountUsd)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-white/12 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
                      Total exacto USD / Bs
                    </p>
                    <p className="tabular-nums-strict text-xs text-white/85">
                      {formatBs(previewTotalUsd * bcvRate)}
                    </p>
                  </div>
                  <span className="tabular-nums-strict text-2xl font-extrabold text-white">
                    {formatUsd(previewTotalUsd)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
