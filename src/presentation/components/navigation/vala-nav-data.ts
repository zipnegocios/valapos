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
    description: "Resumen general y tasa BCV",
    group: "main",
  },
  {
    id: "como-funciona",
    href: "#como-funciona",
    label: "Cómo funciona",
    shortLabel: "Flujo",
    description: "Comparativa de operación diaria",
    group: "main",
  },
  {
    id: "pilares",
    href: "#pilares",
    label: "Los 3 pilares",
    shortLabel: "Pilares",
    description: "Cobro USD/Bs, stock y cierre",
    group: "main",
  },
  {
    id: "negocios",
    href: "#negocios",
    label: "Negocios",
    shortLabel: "Negocios",
    description: "5 giros comerciales compatibles",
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
    id: "vali-ia",
    href: "#vali-ia",
    label: "VALI IA y respaldo",
    shortLabel: "VALI IA",
    description: "Consultas operativas en lenguaje natural",
    group: "explore",
  },
  {
    id: "preguntas",
    href: "#preguntas",
    label: "Preguntas frecuentes",
    shortLabel: "FAQ",
    description: "Dudas clave y solicitud rápida",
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
    id: "restaurantes",
    label: "Restaurantes, Cafés y Bares",
    detail: "Mesas activas, órdenes en cocina KDS y propinas",
    href: "#negocios",
  },
  {
    id: "comida_rapida",
    label: "Comida Rápida y Ambulante",
    detail: "Venta rápida, combos y portabilidad 4G/Wi-Fi",
    href: "#negocios",
  },
  {
    id: "retail",
    label: "Retail, Ferreterías y Víveres",
    detail: "Catálogo por unidad o peso/kilo y almacenes",
    href: "#negocios",
  },
  {
    id: "talleres",
    label: "Talleres y Especializados",
    detail: "Productos físicos + servicios intangibles",
    href: "#negocios",
  },
  {
    id: "emprendedores",
    label: "Servicios y Emprendedores",
    detail: "Opera desde tu smartphone o tablet Android",
    href: "#negocios",
  },
];
