import type { SVGProps } from "react";
import {
  ValaBoltLottie,
  ValaBoltSvg,
  type ValaBoltTone,
} from "./ValaBoltLottie";

type IconProps = SVGProps<SVGSVGElement>;

export interface ValaBoltIconProps {
  /**
   * "brand": índigo oficial de VALA (#261183 / --vala-indigo)
   * "cyan": cian brillante VALA (#6BE3F2) ideal sobre fondos morados oscuros
   * "white": blanco puro
   * "current": hereda el color del texto padre
   */
  tone?: ValaBoltTone;
  /**
   * Habilita la animación Lottie energizada (viewport + hover + touch).
   * Por defecto true; con prefers-reduced-motion siempre muestra el SVG estático oficial.
   */
  animated?: boolean;
  /**
   * Reproduce la animación Lottie en bucle infinito mientras es visible en el viewport.
   */
  loop?: boolean;
  className?: string;
}

/**
 * Oficial WhatsApp brand logo SVG (trazado vectorial limpio, sin librerías genéricas).
 */
export function WhatsAppIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M12.031 2C6.504 2 2.008 6.494 2.008 12.02c0 1.766.461 3.49 1.337 5.01L2 22l5.102-1.338a9.974 9.974 0 0 0 4.929 1.298h.004c5.525 0 10.02-4.494 10.023-10.02A9.96 9.96 0 0 0 19.124 4.86 9.95 9.95 0 0 0 12.031 2Zm5.845 14.132c-.246.693-1.44 1.326-1.988 1.404-.508.074-1.168.106-1.884-.122-.434-.138-.99-.322-1.703-.63-2.996-1.294-4.953-4.316-5.103-4.516-.15-.2-1.22-1.622-1.22-3.095 0-1.472.77-2.196 1.044-2.495.274-.3.597-.374.796-.374.2 0 .398.002.573.01.184.01.43-.07.673.514.249.599.847 2.07.921 2.22.075.15.125.324.025.524-.1.2-.15.324-.299.499-.15.174-.315.39-.449.524-.15.149-.306.311-.131.611.174.3.776 1.281 1.667 2.075 1.146 1.022 2.112 1.339 2.411 1.488.3.15.474.125.649-.075.174-.2.747-.873.947-1.172.199-.3.398-.25.672-.15.274.1 1.744.823 2.043.972.3.15.498.225.573.35.075.124.075.723-.172 1.416Z" />
    </svg>
  );
}

/**
 * Isotipo vectorial oficial V-rayo de VALA POS (con animación Lottie energizada controlada).
 */
export function ValaBoltIcon({
  tone = "current",
  animated = true,
  loop = false,
  className = "h-4 w-4",
}: ValaBoltIconProps) {
  if (!animated) {
    return <ValaBoltSvg tone={tone} className={className} />;
  }
  return <ValaBoltLottie tone={tone} loop={loop} className={className} />;
}

/**
 * Iconografía geométrica a medida para terminal Smart POS Newland.
 */
export function SmartPosDeviceIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="5.5" y="2.5" width="13" height="19" rx="3" />
      <path d="M8.5 6h7" />
      <rect x="8" y="8.5" width="8" height="7" rx="1.2" />
      <path d="M9.5 18.5h5" />
    </svg>
  );
}

/**
 * Icono geométrico a medida para VALI IA (nodos de análisis de datos operativos, sin estrellas/sparkles).
 */
export function ValiNodeIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M8.5 14.5v-3" />
      <path d="M12 14.5v-5" />
      <path d="M15.5 14.5v-2" />
      <circle cx="12" cy="7.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Icono geométrico a medida para acceso privado autorizado a la demo Smart POS.
 */
export function DemoLockIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
