export const MEDIA_SLOT_DEFINITIONS = [
  {
    slot: "hero_smartpos",
    label: "Hero Principal — Escena 3D SmartPOS",
    section: "Hero",
    recommendedRatio: "4:3 (WebP/PNG/JPG o MP4)",
    defaultUrl: "/visuals/hero-smartpos.jpg",
    defaultAlt: "Terminal Smart POS ejecutando VALA POS con monedas USD y Bs, ondas NFC y recibo térmico",
  },
  {
    slot: "hardware_n950s",
    label: "Vitrina Hardware — Newland N950S",
    section: "Hardware Newland",
    recommendedRatio: "1:1 (PNG/WebP/JPG)",
    defaultUrl: "/visuals/newland-n950s.jpg",
    defaultAlt: "Terminal Smart POS Newland N950S con pantalla táctil a color y lector NFC",
  },
  {
    slot: "hardware_n750",
    label: "Vitrina Hardware — Newland N750",
    section: "Hardware Newland",
    recommendedRatio: "1:1 (PNG/WebP/JPG)",
    defaultUrl: "/visuals/newland-n750.jpg",
    defaultAlt: "Terminal Smart POS Newland N750 con lector contactless y conectividad 4G/Wi-Fi",
  },
  {
    slot: "hardware_n950k",
    label: "Vitrina Hardware — Newland N950K",
    section: "Hardware Newland",
    recommendedRatio: "1:1 (PNG/WebP/JPG)",
    defaultUrl: "/visuals/newland-n950k.jpg",
    defaultAlt: "Terminal Smart POS Newland N950K con pantalla táctil a color y teclado físico",
  },
  {
    slot: "sector_restaurantes",
    label: "Sector — Restaurantes, Cafés y Bares",
    section: "Selector por Negocio",
    recommendedRatio: "4:3 (Captura o render 3D)",
    defaultUrl: null,
    defaultAlt: "Vista de mapa de mesas y pantalla de cocina KDS en VALA POS",
  },
  {
    slot: "sector_comida_rapida",
    label: "Sector — Comida Rápida y Ambulante",
    section: "Selector por Negocio",
    recommendedRatio: "4:3 (Captura o render 3D)",
    defaultUrl: null,
    defaultAlt: "Vista de venta rápida y combos en VALA POS",
  },
  {
    slot: "sector_retail",
    label: "Sector — Retail y Tiendas",
    section: "Selector por Negocio",
    recommendedRatio: "4:3 (Captura o render 3D)",
    defaultUrl: null,
    defaultAlt: "Vista de catálogo, inventario y stock mínimo en VALA POS",
  },
  {
    slot: "sector_talleres",
    label: "Sector — Comercios Especializados y Talleres",
    section: "Selector por Negocio",
    recommendedRatio: "4:3 (Captura o render 3D)",
    defaultUrl: null,
    defaultAlt: "Vista de catálogo mixto de productos y servicios en VALA POS",
  },
  {
    slot: "sector_emprendedores",
    label: "Sector — Servicios y Emprendedores",
    section: "Selector por Negocio",
    recommendedRatio: "4:3 (Captura o render 3D)",
    defaultUrl: null,
    defaultAlt: "Vista de ingresos, gastos y recibos digitales en VALA POS",
  },
  {
    slot: "simulator_preview",
    label: "Bloque Simulador / Demo (En standby — Fase 2 Flutter)",
    section: "Fase 2 — Simulador (Standby)",
    recommendedRatio: "16:10 (MP4/WebM o WebP/PNG)",
    defaultUrl: null,
    defaultAlt: "Vista previa reservada para el recorrido fiel a la app móvil de VALA POS",
  },
] as const;

export type MediaSlotKey = (typeof MEDIA_SLOT_DEFINITIONS)[number]["slot"];

export const MEDIA_SLOT_KEYS = MEDIA_SLOT_DEFINITIONS.map((d) => d.slot) as MediaSlotKey[];

export interface MediaAsset {
  id: string;
  slot: MediaSlotKey;
  title: string;
  altText: string;
  mimeType: string;
  storageKey: string;
  publicUrl: string;
  sizeBytes: number;
  updatedAt: Date;
}

export interface ResolvedMediaSlot {
  slot: MediaSlotKey;
  label: string;
  section: string;
  recommendedRatio: string;
  url: string | null;
  altText: string;
  mimeType: string | null;
  isCustom: boolean;
  assetId: string | null;
  updatedAt: Date | null;
}
