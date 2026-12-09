"use client";

import {
  Briefcase,
  CheckCircle2,
  Flame,
  ShoppingBag,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import type { MediaSlotKey, ResolvedMediaSlot } from "@/domain/entities/media-asset";
import { formatBs, formatUsd } from "@/domain/services/currency";
import { MediaSlotRenderer } from "@/presentation/components/shared/ValaBrand";

interface SectorConfig {
  id: string;
  tabLabel: string;
  mobileTabLabel: string;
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
    id: "bodegas_kioscos",
    tabLabel: "Bodegas y Kioscos",
    mobileTabLabel: "Bodegas",
    title: "Bodegas, Víveres y Kioscos",
    subtitle:
      "Ideal para el kiosquito de chucherías, refrescos, jugos, cigarrillos, revistas y la bodega de víveres: cobra rápido por unidad o peso/kilo, descuenta tu mercancía y lleva al día las cuentas de clientes fiados.",
    slotKey: "sector_retail",
    icon: Store,
    accentGradient: "from-[var(--vala-cyan)] to-[var(--vala-indigo)]",
    bullets: [
      "Ventas ágiles por unidad o peso/kilo con conversión automática USD/Bs",
      "Control claro de inventario, alertas de stock bajo y cuentas por cobrar (fiados)",
      "Validación automática de Pago Móvil con bancos asociados sin depender del capture",
    ],
    previewHeader: "Mostrador · Bodega / Kiosco",
    previewBadge: "Venta rápida",
    previewRows: [
      { label: "Queso blanco duro (0.75 kg)", meta: "Por peso · $6.40/kg", amountUsd: 4.8 },
      { label: "Refresco 1.5L + Chucherías", meta: "Estante A1 · Stock descontado", amountUsd: 3.5 },
      { label: "Abono cuenta cliente fiado", meta: "Cuenta por cobrar al día", amountUsd: 5.0 },
    ],
  },
  {
    id: "mini_boutiques",
    tabLabel: "Mini-Boutiques y Tiendas",
    mobileTabLabel: "Tiendas",
    title: "Mini-Boutiques, Locales y Comercios de Pueblo",
    subtitle:
      "Pensado para boutiques en centros comerciales pequeños, tiendas de ropa, ferreterías y locales en todo el país: todo tu punto de venta, inventario por depósito y registro de gastos sin necesitar una computadora.",
    slotKey: "sector_talleres",
    icon: ShoppingBag,
    accentGradient: "from-[var(--vala-indigo)] to-[var(--vala-violet)]",
    bullets: [
      "Punto de venta, inventario por almacén/estantería y balance en un solo equipo",
      "Registro de gastos del local (Alquiler, Servicios, Insumos, Nómina, Marketing)",
      "Control multiusuario en varios dispositivos de tu misma empresa sin compartir claves",
    ],
    previewHeader: "Local 12 · Mini-Boutique",
    previewBadge: "Depósito + Caja",
    previewRows: [
      { label: "Blusa lino talla M", meta: "Estante B2 · Stock -1", amountUsd: 22.0 },
      { label: "Cartera cuero sintético", meta: "Vitrina · Pago Móvil validado", amountUsd: 18.0 },
    ],
  },
  {
    id: "restaurantes",
    tabLabel: "Restaurantes y Cafés",
    mobileTabLabel: "Restaurantes",
    title: "Restaurantes, Cafés y Bares",
    subtitle:
      "Atiende salón y barra sin enredos: mesas abiertas, edición en vivo de comandas, chat interno entre el mesonero y la cocina, despacho KDS y cierre ordenado por mesa.",
    slotKey: "sector_restaurantes",
    icon: UtensilsCrossed,
    accentGradient: "from-[var(--vala-violet)] to-[var(--vala-indigo)]",
    bullets: [
      "Mapa de mesas activas con comandas editables en vivo",
      "Chat interno entre mesonero y cocina + pantalla de despacho (KDS)",
      "Pregunta a VALI IA cuántas mesas hay abiertas sin llamar al encargado",
    ],
    previewHeader: "Mesa 04 · Terraza",
    previewBadge: "Chat Cocina + KDS",
    previewRows: [
      { label: "2x Burger Artesanal", meta: "Nota cocina: sin cebolla · Listo", amountUsd: 18.0 },
      { label: "2x Papelón con limón", meta: "Barra · Despachado", amountUsd: 5.0 },
      { label: "Propina sugerida (10%)", meta: "Servicio", amountUsd: 2.3 },
    ],
  },
  {
    id: "comida_rapida",
    tabLabel: "Comida Rápida",
    mobileTabLabel: "Comida rápida",
    title: "Comida Rápida, Carritos y Food Trucks",
    subtitle:
      "Despacha filas en segundos con modo Venta Rápida, combos de un toque y portabilidad con Wi-Fi/4G en tu Smart POS Newland o directamente en tu teléfono Android.",
    slotKey: "sector_comida_rapida",
    icon: Flame,
    accentGradient: "from-orange-500 to-[var(--vala-violet)]",
    bullets: [
      "Modo Venta Rápida y combos en un toque para horas pico",
      "Cobro multimoneda y validación de Pago Móvil al instante en mostrador o calle",
      "Portabilidad con Dual SIM 4G/Wi-Fi en Smart POS Newland o smartphone Android",
    ],
    previewHeader: "Venta Rápida #219",
    previewBadge: "Mostrador",
    previewRows: [
      { label: "Combo Perro + Papas + Refresco", meta: "Combo 1 toque", amountUsd: 6.5 },
      { label: "Tequeños x6", meta: "Extra caliente", amountUsd: 4.5 },
    ],
  },
  {
    id: "libre_actividad",
    tabLabel: "Servicios y Libre Actividad",
    mobileTabLabel: "Servicios",
    title: "Profesionales, Talleres y Prestadores de Servicios",
    subtitle:
      "Para abogados, contadores, consultorios, talleres, caucheras y emprendedores de libre actividad: cobra desde tu propio smartphone o tablet Android, combina productos con servicios y registra cada gasto.",
    slotKey: "sector_emprendedores",
    icon: Briefcase,
    accentGradient: "from-[var(--vala-violet)] to-[var(--vala-cyan)]",
    bullets: [
      "Instálalo en tu propio teléfono o tablet Android sin trámites complicados",
      "Combina honorarios o servicios intangibles con repuestos o materiales",
      "Recibos digitales limpios y balance real entre ingresos y gastos operativos",
    ],
    previewHeader: "Honorarios / Servicio #038",
    previewBadge: "Android Móvil",
    previewRows: [
      { label: "Asesoría / Servicio profesional", meta: "Servicio intangible", amountUsd: 35.0 },
      { label: "Insumos o recaudo incluido", meta: "Catálogo", amountUsd: 5.0 },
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

  const activeIndex = SECTORS.findIndex((s) => s.id === current.id);
  const nextInactiveIndex = (activeIndex + 1) % SECTORS.length;
  const previewTotalUsd = current.previewRows.reduce((acc, r) => acc + r.amountUsd, 0);

  return (
    <section
      id="negocios"
      className="py-16 sm:py-22"
      aria-labelledby="business-selector-heading"
    >
      <div className="w-full px-4 sm:px-6 md:px-0">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-violet)]">
            Pensado para tu tipo de comercio
          </p>
          <h2
            id="business-selector-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Desde el kiosco y la bodega hasta el restaurante o tu oficina
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)]">
            Elige el perfil más parecido a tu negocio y mira cómo VALA POS se ajusta a tu manera real de trabajar.
          </p>
        </div>

        {/* 5 Sector Frosted Glass Tabs (single-row icon + active pill on mobile, full pills on desktop) */}
        <div
          role="tablist"
          aria-label="Tipos de negocio compatibles con VALA POS"
          className="mt-4 flex items-center justify-center gap-1.5 pt-10 pb-2 sm:mt-8 sm:flex-wrap sm:gap-2 sm:pt-0"
        >
          {SECTORS.map((sector, index) => {
            const TabIcon = sector.icon;
            const active = sector.id === current.id;
            const showMobileTooltip = !active && index === nextInactiveIndex;
            const tooltipPositionClass =
              index === 0
                ? "left-0 after:left-[21px] after:-translate-x-1/2"
                : index === SECTORS.length - 1
                  ? "right-0 after:right-[21px] after:translate-x-1/2"
                  : "left-1/2 -translate-x-1/2 after:left-1/2 after:-translate-x-1/2";

            return (
              <button
                key={sector.id}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`sector-panel-${sector.id}`}
                onClick={() => setActiveId(sector.id)}
                className={`shrink-0 whitespace-nowrap text-xs font-bold transition-all sm:text-sm ${
                  active
                    ? "inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[var(--vala-indigo)] px-3.5 text-white shadow-lg shadow-[var(--vala-indigo)]/25 sm:min-h-[46px] sm:gap-2 sm:px-4"
                    : "vala-glass-surface relative inline-flex h-[44px] w-[42px] items-center justify-center rounded-2xl text-[var(--vala-indigo)] hover:bg-white/85 sm:h-auto sm:w-auto sm:min-h-[46px] sm:gap-2 sm:px-4"
                }`}
              >
                {showMobileTooltip && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg bg-[var(--vala-indigo)] px-2.5 py-1 text-[11px] font-bold text-white shadow-md after:absolute after:top-full after:border-[5px] after:border-transparent after:border-t-[var(--vala-indigo)] after:content-[''] sm:hidden ${tooltipPositionClass}`}
                  >
                    {sector.mobileTabLabel}
                  </span>
                )}
                <TabIcon
                  className={`h-4 w-4 shrink-0 ${active ? "text-[var(--vala-cyan-bright)]" : "text-[var(--vala-violet)]"}`}
                />
                {active ? (
                  <>
                    <span className="sm:hidden">{sector.mobileTabLabel}</span>
                    <span className="hidden sm:inline">{sector.tabLabel}</span>
                  </>
                ) : (
                  <span className="sr-only sm:not-sr-only">{sector.tabLabel}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Chameleon Frosted Glass Stage */}
        <div
          id={`sector-panel-${current.id}`}
          role="tabpanel"
          key={current.id}
          className="vala-glass-surface animate-vala-pop mt-6 grid grid-cols-1 items-center gap-8 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-12"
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
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vala-violet)]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Contextual App Preview OR Custom R2 Media Slot */}
          <div className="lg:col-span-6">
            {customSlot.url ? (
              <div className="overflow-hidden rounded-[1.5rem] border border-white/60 bg-white/70 shadow-lg">
                <MediaSlotRenderer
                  slot={customSlot}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ) : (
              <div className="vala-liquid-glass relative overflow-hidden rounded-[1.75rem] p-5 text-white shadow-2xl sm:p-6">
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
