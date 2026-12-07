# HANDOFF — VALA POS Web (`vala-web`)

> **Última actualización:** 2026-12-06
> **Empresa / Respaldo:** Solutions Systems 2526 C.A
> **Responsable / Usuario Git verificado:** Gustavo Amarista (`zipnegocios@gmail.com`)

---

## 1. Estado Actual del Proyecto (MVP Fase 1 Completada)

El proyecto es una aplicación full-stack en **Next.js (App Router, TypeScript, Tailwind CSS)** con **Clean Architecture**, **PostgreSQL + Drizzle ORM** y **Cloudflare R2 (SDK S3 compatible)**, diseñada para operar en un **VPS Hostinger KVM2 con EasyPanel**.

### Lo que ya está construido y verificado
- **Arquitectura Limpia (`src/`):**
  - `src/domain/`: Entidades (`Lead`, `MediaAsset`, `Testimonial`, `SiteSetting`, `AdminUser`), utilidades multimoneda (`USD ↔ Bs`), errores de dominio y puertos (`I*Repository`, `IStorageService`).
  - `src/application/`: DTOs Zod (`publicCreateLeadSchema` estricta contra mass-assignment + schemas de admin/API externa) y casos de uso desacoplados.
  - `src/infrastructure/`: Esquema Drizzle PostgreSQL (`src/infrastructure/db/schema.ts`), migración inicial SQL (`drizzle/`), bootstrap standalone idempotente (`scripts/db-bootstrap.mjs`), adaptador `R2StorageService` + fallback `LocalStorageService` (`.vala-uploads/` servido vía `/api/media/[...key]` y descargas privadas autenticadas), seguridad `scrypt` + sesiones en BD.
  - `src/presentation/` & `src/app/`: Landing comercial Mobile-First, panel `/admin` y API REST `/api/v1/*`.
