# Mapa e Inventario de Secciones — VALA POS Web (`vala-web`)

Este documento sirve como índice rápido de la arquitectura visual y de páginas del sitio web para facilitar evaluaciones, sugerencias e intervenciones puntuales.

## 1. Páginas Principales (Next.js App Router)

| Ruta | Archivo | Descripción |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Landing page principal (SSR `force-dynamic`). |
| `/simulador` | `src/app/simulador/page.tsx` | Recorrido interactivo privado (requiere token firmado `?access=` o sesión admin). |
| `/admin` | `src/app/admin/page.tsx` | Panel administrativo (leads, enlaces de demo, media, settings). |
| `/admin/login` | `src/app/admin/login/page.tsx` | Inicio de sesión del panel administrativo. |
| `/admin/calidad` | `src/app/admin/calidad/page.tsx` | Dashboard de auditoría QA. |
| Estilos globales | `src/app/globals.css` | Tokens CSS (`--vala-*`), utilidades glass y estilos base. |

---

## 2. Secciones de la Landing (`src/app/page.tsx`) en Orden de Aparición

1. **Navegación (Desktop Sidebar + Mobile Tab Bar)**
   - `src/presentation/components/navigation/LandingNavigation.tsx`
   - `src/presentation/components/navigation/DesktopGlassSidebar.tsx`
   - `src/presentation/components/navigation/MobileGlassNav.tsx`
   - Datos de menú: `src/presentation/components/navigation/vala-nav-data.ts`
2. **Hero** (Logo animado, titular, slider Smart POS / Android, tasas BCV)
   - `src/presentation/components/landing/HeroSection.tsx`
3. **Banda Editorial 360°** (Propuesta de valor con rayo Lottie)
   - Definida inline en `src/app/page.tsx`
4. **Del Caos al Control**
   - `src/presentation/components/landing/ChaosToControlSection.tsx`
5. **Pilares (Bento Grid)**
   - `src/presentation/components/landing/PillarsBentoSection.tsx`
6. **Acentos de Valor**
   - `src/presentation/components/landing/ValueAccentsSection.tsx`
7. **Selector por Tipo de Negocio**
   - `src/presentation/components/landing/BusinessSelectorSection.tsx`
8. **Showcase de Hardware** (Newland N950S, N750, N950K / Smartphones y Tablets Android)
   - `src/presentation/components/landing/HardwareShowcaseSection.tsx`
9. **Promo del Simulador**
   - `src/presentation/components/landing/SimulatorPromoSection.tsx`
10. **Confianza, FAQ y Formulario de Lead**
    - `src/presentation/components/landing/TrustFaqLeadSection.tsx`
11. **Footer y Botón Flotante de WhatsApp**
    - `src/presentation/components/landing/LandingFooter.tsx`
    - `src/presentation/components/landing/FloatingWhatsApp.tsx`

---

## 3. Flujos Transversales y Componentes Compartidos

- **Modal / Wizard de Adquisición:**
  - `src/presentation/components/acquisition/AcquisitionModalContext.tsx`
  - `src/presentation/components/acquisition/AcquisitionWizard.tsx`
  - Datos del flujo: `src/domain/data/acquisition-flow.ts`
- **Simulador (`/simulador`):**
  - `src/presentation/components/simulator/DemoAccessRequestGate.tsx`
  - `src/presentation/components/simulator/RealAppTour.tsx`
  - `src/presentation/components/simulator/SmartPosMockupFrame.tsx`
  - Datos de pantallas: `src/domain/data/manual-vala-tours.ts`
- **Identidad Visual e Iconografía:**
  - `src/presentation/components/shared/ValaIcons.tsx`
  - `src/presentation/components/shared/ValaBrand.tsx`
  - `src/presentation/components/shared/ValaBoltLottie.tsx`
