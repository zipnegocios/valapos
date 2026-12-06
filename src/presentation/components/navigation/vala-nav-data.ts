import type { AcquisitionNewlandModelId } from "@/domain/data/acquisition-flow";

export type NavSectionId =
  | "hero"
  | "como-funciona"
  | "pilares"
  | "negocios"
  | "hardware"
  | "vali-ia"
  | "preguntas";

export interface NavSectionItem {
  id: NavSectionId;
  href: `#${NavSectionId}`;
  label: string;
  shortLabel: string;
  description: string;
  group: "main" | "explore";
}

export interface NavHardwareModelItem {
  id: AcquisitionNewlandModelId;
  name: string;
  shortSpec: string;
  href: "#hardware";
}

export interface NavBusinessSectorItem {
  id: string;
  label: string;
  detail: string;
  href: "#negocios";
}

export const VALA_NAV_SECTIONS: NavSectionItem[] = [
  {
    id: "hero",
    href: "#hero",
    label: "Inicio",
    shortLabel: "Inicio",
    description: "Solución 360° en Smart POS o Android",
    group: "main",
  },
  {
    id: "como-funciona",
    href: "#como-funciona",
    label: "Dolores que resuelve",
    shortLabel: "Flujo",
    description: "Fin del lápiz, papel y espera de captures",
    group: "main",
  },
  {
    id: "negocios",
    href: "#negocios",
    label: "Tu comercio",
    shortLabel: "Negocios",
    description: "Bodegas, kioscos, boutiques, restaurantes y servicios",
    group: "main",
  },
  {
    id: "pilares",
    href: "#pilares",
    label: "Cómo te alivia",
    shortLabel: "Pilares",
    description: "Pago Móvil, gastos por categoría, fiados y cierre",
    group: "explore",
  },
  {
    id: "vali-ia",
    href: "#vali-ia",
    label: "VALI IA y alertas",
    shortLabel: "VALI IA",
    description: "Pregunta por tu local en lenguaje natural",
    group: "explore",
  },
  {
    id: "hardware",
    href: "#hardware",
    label: "Smart POS Newland",
    shortLabel: "Hardware",
    description: "Modelos N950S, N750 y N950K",
    group: "explore",
  },
  {
    id: "preguntas",
    href: "#preguntas",
    label: "Preguntas y solicitud",
    shortLabel: "FAQ",
    description: "Respuestas claras y solicitud rápida",
    group: "explore",
  },
];

export const VALA_NAV_HARDWARE_MODELS: NavHardwareModelItem[] = [
  {
    id: "newland_n950s",
    name: "Newland N950S",
    shortSpec: "Android 12 · Táctil · 2 GB RAM · NFC · Dual SIM",
    href: "#hardware",
  },
  {
    id: "newland_n750",
    name: "Newland N750",
    shortSpec: "Android 12 · Contactless · Inalámbrico · Dual SIM",
    href: "#hardware",
  },
  {
    id: "newland_n950k",
    name: "Newland N950K",
    shortSpec: "Android 12 · Táctil + teclado físico · NFC · Dual SIM",
    href: "#hardware",
  },
];

export const VALA_NAV_BUSINESS_SECTORS: NavBusinessSectorItem[] = [
  {
    id: "bodegas_kioscos",
    label: "Bodegas, Víveres y Kioscos",
    detail: "Chucherías, refrescos, víveres, ventas rápidas y fiados",
    href: "#negocios",
  },
  {
    id: "mini_boutiques",
    label: "Mini-Boutiques y Tiendas",
    detail: "Locales de centro comercial y pueblos con stock al día",
    href: "#negocios",
  },
  {
    id: "restaurantes",
    label: "Restaurantes, Cafés y Bares",
    detail: "Mesas activas, comandas y chat interno mesonero-cocina",
    href: "#negocios",
  },
  {
    id: "comida_rapida",
    label: "Comida Rápida y Carritos",
    detail: "Venta rápida, combos y portabilidad 4G/Wi-Fi",
    href: "#negocios",
  },
  {
    id: "libre_actividad",
    label: "Servicios y Libre Actividad",
    detail: "Abogados, contadores, consultorios y talleres en tu Android",
    href: "#negocios",
  },
];