- **Sitio Web Comercial (`/`):**
  - Activos oficiales de marca integrados (`public/brand/`: `logo-vala.png`, `isotipo-vala.png`, `app-icon-vala.png`, `favicon.png`).
  - **Estética Global Zinc Claro + Frosted / Liquid Glass (Acentos Morados VALA):**
    - Lienzo base zinc claro (`.vala-zinc-glass-canvas`) con halos radiales suaves morado/cian refractados detrás de superficies cristalizadas translúcidas (`.vala-glass-surface`, `.vala-glass-subcard`, `.vala-glass-pill`), mientras los menús de navegación y acentos clave mantienen el contraste elegante del vidrio oscuro morado VALA (`.vala-liquid-glass`, `.vala-dock-popover`).
  - **Navegación Liquid Glass sincronizada en Desktop y Mobile (`src/presentation/components/navigation/`):**
    - **Desktop (`DesktopGlassSidebar.tsx`):** Rail lateral en vidrio esmerilado con **orbe luminoso vertical + hendidura curva SVG líquida en el borde derecho** (misma física de resorte y arrastre que mobile, más scroll-spy), con morphing a panel expandido (`rounded-[28px]`) con buscador, árbol Newland y sub-vista de Contacto (`Formalizar solicitud`, `Solicitar demostración`, `WhatsApp`).
    - **Mobile (`MobileGlassNav.tsx`):** Barra superior zinc traslúcida + **Liquid Glass Bottom Dock de 4 pestañas** (`Inicio`, `Explorar`, `POS`, `Contacto`) con alineación exacta 1:1 del orbe y la muesca SVG en los 4 ítems (sin recorte en `Inicio`), física de resorte/arrastre y **tarjetas Frosted Glass desplegables hacia arriba** (`Contacto` agrupa `Formalizar solicitud`, `Solicitar demostración` y `WhatsApp` sin BCV).
  - **Narrativa Criolla 360°, Layout Full-Width Fluido y Hero Rotatorio Sin Recuadro:**
    - Layout **full-width fluido** en todas las secciones (`md:pl-[104px] md:pr-8 lg:pl-[112px] lg:pr-12 xl:pr-16`) respetando siempre el margen izquierdo del Glass Sidebar flotante y un respiro simétrico al borde derecho.
    - `HeroSection.tsx` presenta la propuesta 360° sin lápiz ni papel con un **único botón de descubrimiento (`Ver cómo resuelve mi día` → `#como-funciona`)**, barra minimalista de 2 ítems (`Smart POS o tu Android` · `Bancos asociados`), y un **escenario rotatorio automático sin recuadro ni recorte rectangular** (Smart POS Newland N950 ↔ Tablet + Smartphone solapados con transparencia real, sombra morada orgánica y dots interactivos debajo, respetando `prefers-reduced-motion`).
    - Orden narrativo optimizado: Hero 360° → Dolores reales (validación automática de Pago Móvil con bancos asociados, fin del lápiz y papel, gastos y fiados) → Eje 1 Tu Comercio (Bodegas y Kioscos, Mini-Boutiques, Restaurantes con chat interno mesonero-cocina, Comida Rápida, Servicios y Libre Actividad) → Eje 2 Cómo te alivia (incluye módulo interactivo de registro de gastos por categorías: Servicios, Alquiler, Impuestos, Insumos, Mantenimiento, Nómina, Marketing, Transporte y Otros) → VALI IA y alertas → Vitrina Hardware Newland (N950S/N750/N950K + bancos asociados) → Filtro de Demo Privada → Preguntas Frecuentes y Solicitud Rápida Multipasos.
  - Renders 3D clay-glass optimizados en `public/visuals/` (`hero-smartpos.jpg`, `newland-n950s.jpg`, `newland-n750.jpg`, `newland-n950k.jpg`), todos conectables y reemplazables en caliente vía R2 desde `/admin`.
  - Secciones activas: Sticky Header, Hero con parallax desacoplado, Caos → Control con slider táctil, 3 Pilares Bento interactivos (conversor `USD ↔ Bs` + QR, simulación de stock `-1` + gasto, animación de cierre/reporte diario), Selector "Camaleón" de 5 giros, Vitrina Newland (**N950S**, **N750**, **N950K** con especificaciones verificadas y hotspots sincronizados), Acentos operativos + **VALI IA**, Confianza/Testimonios reales/FAQ/Formulario de leads a Postgres, Footer y botón flotante inteligente de WhatsApp.
  - **Tasa Oficial BCV diaria automática (DolarAPI):** `DolarApiExchangeRateProvider` (`https://ve.dolarapi.com/v1/dolares/oficial`) + `SyncDailyBcvRateUseCase` actualizan la tasa BCV automáticamente una vez por día calendario (`America/Caracas`), persistiéndola en `site_settings` (PostgreSQL) con caché en memoria, deduplicación concurrente, respaldo ante caídas y botón de sincronización manual en `/admin` (`POST /api/admin/settings/sync-bcv`).
  - Cumplimiento verificado al 100% de guardrails (0 menciones a SENIAT/fiscal, 0 multicaja/multisucursal, 0 arqueo ciego, 0 promesas absolutas, `0px overflow-x`, `>=44px` en todos los objetivos táctiles).
- **Dashboard Ligero de Leads (`/admin`) + API REST Externa (`/api/v1/*`):**
  - Panel de leads paginado y filtrable, notas, adjuntos privados (R2 signed URL / stream local autenticado), exportación CSV filtrada, gestor de medios R2, testimonios y ajustes de sitio (WhatsApp, tasa BCV).
  - API REST con autenticación `Authorization: Bearer <EXTERNAL_API_KEY>`: `GET /api/v1/health`, `GET/POST /api/v1/leads`, `GET/PATCH /api/v1/leads/[id]` con `externalRef`, `externalStatus` y `commercialMetadata` JSON extensible para integración futura con la plataforma comercial / aprobación bancaria de POS.
