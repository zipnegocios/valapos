# HANDOFF — VALA POS Web (`vala-web`)

> **Última actualización:** 2026-12-05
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
  - Renders 3D clay-glass optimizados en `public/visuals/` (`hero-smartpos.jpg`, `newland-n950s.jpg`, `newland-n750.jpg`, `newland-n950k.jpg`), todos conectables y reemplazables en caliente vía R2 desde `/admin`.
  - Secciones activas: Sticky Header, Hero con parallax desacoplado, Caos → Control con slider táctil, 3 Pilares Bento interactivos (conversor `USD ↔ Bs` + QR, simulación de stock `-1` + gasto, animación de cierre/reporte diario), Selector "Camaleón" de 5 giros, Vitrina Newland (**N950S**, **N750**, **N950K** con especificaciones verificadas y hotspots sincronizados), Acentos operativos + **VALI IA**, Confianza/Testimonios reales/FAQ/Formulario de leads a Postgres, Footer y botón flotante inteligente de WhatsApp.
  - Cumplimiento verificado al 100% de guardrails (0 menciones a SENIAT/fiscal, 0 multicaja/multisucursal, 0 arqueo ciego, 0 promesas absolutas, `0px overflow-x`, `>=44px` en todos los objetivos táctiles).
- **Dashboard Ligero de Leads (`/admin`) + API REST Externa (`/api/v1/*`):**
  - Panel de leads paginado y filtrable, notas, adjuntos privados (R2 signed URL / stream local autenticado), exportación CSV filtrada, gestor de medios R2, testimonios y ajustes de sitio (WhatsApp, tasa BCV).
  - API REST con autenticación `Authorization: Bearer <EXTERNAL_API_KEY>`: `GET /api/v1/health`, `GET/POST /api/v1/leads`, `GET/PATCH /api/v1/leads/[id]` con `externalRef`, `externalStatus` y `commercialMetadata` JSON extensible para integración futura con la plataforma comercial / aprobación bancaria de POS.
- **Pruebas y Calidad:**
  - `npm run typecheck`, `npm run lint`, `npm run test` (22/22 tests en Vitest, incluyendo auditoría automática de copy guardrails) y `npm run build` (`standalone`) validados en verde.
  - Validación E2E realizada contra PostgreSQL 18.4 live y Chrome headless en `375×812` y `1440×900`.

---

## 2. Elementos en Standby / Fase 2

### Simulador Interactivo (`/simulador`) — **EN TRANSICIÓN CON CAPTURAS REALES (`public/manual-vala/`)**
- **Contexto:** Mientras avanzamos hacia el análisis/decompilación de la APK de Flutter, el equipo incorporó la biblioteca de **112 capturas reales de la app** en `public/manual-vala/` (12 módulos normalizados e indexados en `docs/manual-vala-manifest.json`).
- **Estrategia acordada:** Construir un recorrido interactivo con transiciones y saltos de pantalla sobre las capturas estáticas reales de la app (100% fiel a la identidad nativa de Flutter), manteniendo el flag `NEXT_PUBLIC_ENABLE_SIMULATOR="false"` hasta ensamblar y validar esa versión.
- **Nota de guardrail detectada al inspeccionar capturas:** Las capturas de pantalla inicial (`isMenuRef: true`, ej. `menu-o-ref-a-venta.png`) incluyen el mosaico interno *"RULETA DE CASTIGO"*; al construir el recorrido público de pantallas debemos arrancar directamente en pantallas operativas limpias (o enmascarar/excluir esas pantallas del flujo público).
- **Módulos disponibles en `public/manual-vala/`:**
  1. `01-registro` (5) · 2. `02-login` (3) · 3. `03-onboarding-comercio` (6) · 4. `04-inventario` (29) · 5. `05-configuracion-negocio` (12) · 6. `06-gastos` (8) · 7. `07-facturas` (6) · 8. `08-reportes-conciliacion` (8) · 9. `09-venta-retail` (9) · 10. `10-venta-restaurantes` (14) · 11. `11-comanda-cocina` (9) · 12. `12-vali-ia` (3).
- **Fase 2 posterior (APK Flutter):** Si se requiere profundizar más allá del recorrido con capturas estáticas, se podrá decompilar/inspeccionar la APK real (`*.apk` y `apk-decompiled/` permanecen ignorados en `.gitignore`).

---

## 3. Pendientes Inmediatos (Despliegue y Producción)

1. **Despliegue en Hostinger KVM2 + EasyPanel:**
   - Configurar servicio PostgreSQL y servicio App (desde `Dockerfile`) en EasyPanel.
   - Cargar variables de producción basadas en `.env.example` (`DATABASE_URL`, `SESSION_SECRET`, `ADMIN_SEED_*`, `EXTERNAL_API_KEY`, `R2_*`, `NEXT_PUBLIC_WHATSAPP_NUMBER`).
   - Ejecutar `node scripts/db-bootstrap.mjs` en la consola del contenedor tras el primer despliegue.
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
