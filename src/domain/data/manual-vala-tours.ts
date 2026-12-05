export interface AppTourScreen {
  id: string;
  title: string;
  caption: string;
  actionHint: string;
  imagePath: string;
}

export interface AppTourFlow {
  id: string;
  badge: string;
  title: string;
  shortTitle: string;
  summary: string;
  screens: readonly AppTourScreen[];
}

/**
 * Recorridos guiados construidos 100% sobre las capturas reales de la app Flutter
 * alojadas en public/manual-vala/ (12 módulos completos).
 */
export const REAL_APP_TOUR_FLOWS: readonly AppTourFlow[] = [
  {
    id: "venta-retail",
    badge: "Módulo 09 · Retail",
    title: "Venta Rápida en Mostrador (USD / Bs)",
    shortTitle: "Venta Retail",
    summary:
      "Recorre una venta real paso a paso: inicia la factura, agrega productos por unidad o peso, calcula USD y Bolívares automáticamente y emite el recibo.",
    screens: [
      {
        id: "retail-0",
        title: "Menú principal de VALA POS",
        caption: "Desde el centro de operaciones accedes a Nueva Venta, Inventario, Gastos, Cierre y VALI IA en un toque.",
        actionHint: "Toca para abrir Nueva Venta",
        imagePath: "/manual-vala/09-venta-retail/menu-o-ref-a-venta.png",
      },
      {
        id: "retail-1",
        title: "Iniciar factura en modo En Línea",
        caption: "El modo En Línea permite cobrar rápido en mostrador sin abrir mesas.",
        actionHint: "Toca para seleccionar productos",
        imagePath: "/manual-vala/09-venta-retail/venta-inicira-factura-1.png",
      },
      {
        id: "retail-2",
        title: "Selección de artículos por unidad o peso",
        caption: "Combina productos por unidad y venta a granel (kilo/saco) con actualización inmediata del subtotal.",
        actionHint: "Toca para ir al pago",
        imagePath: "/manual-vala/09-venta-retail/selecionar-articulos-2.png",
      },
      {
        id: "retail-3",
        title: "Resumen multimoneda USD y Bolívares",
        caption: "Visualiza el equivalente automático en Bs junto a propina o descuento antes de registrar el pago.",
        actionHint: "Toca para elegir método de pago",
        imagePath: "/manual-vala/09-venta-retail/pago-3.png",
      },
      {
        id: "retail-4",
        title: "Selección del método de pago",
        caption: "Elige entre efectivo, Pago Móvil, transferencias o tarjeta según los canales configurados en tu negocio.",
        actionHint: "Toca para procesar el pago",
        imagePath: "/manual-vala/09-venta-retail/selecionar-pago3-1.png",
      },
      {
        id: "retail-5",
        title: "Confirmación y totalización",
        caption: "Verifica monto pagado y restante en cero con claridad total en ambas monedas.",
        actionHint: "Toca para ver la factura generada",
        imagePath: "/manual-vala/09-venta-retail/procesar-pago-3-2.png",
      },
      {
        id: "retail-6",
        title: "Factura generada en pantalla",
        caption: "La operación queda registrada con su desglose de ítems y método de cobro.",
        actionHint: "Toca para ver detalle del comprobante",
        imagePath: "/manual-vala/09-venta-retail/factura-4.png",
      },
      {
        id: "retail-7",
        title: "Comprobante digital e impresión",
        caption: "Consulta el detalle completo o entrega el comprobante al cliente al instante.",
        actionHint: "Toca para finalizar el flujo",
        imagePath: "/manual-vala/09-venta-retail/factura-4-1.png",
      },
      {
        id: "retail-8",
        title: "Venta completada",
        caption: "El stock y los acumulados de caja se actualizan automáticamente para el cierre del día.",
        actionHint: "Reiniciar flujo o cambiar de módulo",
        imagePath: "/manual-vala/09-venta-retail/final.png",
      },
    ],
  },
  {
    id: "venta-restaurantes",
    badge: "Módulo 10 · Gastronomía",
    title: "Gestión de Mesas, Comanda y Pago Móvil",
    shortTitle: "Restaurantes",
    summary:
      "Abre cuentas por mesa, agrega o edita platos sobre la marcha, imprime comanda y cobra con Pago Móvil sin perder ningún consumo.",
    screens: [
      {
        id: "rest-1",
        title: "Modo Venta por Mesas",
        caption: "Activa la vista de mesas para atender salón sin mezclar pedidos.",
        actionHint: "Toca para seleccionar una mesa",
        imagePath: "/manual-vala/10-venta-restaurantes/modulo-de-venta-mesa.png",
      },
      {
        id: "rest-2",
        title: "Selección de mesa activa",
        caption: "Identifica rápidamente qué mesas están libres u ocupadas en el salón.",
        actionHint: "Toca para abrir la mesa",
        imagePath: "/manual-vala/10-venta-restaurantes/ante-de-le-dio-por-mesa-ahora-se-seleciona-la-mesa.png",
      },
      {
        id: "rest-3",
        title: "Mesa seleccionada",
        caption: "La orden queda vinculada a la mesa para cargar pedidos de forma progresiva.",
        actionHint: "Toca para agregar artículos",
        imagePath: "/manual-vala/10-venta-restaurantes/mesa-selecionada-2.png",
      },
      {
        id: "rest-4",
        title: "Agregar platos y bebidas a la mesa",
        caption: "Suma ítems de cocina y barra desde el catálogo sin cerrar la cuenta.",
        actionHint: "Toca para editar cantidades",
        imagePath: "/manual-vala/10-venta-restaurantes/agreagra-los-articulos-de-la-mesas.png",
      },
      {
        id: "rest-5",
        title: "Ajustar consumos abiertos",
        caption: "Agrega o retira productos en cualquier momento antes de emitir el cobro.",
        actionHint: "Toca para revisar la mesa",
        imagePath: "/manual-vala/10-venta-restaurantes/agregra-y-quitar-de-la-mesa.png",
      },
      {
        id: "rest-6",
        title: "Vista general y detalle de la cuenta",
        caption: "Consulta el total acumulado de la mesa antes de cerrar el servicio.",
        actionHint: "Toca para ver detalle completo",
        imagePath: "/manual-vala/10-venta-restaurantes/ver-la-mesa.png",
      },
      {
        id: "rest-7",
        title: "Detalle de ítems de la mesa",
        caption: "Desglose claro de cada producto consumido para evitar errores al cobrar.",
        actionHint: "Toca para imprimir comanda",
        imagePath: "/manual-vala/10-venta-restaurantes/ver-detalle-de-la-mesa.png",
      },
      {
        id: "rest-8",
        title: "Impresión de comanda",
        caption: "Si operas con terminal Smart POS, imprime la comanda de inmediato para cocina o barra.",
        actionHint: "Toca para asignar cliente",
        imagePath: "/manual-vala/10-venta-restaurantes/impirmir-comanda-si-tiene-presencia-de-pos.png",
      },
      {
        id: "rest-9",
        title: "Asignación de cliente a la factura",
        caption: "Opcionalmente identifica al cliente para trazabilidad en el comprobante.",
        actionHint: "Toca para pasar a facturación",
        imagePath: "/manual-vala/10-venta-restaurantes/asignar-un-cliente-a-la-factpng.png",
      },
      {
        id: "rest-10",
        title: "Facturación de la mesa",
        caption: "Prepara el cierre de cuenta con propina, descuento y tasa dual USD/Bs.",
        actionHint: "Toca para elegir Pago Móvil",
        imagePath: "/manual-vala/10-venta-restaurantes/facturar1.png",
      },
      {
        id: "rest-11",
        title: "Cobro con Pago Móvil y referencia",
        caption: "Muestra datos/QR y registra el número de referencia y banco de manera ordenada.",
        actionHint: "Toca para ver el recibo Pago Móvil",
        imagePath: "/manual-vala/10-venta-restaurantes/metodo-pago-movil.png",
      },
      {
        id: "rest-12",
        title: "Comprobante por Pago Móvil",
        caption: "El pago queda asociado a la referencia registrada para cuadrar caja al cierre.",
        actionHint: "Toca para cerrar la mesa",
        imagePath: "/manual-vala/10-venta-restaurantes/factura-por-pago-movil.png",
      },
      {
        id: "rest-13",
        title: "Mesa liberada y cobro completado",
        caption: "La mesa vuelve a estar disponible y la venta se suma a tus reportes del día.",
        actionHint: "Reiniciar o explorar Cocina (KDS)",
        imagePath: "/manual-vala/10-venta-restaurantes/final.png",
      },
    ],
  },
  {
    id: "comanda-cocina",
    badge: "Módulo 11 · KDS Cocina",
    title: "Comandas y Pantalla de Cocina (KDS)",
    shortTitle: "Cocina KDS",
    summary:
      "Solo los productos marcados con 'requiere preparación' viajan a cocina, donde el equipo actualiza cada orden paso a paso.",
    screens: [
      {
        id: "kds-1",
        title: "Etiqueta 'Requiere preparación'",
        caption: "Al configurar un producto indicas si debe pasar por cocina o entregarse directo en barra.",
        actionHint: "Toca para abrir el módulo de cocina",
        imagePath: "/manual-vala/11-comanda-cocina/cuando-se-crea-el-producto-se-pone-requiere-preparacion.png",
      },
      {
        id: "kds-2",
        title: "Tablero de cocina en vivo",
        caption: "Cada ítem que requiere preparación aparece ordenado en la pantalla de comandas.",
        actionHint: "Toca para ver nueva orden",
        imagePath: "/manual-vala/11-comanda-cocina/modulo-cocina-cada-ariculo-que-tenga-prepatracion-va-la-cocina.png",
      },
      {
        id: "kds-3",
        title: "Orden recibida en cocina",
        caption: "La comanda llega con los platos exactos y la referencia de la orden.",
        actionHint: "Toca para iniciar preparación",
        imagePath: "/manual-vala/11-comanda-cocina/se-genera-la-orden.png",
      },
      {
        id: "kds-4",
        title: "Cambio de estado: En preparación",
        caption: "Cocina confirma el inicio del plato para que salón y caja sepan el avance.",
        actionHint: "Toca para ver seguimiento",
        imagePath: "/manual-vala/11-comanda-cocina/se-genera-la-orden-1.png",
      },
      {
        id: "kds-5",
        title: "Seguimiento detallado de ítems",
        caption: "Control individual de cada plato en marcha dentro de la comanda.",
        actionHint: "Toca para avanzar",
        imagePath: "/manual-vala/11-comanda-cocina/se-genera-la-orden-1-1.png",
      },
      {
        id: "kds-6",
        title: "Actualización de estatus",
        caption: "Menos interrupciones verbales y menos olvidos en horas pico.",
        actionHint: "Toca para marcar listo",
        imagePath: "/manual-vala/11-comanda-cocina/se-genera-la-orden-1-2.png",
      },
      {
        id: "kds-7",
        title: "Pedido listo para entregar",
        caption: "El equipo visualiza al instante qué comanda está lista para salir a mesa.",
        actionHint: "Toca para completar entrega",
        imagePath: "/manual-vala/11-comanda-cocina/se-genera-la-orden-1-3.png",
      },
      {
        id: "kds-8",
        title: "Comanda completada",
        caption: "Flujo cerrado y coordinado entre salón, cocina y caja.",
        actionHint: "Cambiar a Cierre y Reportes",
        imagePath: "/manual-vala/11-comanda-cocina/se-genera-la-orden-1-4.png",
      },
    ],
  },
  {
    id: "reportes-conciliacion",
    badge: "Módulo 08 · Cierre y Reportes",
    title: "Cierre de Caja, Conciliación y Reportes al Correo",
    shortTitle: "Cierre y Reportes",
    summary:
      "Concilia todo el negocio o por cajero, visualiza indicadores de venta y envía el reporte general directo a tu correo.",
    screens: [
      {
        id: "rep-1",
        title: "Opciones de reportes y caja",
        caption: "Accede al cierre convencional, indicadores comerciales y reportes consolidados.",
        actionHint: "Toca para ver más opciones",
        imagePath: "/manual-vala/08-reportes-conciliacion/menu-opcion-de-reporte.png",
      },
      {
        id: "rep-2",
        title: "Menú de reportes disponibles",
        caption: "Elige el corte que necesitas revisar según fecha, hora o usuario.",
        actionHint: "Toca para abrir Cierre y Conciliación",
        imagePath: "/manual-vala/08-reportes-conciliacion/menu-opcion-de-reporte1.png",
      },
      {
        id: "rep-3",
        title: "Cierre y conciliación (USD y Bs)",
        caption: "Consulta todo el negocio o filtra por cajero con totales en USD, Bolívares, propinas y descuentos.",
        actionHint: "Toca para ver desglose por método",
        imagePath: "/manual-vala/08-reportes-conciliacion/cierre-y-conciliacion-1.png",
      },
      {
        id: "rep-4",
        title: "Desglose detallado de conciliación",
        caption: "Revisa cada método de pago de forma clara para cuadrar la jornada sin estrés.",
        actionHint: "Toca para ver indicadores de venta",
        imagePath: "/manual-vala/08-reportes-conciliacion/cierre-y-conciliacion-1-1.png",
      },
      {
        id: "rep-5",
        title: "Indicadores de venta",
        caption: "Visualiza métricas clave del rendimiento diario de tu comercio.",
        actionHint: "Toca para ver más gráficas",
        imagePath: "/manual-vala/08-reportes-conciliacion/indicadore-de-venta-2.png",
      },
      {
        id: "rep-6",
        title: "Tendencias y comportamiento",
        caption: "Identifica horarios fuertes y productos de mayor rotación.",
        actionHint: "Toca para ver envío al correo",
        imagePath: "/manual-vala/08-reportes-conciliacion/indicadore-de-venta-2-1.png",
      },
      {
        id: "rep-7",
        title: "Reporte general enviado por correo",
        caption: "Recibe el resumen ejecutivo en PDF, desglose en Excel y Top 5 directo en tu bandeja.",
        actionHint: "Explorar Inventario o VALI IA",
        imagePath: "/manual-vala/08-reportes-conciliacion/reporte-general-de-todo-3-se-envia-por-correo.png",
      },
    ],
  },
  {
    id: "inventario",
    badge: "Módulo 04 · Inventario",
    title: "Catálogo, Almacenes, Estanterías y Stock",
    shortTitle: "Inventario",
    summary:
      "Estructura tu inventario paso a paso: categorías, productos por unidad/peso/servicio, almacenes, estanterías y ajustes con historial.",
    screens: [
      {
        id: "inv-1",
        title: "Guía paso a paso de inventario",
        caption: "VALA POS te acompaña desde la primera configuración de tu catálogo.",
        actionHint: "Toca para crear categoría",
        imagePath: "/manual-vala/04-inventario/menu-inven-con-ayuda.png",
      },
      {
        id: "inv-2",
        title: "Paso 1 · Categorías de productos",
        caption: "Organiza tu oferta por familias para cobrar más rápido en caja.",
        actionHint: "Toca para ver subcategorías",
        imagePath: "/manual-vala/04-inventario/paso1-1-categoria.png",
      },
      {
        id: "inv-3",
        title: "Paso 2 · Subcategorías",
        caption: "Agrupa variantes y líneas dentro de cada categoría principal.",
        actionHint: "Toca para crear un producto",
        imagePath: "/manual-vala/04-inventario/paso2-1-subcategoria.png",
      },
      {
        id: "inv-4",
        title: "Paso 3 · Alta de producto o servicio",
        caption: "Configura nombre, tipo de venta (unidad, peso/kilo o servicio) y control de inventario.",
        actionHint: "Toca para definir precio y margen",
        imagePath: "/manual-vala/04-inventario/paso3-1-producto.png",
      },
      {
        id: "inv-5",
        title: "Costos, precios y stock mínimo",
        caption: "Define tu costo, margen y alerta de stock mínimo para no quedarte sin mercancía.",
        actionHint: "Toca para ver catálogo cargado",
        imagePath: "/manual-vala/04-inventario/paso3-2-1-producto.png",
      },
      {
        id: "inv-6",
        title: "Paso 4 · Almacenes",
        caption: "Registra los almacenes físicos donde resguardas tu mercancía.",
        actionHint: "Toca para configurar estanterías",
        imagePath: "/manual-vala/04-inventario/paso4-1-almacen.png",
      },
      {
        id: "inv-7",
        title: "Paso 5 · Estanterías por almacén",
        caption: "Ubica exactamente dónde está cada artículo dentro del almacén.",
        actionHint: "Toca para cargar stock inicial",
        imagePath: "/manual-vala/04-inventario/paso5-1-estante-almacen.png",
      },
      {
        id: "inv-8",
        title: "Paso 6 · Carga de inventario inicial",
        caption: "Registra tus existencias iniciales para empezar a descontar en vivo con cada venta.",
        actionHint: "Toca para ver ajustes e historial",
        imagePath: "/manual-vala/04-inventario/paso6-1-inventario-por-primea-vez.png",
      },
      {
        id: "inv-9",
        title: "Paso 7 · Ajustes e historial de movimientos",
        caption: "Audita entradas, salidas y ajustes de inventario con trazabilidad completa.",
        actionHint: "Explorar Gastos o Configuración",
        imagePath: "/manual-vala/04-inventario/paso7-1-inventario-ajuste-hist-inv.png",
      },
    ],
  },
  {
    id: "gastos",
    badge: "Módulo 06 · Gastos",
    title: "Registro de Gastos en USD / Bs",
    shortTitle: "Gastos",
    summary:
      "Registra salidas de dinero al instante por categoría y mantén claridad entre tus ventas y tu resultado real.",
    screens: [
      {
        id: "gas-1",
        title: "Dashboard de gastos",
        caption: "Visualiza rápidamente los egresos acumulados de tu negocio.",
        actionHint: "Toca para registrar nuevo gasto",
        imagePath: "/manual-vala/06-gastos/dash-1-gatos.png",
      },
      {
        id: "gas-2",
        title: "Formulario de nuevo gasto",
        caption: "Selecciona categoría (insumos, proveedores, servicios, nómina) y monto en USD o Bs.",
        actionHint: "Toca para completar registro",
        imagePath: "/manual-vala/06-gastos/gatos2.png",
      },
      {
        id: "gas-3",
        title: "Detalle y respaldo del egreso",
        caption: "Adjunta foto de la factura o comprobante para evitar dinero sin soporte.",
        actionHint: "Toca para guardar",
        imagePath: "/manual-vala/06-gastos/gatos2-1.png",
      },
      {
        id: "gas-4",
        title: "Historial de gastos registrados",
        caption: "Consulta egresos recientes con fecha, categoría y monto.",
        actionHint: "Toca para ver edición",
        imagePath: "/manual-vala/06-gastos/gatos3.png",
      },
      {
        id: "gas-5",
        title: "Actualización y control",
        caption: "Edita o revisa cualquier egreso manteniendo tus cuentas del día ordenadas.",
        actionHint: "Explorar Facturas o VALI IA",
        imagePath: "/manual-vala/06-gastos/gatos3-2-update.png",
      },
    ],
  },
  {
    id: "facturas",
    badge: "Módulo 07 · Facturas",
    title: "Historial y Trazabilidad de Facturas",
    shortTitle: "Facturas",
    summary:
      "Consulta cualquier operación por fecha o cajero responsable y revisa el detalle completo del comprobante.",
    screens: [
      {
        id: "fac-1",
        title: "Listado histórico de facturas",
        caption: "Todas tus ventas registradas en orden cronológico listas para consulta.",
        actionHint: "Toca para abrir una factura",
        imagePath: "/manual-vala/07-facturas/factura-lista.png",
      },
      {
        id: "fac-2",
        title: "Detalle de comprobante",
        caption: "Revisa productos, moneda, método de pago y montos exactos.",
        actionHint: "Toca para ver filtro por cajero",
        imagePath: "/manual-vala/07-facturas/factura-lista-1.png",
      },
      {
        id: "fac-3",
        title: "Consulta filtrada por cajero",
        caption: "Identifica qué usuario procesó cada venta para mayor control operativo.",
        actionHint: "Toca para ver detalle del cajero",
        imagePath: "/manual-vala/07-facturas/factura-lista-2-por-cajero.png",
      },
      {
        id: "fac-4",
        title: "Resumen por responsable",
        caption: "Trazabilidad clara cuando delegas el cobro a tu equipo.",
        actionHint: "Explorar Configuración o VALI IA",
        imagePath: "/manual-vala/07-facturas/factura-lista-2-1-por-cajero.png",
      },
    ],
  },
  {
    id: "configuracion-negocio",
    badge: "Módulo 05 · Configuración",
    title: "Multibanco, QR Pago Móvil y Cajeros",
    shortTitle: "Configuración",
    summary:
      "Configura tus datos comerciales, cuentas bancarias, QR fijo Suiche 7B, métodos de pago y usuarios cajeros.",
    screens: [
      {
        id: "cfg-1",
        title: "Menú de configuración del negocio",
        caption: "Centraliza datos de tu comercio, cuentas receptoras, métodos de cobro y equipo.",
        actionHint: "Toca para editar datos del comercio",
        imagePath: "/manual-vala/05-configuracion-negocio/menu-0-configuraciones.png",
      },
      {
        id: "cfg-2",
        title: "Datos del negocio",
        caption: "Mantén actualizada la información comercial que aparece en tus comprobantes.",
        actionHint: "Toca para ver cuentas bancarias",
        imagePath: "/manual-vala/05-configuracion-negocio/actulizar-el-negocio1.png",
      },
      {
        id: "cfg-3",
        title: "Cuentas multibanco para recibir pagos",
        caption: "Administra varias entidades bancarias dentro de tu misma operación.",
        actionHint: "Toca para cargar QR Pago Móvil",
        imagePath: "/manual-vala/05-configuracion-negocio/crud-de-cuenta-para-recibir-pagos-2.png",
      },
      {
        id: "cfg-4",
        title: "Configuración de QR fijo (Suiche 7B)",
        caption: "Agrega tu QR para mostrarlo directamente en pantalla al momento de cobrar.",
        actionHint: "Toca para ver métodos de pago",
        imagePath: "/manual-vala/05-configuracion-negocio/en-actualizar-se-puede-agregra-el-qr-fijo-suiche-7b-2-1.png",
      },
      {
        id: "cfg-5",
        title: "Métodos de pago habilitados",
        caption: "Activa los medios de cobro que acepta tu mostrador.",
        actionHint: "Toca para gestionar cajeros",
        imagePath: "/manual-vala/05-configuracion-negocio/crud-metodo-de-pago-4.png",
      },
      {
        id: "cfg-6",
        title: "Gestión multiusuario de cajeros",
        caption: "Crea y actualiza los usuarios de tu equipo para controlar quién opera la app.",
        actionHint: "Toca para ver detalle de cajero",
        imagePath: "/manual-vala/05-configuracion-negocio/cajero-5-1.png",
      },
      {
        id: "cfg-7",
        title: "Edición de usuario cajero",
        caption: "Ajusta datos o accesos del personal en segundos.",
        actionHint: "Explorar VALI IA",
        imagePath: "/manual-vala/05-configuracion-negocio/cajero-5-2-update.png",
      },
    ],
  },
  {
    id: "vali-ia",
    badge: "Módulo 12 · VALI IA",
    title: "Consultas en Lenguaje Natural con VALI IA",
    shortTitle: "VALI IA",
    summary:
      "Pregunta sobre el día a día de tu negocio y obtén respuestas directas basadas en los datos que procesas en VALA POS.",
    screens: [
      {
        id: "ia-1",
        title: "Acceso a VALI IA desde el menú",
        caption: "Abre el asistente integrado directamente desde tu pantalla principal.",
        actionHint: "Toca para abrir el chat con VALI IA",
        imagePath: "/manual-vala/12-vali-ia/menu-0-ref-a-ia.png",
      },
      {
        id: "ia-2",
        title: "Chat operativo con VALI IA",
        caption: "Escribe cualquier consulta sobre ventas, inventario, gastos o movimientos registrados en tu sistema.",
        actionHint: "Toca para ver respuesta en acción",
        imagePath: "/manual-vala/12-vali-ia/chat-con-vali-ia-todo-referente-a-tu-negocio.png",
      },
      {
        id: "ia-3",
        title: "Respuestas directas con tus datos",
        caption: "Información clara de primera mano sin tener que exportar tablas manualmente.",
        actionHint: "Explorar Registro y Onboarding",
        imagePath: "/manual-vala/12-vali-ia/final.png",
      },
    ],
  },
  {
    id: "onboarding",
    badge: "Módulos 01–03 · Inicio",
    title: "Registro, Inicio de Sesión y Onboarding",
    shortTitle: "Registro e Inicio",
    summary:
      "Conoce cómo arranca un comercio desde cero: creación de usuario, inicio de sesión y configuración inicial guiada.",
    screens: [
      {
        id: "onb-1",
        title: "Pantalla de bienvenida VALA POS",
        caption: "Acceso limpio y directo para iniciar sesión o crear una nueva cuenta.",
        actionHint: "Toca para ver registro",
        imagePath: "/manual-vala/01-registro/logon-0.png",
      },
      {
        id: "onb-2",
        title: "Registro de datos personales",
        caption: "Alta guiada en pocos pasos con verificación de seguridad.",
        actionHint: "Toca para avanzar",
        imagePath: "/manual-vala/01-registro/regpersona1.png",
      },
      {
        id: "onb-3",
        title: "Verificación de cuenta",
        caption: "Confirmación segura para proteger el acceso a tu comercio.",
        actionHint: "Toca para iniciar sesión",
        imagePath: "/manual-vala/01-registro/regpersona4.png",
      },
      {
        id: "onb-4",
        title: "Inicio de sesión",
        caption: "Ingresa desde tu Android o Smart POS Newland con tus credenciales.",
        actionHint: "Toca para ver onboarding del comercio",
        imagePath: "/manual-vala/02-login/login1.png",
      },
      {
        id: "onb-5",
        title: "Onboarding del comercio — Paso 1",
        caption: "Configura los datos base y giro de tu negocio en minutos.",
        actionHint: "Toca para avanzar",
        imagePath: "/manual-vala/03-onboarding-comercio/onbordaing1.png",
      },
      {
        id: "onb-6",
        title: "Onboarding del comercio — Canales",
        caption: "Define tu moneda de referencia y cómo cobra tu negocio.",
        actionHint: "Toca para ver comercio listo",
        imagePath: "/manual-vala/03-onboarding-comercio/onbordaing4.png",
      },
      {
        id: "onb-7",
        title: "Comercio listo para operar",
        caption: "Tu negocio queda configurado y listo para registrar ventas y controlar inventario.",
        actionHint: "Volver a Venta Retail",
        imagePath: "/manual-vala/02-login/informacion-de-negocio-completo.png",
      },
    ],
  },
];
