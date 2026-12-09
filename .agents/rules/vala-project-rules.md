---
trigger: always_on
---

# Reglas Operativas y de Repositorio — VALA POS Web (`vala-web`)

Estas reglas aplican de forma permanente en todas las sesiones de trabajo sobre este repositorio.

## 1. Política Estricta de Git y Commits
- **Nunca usar `Co-Authored-By`:** Prohibido incluir trailers `Co-Authored-By:` o cualquier atribución de coautoría de IA/herramientas en los mensajes de commit.
- **Autor verificado del equipo:** Todos los commits deben realizarse exclusivamente con el usuario Git local verificado configurado en la máquina (`git config user.name` y `git config user.email`, actualmente `Gustavo Amarista <zipnegocios@gmail.com>`). Nunca sobrescribir autor/committer con identidades genéricas ni bots.
- **Commits siempre con Summary:** Cada commit debe tener:
  1. Un título claro y conciso (estilo convencional o imperativo).
  2. Una línea en blanco seguida de un bloque `Summary:` (o lista breve) que resuma exactamente qué se cambió y por qué.
- **Push automático a `main` al finalizar:** Siempre después de completar y verificar las tareas solicitadas, hacer commit y `push` a `main` en ambos repositorios asociados (`origin` y `valapos`).

## 2. Política de `.gitignore`
- Mantener el repositorio estrictamente limpio de artefactos no versionables:
  - `node_modules/`, cachés de gestores de paquetes, `.next/`, `out/`, `build/`, `dist/`, `.turbo/`, `coverage/`.
  - Todo lo relacionado con secretos y artefactos de deploy local/plataforma (`.env`, `.env.*` salvo `.env.example`, `.vercel/`, `.easypanel/`, `.wrangler/`, `.open-next/`, `deploy/`, certificados `*.pem`/`*.key`, comprimidos y volúmenes locales).
  - Uploads locales (`/.vala-uploads/`, `/public/uploads/*` salvo `.gitkeep`), logs y carpetas temporales.
  - Binarios Android/Flutter (`*.apk`, `*.aab`, `apk-decompiled/`, `flutter-extract/`) usados en la Fase 2 del simulador.
- Verificar siempre `git status` antes de hacer commit para garantizar que no se cuele ningún archivo de build, deploy o secreto.

## 3. Recorrido Interactivo Privado en Smart POS y Estética Libre de Clichés
- **Acceso privado bajo autorización administrativa:** `/simulador` es un entorno interno. Los visitantes públicos solo ven el formulario de solicitud de demo (`DemoAccessRequestGate`, no indexable en `robots.txt`/`sitemap.xml`) y no pueden ver las capturas reales en línea hasta que un administrador autorice un enlace firmado temporal (`/simulador?access=<token>`, vigente 7 días y revocable) desde `/admin`, o inicien sesión como administrador.
- **Fidelidad nativa:** Cuando está autorizado, `/simulador` renderiza las **capturas reales de la app nativa** (`public/manual-vala/`, 12 módulos / 112 pantallas) dentro de `SmartPosMockupFrame`. **No** volver a mockups genéricos inventados. En **Fase 2**, si se analiza/decompila la APK de Flutter, se enriquecerá manteniendo 100% de fidelidad.
- **Cero emojis, cero `Sparkles`, cero chips genéricos de plantilla IA:** Prohibido usar emojis Unicode, el ícono `Sparkles` o chips redondeados con puntito en encabezados narrativos (patrón típico de "vibe coding"). Usar la iconografía SVG a medida en `src/presentation/components/shared/ValaIcons.tsx`, incluido el logotipo SVG oficial de WhatsApp (`WhatsAppIcon`) en todos los puntos de contacto WhatsApp (en lugar de `MessageCircle`).

## 4. Guardrails Comerciales y de Producto (VALA POS — Solutions Systems 2526 C.A)
- **Prohibido mencionar:** facturación fiscal o integración con el **SENIAT**, *"ERP completo"* como titular, *"arqueo ciego"* / *"auditoría ciega"*, **multicaja** o **multisucursal** como funciones disponibles, testimonios/precios/cifras inventadas, ni promesas absolutas (*"cero fraude"*, *"cero discrepancias"*, *"seguridad absoluta"*, *"control absoluto"*, *"multiplica tus ganancias"*).
- **Ruleta (aclarado):** Forma parte real de la aplicación como característica secundaria promocional/gamificada para clientes; no darle foco protagónico en el copy principal, pero no tratarla como error ni censurarla en capturas reales.
- **Verificado y permitido destacar (confirmado por el equipo):**
  - **Solución 360° de bolsillo (fin del lápiz y papel):** instalable en **Smart POS Newland** (**N950S**, **N750**, **N950K** con especificaciones exactas verificadas) o directamente en **smartphones y tablets Android**.
  - **Pago Móvil con validación automática** compatible con los **bancos asociados al sistema** (el comerciante elige el banco de su preferencia dentro de los asociados, sin depender del capture ni entregar claves bancarias a empleados) + QR en pantalla.
  - **Multiusuario, multibanco** (bancos asociados), una misma empresa en varios dispositivos (sin confundir con multicaja/multisucursal).
  - **Módulo de registro de gastos categorizado:** Servicios, Alquiler, Impuestos, Insumos, Mantenimiento, Nómina, Marketing, Transporte y Otros (con respaldo fotográfico para balances de ingresos y egresos).
  - **Cuentas por cobrar / fiados** ordenados, **alertas de stock bajo y actividad operativa**, inventario (entradas/salidas, depósitos/estanterías, stock mínimo, peso/kilo, servicios, combos), restaurantes (mesas, comandas y chat interno mesonero-cocina) y cierre de caja convencional con reportes al correo.
  - **VALI IA** (nombre oficial): motor de IA integrado que explora la operación registrada en vivo para responder consultas en lenguaje natural a cualquier hora sin llamar al empleado y enviar reportes al correo electrónico.

## 5. Memoria y Handoff del Proyecto (`HANDOFF.md`)
- Leer siempre `HANDOFF.md` al comenzar una nueva fase o tarea relevante para retomar el contexto real del proyecto.
- Actualizar `HANDOFF.md` al cerrar cualquier hito técnico, decisión de producto o cambio de estado (por ejemplo, deploy en EasyPanel, configuración de R2 o inicio de Fase 2 con la APK de Flutter).

## 6. Cadencia de Verificación en Etapa de Construcción (Velocidad)
- Durante iteraciones activas de construcción, **no** ejecutar Playwright E2E ni levantar builds standalone en `localhost` por cada cambio individual.
- Priorizar velocidad de desarrollo: usar verificaciones rápidas locales (`tsc --noEmit` / `eslint` puntual cuando aplique) y apoyarse en el anillo de **GitHub Actions** para las validaciones continuas pesadas.
- Reservar corridas profundas locales (Playwright E2E, auditorías visuales completas y rectificación exhaustiva) únicamente por **volúmenes de hitos** cuando se acumule un bloque importante de avances o cuando el usuario lo indique.
