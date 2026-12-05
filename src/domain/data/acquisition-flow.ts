import type { HardwareInterest } from "@/domain/entities/lead";

export const ACQUISITION_BANK_IDS = ["mercantil", "provincial"] as const;
export type AcquisitionBankId = (typeof ACQUISITION_BANK_IDS)[number];

export const ACQUISITION_NEWLAND_MODEL_IDS = [
  "newland_n950s",
  "newland_n750",
  "newland_n950k",
] as const;
export type AcquisitionNewlandModelId = (typeof ACQUISITION_NEWLAND_MODEL_IDS)[number];

export interface AcquisitionBankOption {
  id: AcquisitionBankId;
  name: string;
  shortName: string;
  tagline: string;
  accentBg: string;
  accentText: string;
  supportedModels: readonly AcquisitionNewlandModelId[];
}

export interface AcquisitionNewlandModelOption {
  id: AcquisitionNewlandModelId;
  name: string;
  shortSpec: string;
  highlights: readonly string[];
  imageUrl: string;
}

/**
 * Configuración data-driven del flujo multipasos de adquisición.
 * Para añadir nuevos bancos o ajustar los modelos Newland disponibles por banco,
 * basta con editar este arreglo sin modificar la lógica de UI ni el backend.
 */
export const ACQUISITION_BANKS: readonly AcquisitionBankOption[] = [
  {
    id: "mercantil",
    name: "Banco Mercantil",
    shortName: "Mercantil",
    tagline: "Compatible con terminales Smart POS Newland",
    accentBg: "bg-[#004A97]/10 border-[#004A97]/25",
    accentText: "text-[#004A97]",
    supportedModels: ["newland_n950s", "newland_n750", "newland_n950k"],
  },
  {
    id: "provincial",
    name: "BBVA Provincial",
    shortName: "Provincial",
    tagline: "Compatible con terminales Smart POS Newland",
    accentBg: "bg-[#004481]/10 border-[#004481]/25",
    accentText: "text-[#004481]",
    supportedModels: ["newland_n950s", "newland_n750", "newland_n950k"],
  },
];

export const ACQUISITION_NEWLAND_MODELS: Record<
  AcquisitionNewlandModelId,
  AcquisitionNewlandModelOption
> = {
  newland_n950s: {
    id: "newland_n950s",
    name: "Newland N950S",
    shortSpec: "Android 12 · Pantalla táctil a color · 2 GB RAM · NFC",
    highlights: ["Pantalla a color y táctil", "2 GB de RAM + NFC", "Dual SIM, Wi-Fi y 3G/4G"],
    imageUrl: "/visuals/newland-n950s.jpg",
  },
  newland_n750: {
    id: "newland_n750",
    name: "Newland N750",
    shortSpec: "Android 12 · Lector contactless · Inalámbrico",
    highlights: ["Lector contactless", "Comunicación inalámbrica", "Dual SIM, Wi-Fi y 3G/4G"],
    imageUrl: "/visuals/newland-n750.jpg",
  },
  newland_n950k: {
    id: "newland_n950k",
    name: "Newland N950K",
    shortSpec: "Android 12 · Pantalla táctil + teclado físico · NFC",
    highlights: ["Pantalla táctil + teclado físico", "Lector NFC integrado", "Dual SIM, Wi-Fi y 3G/4G"],
    imageUrl: "/visuals/newland-n950k.jpg",
  },
};

export interface AcquisitionSelection {
  wantsPosTerminal: boolean;
  bank?: AcquisitionBankId | null;
  newlandModel?: AcquisitionNewlandModelId | null;
}

export function getBankById(id: AcquisitionBankId | null | undefined): AcquisitionBankOption | null {
  if (!id) return null;
  return ACQUISITION_BANKS.find((b) => b.id === id) ?? null;
}

export function getModelsForBank(
  bankId: AcquisitionBankId | null | undefined,
): AcquisitionNewlandModelOption[] {
  const bank = getBankById(bankId);
  const modelIds = bank ? bank.supportedModels : ACQUISITION_NEWLAND_MODEL_IDS;
  return modelIds.map((id) => ACQUISITION_NEWLAND_MODELS[id]);
}

export function mapAcquisitionToHardwareInterest(
  selection: AcquisitionSelection,
): HardwareInterest {
  if (!selection.wantsPosTerminal) {
    return "app_android";
  }
  return selection.newlandModel ?? "por_definir";
}

export function formatAcquisitionSummary(selection: AcquisitionSelection): string {
  if (!selection.wantsPosTerminal) {
    return "App VALA POS en tablet o smartphone Android propio";
  }
  const bank = getBankById(selection.bank);
  const model = selection.newlandModel
    ? ACQUISITION_NEWLAND_MODELS[selection.newlandModel]
    : null;
  const parts = ["Terminal Smart POS"];
  if (bank) parts.push(bank.shortName);
  if (model) parts.push(model.name);
  return parts.join(" · ");
}

export function buildAcquisitionWhatsappMessage(input: {
  selection: AcquisitionSelection;
  contactName?: string;
  whatsapp?: string;
}): string {
  const greeting = input.contactName?.trim()
    ? `Hola equipo VALA POS, soy ${input.contactName.trim()}.`
    : "Hola equipo VALA POS,";

  if (!input.selection.wantsPosTerminal) {
    return `${greeting} quiero empezar a trabajar con VALA POS en mi tablet o teléfono Android. ¿Me ayudan con los siguientes pasos?`;
  }

  const bank = getBankById(input.selection.bank);
  const model = input.selection.newlandModel
    ? ACQUISITION_NEWLAND_MODELS[input.selection.newlandModel]
    : null;

  const bankText = bank ? ` con ${bank.name}` : "";
  const modelText = model ? ` en el modelo ${model.name}` : " en un terminal Smart POS Newland";

  return `${greeting} quiero trabajar con VALA POS dentro de un punto de venta${modelText}${bankText}. ¿Me orientan para iniciar?`;
}