- **Pipeline CI/CD Corporativo (`.github/workflows/ci.yml`) + Dashboard de Auditorías QA:**
  - **Fix EasyPanel:** `Dockerfile` ahora usa `HEALTHCHECK` dinámico `${PORT:-3000}/api/v1/health` (resuelve el bucle naranja cuando EasyPanel inyecta `PORT=80`), y `env.ts` soporta tanto `R2_PUBLIC_BASE_URL` como `R2_PUBLIC_URL` (limpiando comillas accidentales).
  - **Calidad Corporativa en GitHub Actions:** Ejecuta `qa:repo` (Clean Architecture & activos), `eslint`, `tsc --noEmit`, `vitest` (30/30 + copy guardrails), `npm audit` frente a línea base (`drizzle-orm` parchado a `^0.45.4`), `gitleaks`, `next build` standalone, **Playwright E2E + WCAG 2.1 AA (`@axe-core/playwright`)** en Desktop y Mobile, y **Google Lighthouse PageSpeed (Desktop + Mobile)** (renders 3D optimizados 12× a ~35 KB; peso total de `/` `312 KB`, Desktop `98–100 / 100 / 100 / 100`).
  - **Evidencia y Despliegue:** Consolida el reporte ISO/IEC 25010 (`qa-report.json` + HTML ejecutivo + Lighthouse/Playwright artifacts descargables), lo publica en la rama dedicada `qa-reports` (sin tocar `main`) y dispara automáticamente `secrets.DEPLOYMENT_TRIGGER` en EasyPanel únicamente cuando **todos los Quality Gates están en verde**.
  - **Visualización en `/admin`:** Nueva pestaña **"Calidad & Auditorías QA"** (`QaAuditDashboard.tsx`) + vista ejecutiva imprimible a PDF en `/admin/calidad`, con gauges radiales SVG, gráficas Core Web Vitals, matriz metodológica (*qué se midió / cómo se midió / umbral / resultado*), tablas WCAG/Seguridad y descarga directa de JSON y Artifacts de GitHub Actions.
- **Pruebas y Calidad:**
  - `npm run typecheck`, `npm run lint`, `npm run test` (22/22 tests en Vitest, incluyendo auditoría automática de copy guardrails) y `npm run build` (`standalone`) validados en verde.
  - Validación E2E realizada contra PostgreSQL 18.4 live y Chrome headless en `375×812` y `1440×900`.

---

## 2. Nuevos Módulos Implementados y Evolución a Fase 2

### A. Recorrido Interactivo Privado en Mockup Smart POS (`/simulador`) + Iconografía SVG Propia
- **Acceso interno bajo autorización administrativa:** `/simulador` dejó de ser público y ahora está bloqueado por defecto mediante `DemoAccessRequestGate` (formulario de solicitud de demo que registra leads con `source: "web_demo_request"` y `demoAccessRequested: true`, además excluido de `robots.txt` y `sitemap.xml`).
- **Autorización y revocación desde `/admin`:** Un administrador autenticado puede acceder directamente a `/simulador` y, dentro de cada lead en `/admin`, generar un enlace privado firmado HMAC-SHA256 vigente por 7 días (`POST /api/admin/leads/[id]/demo-access`), copiarlo o enviarlo por WhatsApp, y revocarlo en cualquier momento (`DELETE /api/admin/leads/[id]/demo-access`).
- **Fidelidad nativa (cuando autorizado):** `RealAppTour.tsx` + `SmartPosMockupFrame.tsx` + `src/domain/data/manual-vala-tours.ts` muestran las **112 capturas reales de la app Flutter** (`public/manual-vala/`). `SimulatorPromoSection.tsx` ya no expone capturas internas de forma pública y presenta una invitación limpia al entorno privado.
- **Cero emojis, cero `Sparkles` y cero chips genéricos de IA:** Se eliminaron todos los íconos `Sparkles`, chips redondeados tipo "vibe coding" en narrativas iniciales y `MessageCircle` genéricos, sustituidos por iconografía SVG a medida en `src/presentation/components/shared/ValaIcons.tsx` (`WhatsAppIcon` oficial, `ValaBoltIcon`, `SmartPosDeviceIcon`, `ValiNodeIcon`, `DemoLockIcon`), protegido por tests automáticos en `tests/guardrails-copy.test.ts`.
- **Ruleta (aclarado):** Confirmado por el equipo que la Ruleta sí forma parte real de la app (dinámica promocional/secundaria); no se censura en las capturas reales ni se le da protagonismo comercial en el copy base.
- **Fase 2 posterior (APK Flutter):** Si se requiere avanzar más allá de las transiciones con capturas estáticas, se podrá decompilar/inspeccionar la APK real (`*.apk` y `apk-decompiled/` permanecen ignorados en `.gitignore`).

