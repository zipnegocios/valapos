# VALA POS — Sitio Web Comercial, Simulador y Dashboard de Leads

Desarrollado y respaldado por **Solutions Systems 2526 C.A**.

Aplicación construida con **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **PostgreSQL + Drizzle ORM**, **Cloudflare R2** (S3 SDK compatible con respaldo local automático) y **Clean Architecture** (`domain` → `application` → `infrastructure` → `presentation`).

## Rutas Principales

- `/` — Sitio web comercial Mobile-First orientado a conversión (10 secciones CRO, widgets interactivos USD/Bs, stock vivo, cierre diario, selector de 5 tipos de negocio, vitrina Newland N950S/N750/N950K, VALI IA y formulario conectado a PostgreSQL).
- `/simulador` — Simulador interactivo nativo en navegador (Venta multimoneda, Stock y gastos, Mesas/KDS y Cierre convencional + VALI IA).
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
3. Configura las variables de entorno de `.env.example` (incluyendo `DATABASE_URL`, `SESSION_SECRET`, `EXTERNAL_API_KEY`, `R2_*` y `NEXT_PUBLIC_WHATSAPP_NUMBER`).
4. Al desplegar por primera vez, ejecuta desde la consola del contenedor (o como comando inicial idempotente):
   ```bash
   node scripts/db-bootstrap.mjs
   ```
   Este script es compatible con la imagen `standalone` de producción (sin devDependencies), aplica las migraciones SQL de Drizzle y crea el usuario administrador, ajustes base y API key externa de forma idempotente.

## Scripts Disponibles

- `npm run typecheck` — Verificación estricta de tipos TypeScript.
- `npm run lint` — ESLint (Next.js core web vitals + TypeScript).
- `npm run test` — Suite de pruebas unitarias, casos de uso y auditoría automatizada de guardrails de copy.
- `npm run build` — Compilación de producción (`standalone`).
- `npm run db:generate` / `npm run db:migrate` / `npm run db:push` / `npm run db:seed`.
