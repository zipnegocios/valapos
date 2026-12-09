"use client";

import {
  Briefcase,
  CheckCircle2,
  Flame,
  RotateCw,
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
  bgImage: string;
  bgImageMobile: string;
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
    bgImage: "/tabs/bodegas-kioscos.webp",
    bgImageMobile: "/tabs/bodegas-kioscos-mobile.webp",
    title: "Bodegas, Víveres y Kioscos",
    subtitle:
      "Para bodegas, abastos y kioscos de barrio o formales con alta rotación diaria.",
    slotKey: "sector_retail",
    icon: Store,
    accentGradient: "from-[var(--vala-cyan)] to-[var(--vala-indigo)]",
    bullets: [
      "Cobro rápido por unidad o por peso/kilo con tasa BCV automática",
      "Descuento de mercancía al vender, alertas de stock bajo y control de fiados",
      "Conciliación inmediata de Pago Móvil y punto sin esperar capturas",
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
    bgImage: "/tabs/boutiques-tiendas.webp",
    bgImageMobile: "/tabs/boutiques-tiendas-mobile.webp",
    title: "Mini-Boutiques, Tiendas y Comercios",
    subtitle:
      "Para tiendas de ropa, ferreterías y locales que quieren controlar todo sin necesitar una computadora.",
    slotKey: "sector_talleres",
    icon: ShoppingBag,
    accentGradient: "from-[var(--vala-indigo)] to-[var(--vala-violet)]",
    bullets: [
      "Punto de venta, inventario por estantería y cierre en un solo dispositivo",
      "Registro de gastos del local con foto del recibo para ver tu ganancia real",
      "Usuarios individuales para tus vendedores sin compartir tu clave de dueño",
    ],
    previewHeader: "Local 12 · Mini-Boutique",
    previewBadge: "Depósito + Caja",
    previewRows: [
      { label: "Blusa lino talla M", meta: "Estante B2 · Stock -1", amountUsd: 22.0 },
      { label: "Cartera cuero sintético", meta: "Vitrina · Pago Móvil validado", amountUsd: 18.0 },
      { label: "Cinturón trenzado", meta: "Mostrador · Pago con punto", amountUsd: 12.0 },
    ],
  },
  {
    id: "restaurantes",
    tabLabel: "Restaurantes y Cafés",
    mobileTabLabel: "Restaurantes",
    bgImage: "/tabs/rest-cafes.webp",
    bgImageMobile: "/tabs/rest-cafes-mobile.webp",
    title: "Restaurantes, Cafés y Bares",
    subtitle:
      "Para restaurantes, cafés y tascas que necesitan coordinar salón, barra y cocina sin papelitos.",
    slotKey: "sector_restaurantes",
    icon: UtensilsCrossed,
    accentGradient: "from-[var(--vala-violet)] to-[var(--vala-indigo)]",
    bullets: [
      "Mapa de mesas activas con cuentas abiertas que editas en vivo",
      "Pantalla de cocina y chat interno entre mesonero y cocinero",
      "Consulta a VALI IA cuántas mesas hay abiertas sin llamar al encargado",
    ],
    previewHeader: "Mesa 04 · Terraza",
    previewBadge: "Cocina + Salón",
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
    bgImage: "/tabs/comida-rapida.webp",
    bgImageMobile: "/tabs/comida-rapida-mobile.webp",
    title: "Comida Rápida, Carritos y Food Trucks",
    subtitle:
      "Para carritos de perros, hamburguesas, arepas y food trucks — contrata como persona natural o empresa.",
    slotKey: "sector_comida_rapida",
    icon: Flame,
    accentGradient: "from-orange-500 to-[var(--vala-violet)]",
    bullets: [
      "Modo Venta Rápida y combos de un toque para despachar filas en segundos",
      "Cobro multimoneda y conciliación de Pago Móvil al instante en calle o mostrador",
      "Portabilidad total con datos 4G/Wi-Fi en Smart POS Newland o en tu teléfono Android",
    ],
    previewHeader: "Venta Rápida #219",
    previewBadge: "Mostrador",
    previewRows: [
      { label: "Combo Perro + Papas + Refresco", meta: "Combo 1 toque", amountUsd: 6.5 },
      { label: "Tequeños x6", meta: "Extra caliente", amountUsd: 4.5 },
      { label: "Arepa Reina Pepiada + Jugo", meta: "Para llevar · Pago Móvil", amountUsd: 5.5 },
    ],
  },
  {
    id: "libre_actividad",
    tabLabel: "Servicios y Libre Actividad",
    mobileTabLabel: "Servicios",
    bgImage: "/tabs/prestadores-servicios.webp",
    bgImageMobile: "/tabs/prestadores-servicios-mobile.webp",
    title: "Profesionales, Talleres y Prestadores de Servicios",
    subtitle:
      "Para independientes, talleres y prestadores de servicios — contrata como persona natural o jurídica.",
    slotKey: "sector_emprendedores",
    icon: Briefcase,
    accentGradient: "from-[var(--vala-violet)] to-[var(--vala-cyan)]",
    bullets: [
      "Úsalo en tu propio teléfono o tablet Android sin trámites complicados",
      "Combina honorarios o mano de obra con repuestos e insumos en una misma cuenta",
      "Recibos digitales limpios y balance claro entre lo que cobras y lo que gastas",
    ],
    previewHeader: "Honorarios / Servicio #038",
    previewBadge: "Android Móvil",
    previewRows: [
      { label: "Asesoría / Servicio profesional", meta: "Servicio intangible", amountUsd: 35.0 },
      { label: "Insumos o recaudo incluido", meta: "Catálogo", amountUsd: 5.0 },
      { label: "Revisión y diagnóstico", meta: "Orden de servicio", amountUsd: 15.0 },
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
  const [isFlipped, setIsFlipped] = useState(false);
  const current = SECTORS.find((s) => s.id === activeId) ?? SECTORS[0];
  const Icon = current.icon;
  const customSlot = mediaBySlot[current.slotKey];

  const handleSelectSector = (id: string) => {
    setActiveId(id);
    setIsFlipped(false);
  };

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
            Desde el carrito o el kiosco hasta el restaurante o tu oficina
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)]">
            Sin importar si estás empezando como persona natural o ya tienes empresa registrada: elige tu negocio y mira cómo funciona.
          </p>
        </div>

        {/* 5 Sector Minimalist Frosted Glass Tabs (active = icon + label, inactive = icon + tooltip) */}
        <div
          role="tablist"
          aria-label="Tipos de negocio compatibles con VALA POS"
          className="mt-2 flex items-center justify-center gap-1.5 pt-11 pb-2 sm:mt-4 sm:gap-2.5"
        >
          {SECTORS.map((sector, index) => {
            const TabIcon = sector.icon;
            const active = sector.id === current.id;
            const isNextInactive = !active && index === nextInactiveIndex;
            const tooltipPositionClass =
              index === 0
                ? "left-0 after:left-[21px] after:-translate-x-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:after:left-1/2 sm:after:-translate-x-1/2"
                : index === SECTORS.length - 1
                  ? "right-0 after:right-[21px] after:translate-x-1/2 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 sm:after:right-auto sm:after:left-1/2 sm:after:-translate-x-1/2"
                  : "left-1/2 -translate-x-1/2 after:left-1/2 after:-translate-x-1/2";
            const tooltipVisibilityClass = isNextInactive
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity";

            return (
              <button
                key={sector.id}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`sector-panel-${sector.id}`}
                onClick={() => handleSelectSector(sector.id)}
                className={`shrink-0 whitespace-nowrap text-xs font-bold transition-all sm:text-sm ${
                  active
                    ? "inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[var(--vala-indigo)] px-3.5 text-white shadow-lg shadow-[var(--vala-indigo)]/25 sm:min-h-[46px] sm:gap-2 sm:px-5"
                    : "group vala-glass-surface relative inline-flex h-[44px] w-[42px] items-center justify-center rounded-2xl text-[var(--vala-indigo)] hover:bg-white/85 sm:h-[46px] sm:w-[46px]"
                }`}
              >
                {!active && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-9 z-10 whitespace-nowrap rounded-lg bg-[var(--vala-indigo)] px-2.5 py-1 text-[11px] font-bold text-white shadow-md after:absolute after:top-full after:border-[5px] after:border-transparent after:border-t-[var(--vala-indigo)] after:content-[''] ${tooltipPositionClass} ${tooltipVisibilityClass}`}
                  >
                    <span className="sm:hidden">{sector.mobileTabLabel}</span>
                    <span className="hidden sm:inline">{sector.tabLabel}</span>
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
                  <span className="sr-only">{sector.tabLabel}</span>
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
              <div className="[perspective:1200px]">
                <div
                  className={`grid grid-cols-1 grid-rows-1 transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none ${
                    isFlipped ? "[transform:rotateY(180deg)]" : ""
                  }`}
                >
                  {/* Cara Frontal — Collage nítido + Botón "Ver cómo se cobra" */}
                  <div
                    aria-hidden={isFlipped}
                    className={`col-start-1 row-start-1 h-full w-full [backface-visibility:hidden] ${
                      isFlipped ? "pointer-events-none" : "pointer-events-auto"
                    }`}
                  >
                    <div
                      role="button"
                      tabIndex={isFlipped ? -1 : 0}
                      onClick={() => setIsFlipped(true)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setIsFlipped(true);
                        }
                      }}
                      className="group relative h-full w-full cursor-pointer overflow-hidden rounded-[1.75rem] border border-white/40 shadow-2xl"
                    >
                      <picture className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none">
                        <source media="(max-width: 639px)" srcSet={current.bgImageMobile} />
                        <img
                          src={current.bgImage}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-cover object-center"
                        />
                      </picture>

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[1]"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(26, 11, 94, 0.92) 0%, rgba(38, 17, 131, 0.55) 34%, transparent 68%)",
                        }}
                      />

                      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 p-5 sm:p-6">
                        <span className="text-xs font-bold text-white/90">
                          {current.previewHeader}
                        </span>
                        <span className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[var(--vala-indigo)] shadow-lg transition-transform group-hover:scale-[1.03] sm:text-sm">
                          <RotateCw className="h-4 w-4 text-[var(--vala-violet)]" />
                          <span>Ver cómo se cobra</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Cara Trasera — Recibo limpio de VALA POS */}
                  <div
                    aria-hidden={!isFlipped}
                    className={`col-start-1 row-start-1 h-full w-full [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                      isFlipped ? "pointer-events-auto" : "pointer-events-none"
                    }`}
                  >
                    <div className="vala-liquid-glass relative h-full overflow-hidden rounded-[1.75rem] p-5 text-white shadow-2xl sm:p-6">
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

                      <div className="flex justify-end">
                        <button
                          type="button"
                          tabIndex={isFlipped ? 0 : -1}
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsFlipped(false);
                          }}
                          className="mt-3 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white/90 transition-colors hover:bg-white/20 hover:text-[var(--vala-cyan-bright)]"
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                          <span>Volver a la foto</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
