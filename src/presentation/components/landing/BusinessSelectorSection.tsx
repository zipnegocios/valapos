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

  const previewTotalUsd = current.previewRows.reduce((acc, r) => acc + r.amountUsd, 0);

  return (
    <section
      id="negocios"
      className="py-16 sm:py-22"
      aria-labelledby="business-selector-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
