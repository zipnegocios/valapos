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

## 2. Política de `.gitignore`
- Mantener el repositorio estrictamente limpio de artefactos no versionables:
  - `node_modules/`, cachés de gestores de paquetes, `.next/`, `out/`, `build/`, `dist/`, `.turbo/`, `coverage/`.
  - Todo lo relacionado con secretos y artefactos de deploy local/plataforma (`.env`, `.env.*` salvo `.env.example`, `.vercel/`, `.easypanel/`, `.wrangler/`, `.open-next/`, `deploy/`, certificados `*.pem`/`*.key`, comprimidos y volúmenes locales).
  - Uploads locales (`/.vala-uploads/`, `/public/uploads/*` salvo `.gitkeep`), logs y carpetas temporales.
  - Binarios Android/Flutter (`*.apk`, `*.aab`, `apk-decompiled/`, `flutter-extract/`) usados en la Fase 2 del simulador.
- Verificar siempre `git status` antes de hacer commit para garantizar que no se cuele ningún archivo de build, deploy o secreto.

## 3. Simulador Interactivo en Standby (Fase 2 — Fidelidad APK Flutter)
- El simulador interactivo (`/simulador` y `SimulatorPromoSection`) permanece **en standby** (`NEXT_PUBLIC_ENABLE_SIMULATOR="false"`).
- **No** exponer públicamente mockups genéricos del simulador ni reintroducir enlaces a `/simulador` en la landing hasta completar la **Fase 2**: análisis/decompilación de la APK real de Flutter proporcionada por el usuario para construir un recorrido/preview 100% fiel a la identidad gráfica, tipografía, componentes y flujos reales de la app nativa.

## 4. Guardrails Comerciales y de Producto (VALA POS — Solutions Systems 2526 C.A)
- **Prohibido mencionar:** facturación fiscal o integración con el **SENIAT**, *"ERP completo"* como titular, *"arqueo ciego"* / *"auditoría ciega"*, **multicaja** o **multisucursal** como funciones disponibles, validación bancaria automática en tiempo real de Pago Móvil, testimonios/precios/cifras inventadas, promesas absolutas (*"cero fraude"*, *"cero discrepancias"*, *"seguridad absoluta"*, *"control absoluto"*, *"multiplica tus ganancias"*) o módulos distractores (*"Ruleta"*).
- **Verificado y permitido destacar:**
  - Android (smartphones/tablets) + ecosistema compatible Smart POS Newland (**N950S**, **N750**, **N950K** con especificaciones exactas verificadas).
  - Multibanco, multiusuario, una misma empresa en varios dispositivos (sin confundir con multicaja/multisucursal).
  - Cierre de caja convencional, conciliación, reportes y balances; inventario (entradas/salidas, almacenes/estanterías, stock mínimo, peso/kilo, servicios, combos).
  - Pago Móvil con QR en pantalla + registro ordenado de referencia.
  - **VALI IA:** motor de IA que analiza la información que el usuario procesa en el Smart POS o aplicativo para responder consultas del día a día en lenguaje natural con base en los datos registrados en el sistema.

## 5. Memoria y Handoff del Proyecto (`HANDOFF.md`)
- Leer siempre `HANDOFF.md` al comenzar una nueva fase o tarea relevante para retomar el contexto real del proyecto.
- Actualizar `HANDOFF.md` al cerrar cualquier hito técnico, decisión de producto o cambio de estado (por ejemplo, deploy en EasyPanel, configuración de R2 o inicio de Fase 2 con la APK de Flutter).