### B. Formulario Interactivo Multipasos de Adquisición (`AcquisitionWizard`) — **ACTIVO (EVOLUCIONABLE)**
- **Diseño orientado a configuración (`src/domain/data/acquisition-flow.ts`):** Permite agregar bancos, modelos por banco o pasos adicionales editando únicamente la configuración de dominio.
- **Flujo condicional actual:**
  1. *¿Quieres trabajar con VALA POS dentro de un punto de venta?*
     - **Sí (Smart POS)** → Paso 2: Selección de banco (**Mercantil**, **Provincial**) → Paso 3: Selección de modelo **Newland** (**N950S**, **N750**, **N950K**) → Paso 4: Teléfono/WhatsApp (+ nombre opcional).
     - **No (Tablet o teléfono Android)** → Salta banco y modelo → Paso final: Teléfono/WhatsApp (+ nombre opcional).
  2. **Integración completa:** Embebido en `#solicitar-demo` (`TrustFaqLeadSection.tsx`) y disponible como modal interactivo global (`AcquisitionModalProvider`) desde los CTAs principales de Header, Hero, Vitrina Hardware y `/simulador`.
  3. **Persistencia segura:** `CreateLeadUseCase.executePublic()` guarda los leads en PostgreSQL mapeando `hardwareInterest` y `commercialMetadata.acquisition` sin abrir mass-assignment, visible como tarjeta destacada en `/admin` y expuesto automáticamente en `GET /api/v1/leads`.

---

## 3. Pendientes Inmediatos (Despliegue y Producción)

1. **Despliegue en Hostinger KVM2 + EasyPanel (`https://github.com/zipnegocios/valaweb.git`):**
   - Repositorio conectado a `origin` (`https://github.com/zipnegocios/valaweb.git`, rama `main`).
   - Configurar servicio PostgreSQL y servicio App (Build: **Dockerfile**, puerto `3000`) en EasyPanel apuntando a `zipnegocios/valaweb` rama `main`.
   - Cargar variables de producción basadas en `.env.example` (`DATABASE_URL`, `SESSION_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `EXTERNAL_API_KEY`, `R2_*`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`).
   - El contenedor ejecuta automáticamente `node scripts/db-bootstrap.mjs` al iniciar (`AUTO_DB_BOOTSTRAP="true"`, con reintentos de conexión a PostgreSQL e idempotencia total).
   - Confirmar `GET /api/v1/health` (`database: "connected"`, `storageProvider: "r2"`).
2. **Smoke test real de Cloudflare R2:**
   - Subir y restablecer un activo de prueba en `/admin` (pestaña Medios R2).
   - Subir y descargar un adjunto privado de prueba en un lead para confirmar la redirección a URL prefirmada de R2.
3. **Endurecimiento previo a tráfico pago (Ads):**
   - Agregar rate limiting en EasyPanel/Cloudflare o Cloudflare Turnstile en `POST /api/leads`.
   - Definir flujo definitivo de estados comerciales externos (`externalStatus`) al conectar la plataforma de evaluación/aprobación bancaria.

---

## 4. Comandos Clave de Desarrollo y Operación

```bash
# Levantar PostgreSQL local (opcional)
docker compose up -d

# Verificar tipos, lint y pruebas
npm run typecheck
npm run lint
npm run test

# Migraciones + seed inicial (local o dentro del contenedor standalone)
node scripts/db-bootstrap.mjs

# Build de producción (standalone)
npm run build
```

---

## 5. Política de Repositorio (Resumen)
- **Commits:** Exclusivamente bajo el usuario Git local verificado (`Gustavo Amarista <zipnegocios@gmail.com>`), **sin `Co-Authored-By`**, y siempre con bloque `Summary:`.
- **Ignores:** Todo lo relacionado con `node_modules`, `.next`, builds, secretos (`.env*`), artefactos de deploy, `.vala-uploads/`, logs y archivos APK/decompilaciones se mantiene excluido en `.gitignore`.
