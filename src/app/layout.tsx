import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B0E44",
};

export const metadata: Metadata = {
  title: "VALA POS | Punto de Venta Móvil Multimoneda (USD/Bs) para Comercios en Venezuela",
  description:
    "Cobra en USD y Bolívares con tasa de referencia BCV, descuenta tu inventario al instante, registra gastos diarios y cierra tu caja sin estrés. Respaldado por Solutions Systems 2526 C.A.",
  icons: {
    icon: [
      { url: "/brand/vala-bolt.svg", type: "image/svg+xml" },
      { url: "/brand/favicon.png", type: "image/png" },
    ],
    apple: "/brand/app-icon-vala.png",
  },
  openGraph: {
    title: "VALA POS — Control diario, cobro multimoneda e inventario vivo",
    description:
      "Sistema móvil de punto de venta (Android y Smart POS Newland) diseñado para comercios y emprendedores en Venezuela.",
    type: "website",
    locale: "es_VE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-VE" className={hankenGrotesk.variable}>
      <body className="min-h-screen antialiased selection:bg-[var(--vala-cyan)] selection:text-[var(--vala-indigo)]">
        {children}
      </body>
    </html>
  );
}
