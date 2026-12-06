# VALA POS — Sitio Web Comercial, Simulador y Dashboard de Leads

Desarrollado y respaldado por **Solutions Systems 2526 C.A**.

Aplicación construida con **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **PostgreSQL + Drizzle ORM**, **Cloudflare R2** (S3 SDK compatible con respaldo local automático) y **Clean Architecture** (`domain` → `application` → `infrastructure` → `presentation`).

## Rutas Principales

- `/` — Sitio web comercial Mobile-First orientado a conversión (10 secciones CRO, widgets interactivos USD/Bs, stock vivo, cierre diario, selector de 5 tipos de negocio, vitrina Newland N950S/N750/N950K, VALI IA y formulario interactivo multipasos de adquisición conectado a PostgreSQL).
- `/simulador` — Recorrido interactivo con las capturas reales de la app Flutter (`public/manual-vala/`, 12 módulos) renderizadas dentro de un mockup realista de Smart POS.
- `/admin` — Panel ligero y escalable para gestionar leads, estados de evaluación bancaria, notas, recaudos en R2, slots visuales del sitio, testimonios reales verificados y configuración comercial.
- `/api/v1/*` — API REST autenticada con `Authorization: Bearer <EXTERNAL_API_KEY>` para integración con plataformas externas de evaluación comercial y aprobación bancaria de terminales POS.

## Desarrollo Local

1. Copia `.env.example` a `.env` y ajusta las variables.
2. Levanta PostgreSQL local (o conecta tu instancia de PostgreSQL):
   ```bash
   docker compose up -d
   ```
3. Genera/aplica el esquema Drizzle y crea el usuario administrador inicial:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Despliegue en Hostinger KVM2 + EasyPanel

El proyecto incluye `output: "standalone"` en `next.config.ts` y un `Dockerfile` multi-etapa con `HEALTHCHECK` sobre `/api/v1/health`.

1. Crea un servicio **PostgreSQL** en EasyPanel y copia su `DATABASE_URL`.
2. Crea un servicio **App** apuntando a este repositorio (Build: **Dockerfile**).
3. Configura las variables de entorno de `.env.example` (incluyendo `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `EXTERNAL_API_KEY`, `R2_*`, `NEXT_PUBLIC_SITE_URL` y `NEXT_PUBLIC_WHATSAPP_NUMBER`).
4. Con `AUTO_DB_BOOTSTRAP="true"` (activo por defecto en `Dockerfile`), al arrancar el contenedor se ejecuta automáticamente `node scripts/db-bootstrap.mjs` de forma idempotente (espera a PostgreSQL, aplica migraciones Drizzle y crea usuario admin, ajustes base y API key externa). También puedes correrlo manualmente cuando necesites:
   ```bash
   node scripts/db-bootstrap.mjs
   ```

## Scripts Disponibles

- `npm run typecheck` — Verificación estricta de tipos TypeScript.
- `npm run lint` — ESLint (Next.js core web vitals + TypeScript).
- `npm run test` — Suite de pruebas unitarias, casos de uso y auditoría automatizada de guardrails de copy.
- `npm run build` — Compilación de producción (`standalone`).
- `npm run db:generate` / `npm run db:migrate` / `npm run db:push` / `npm run db:seed`.
