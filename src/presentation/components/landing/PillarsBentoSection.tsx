"use client";

import {
  Banknote,
  Box,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Mail,
  Minus,
  Plus,
  QrCode,
  Receipt,
  RotateCcw,
  Send,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { formatBs, formatUsd, usdToBs } from "@/domain/services/currency";

type ModuleId = "cobro" | "stock" | "cierre";
type InternalStep = 1 | 2 | 3;

interface ModuleMeta {
  id: ModuleId;
  tabLabel: string;
  title: string;
  description: string;
  steps: [string, string, string];
}

const MODULES: ModuleMeta[] = [
  {
    id: "cobro",
    tabLabel: "01 · Cobro en caja",
    title: "De seleccionar el producto a cobrar en segundos",
    description:
      "Arma la cuenta, calcula automático a tasa BCV y cobra con Pago Móvil, punto o efectivo sin usar calculadora aparte.",
    steps: ["1. Seleccionar productos", "2. Elegir pago", "3. Cobrado"],
  },
  {
    id: "stock",
    tabLabel: "02 · Stock, fiados y gastos",
    title: "Inventario vivo, cuentas fiadas y gastos con respaldo",
    description:
      "Cada venta descuenta mercancía al instante. También anotas fiados y registras gastos con foto del recibo para ver tu ganancia real.",
    steps: ["1. Elegir movimiento", "2. Confirmar registro", "3. Balance al día"],
  },
  {
    id: "cierre",
    tabLabel: "03 · Cierre y reportes",
    title: "Cuadre de caja claro y reportes listos en tu correo",
    description:
      "Concilia por método de pago al cerrar el turno y recibe tu resumen en PDF y Excel para llevar las cuentas al día.",
    steps: ["1. Cuadre del turno", "2. Cerrar caja", "3. Reporte enviado"],
  },
];

const CATALOG_ITEMS = [
  { id: "cafe", name: "Café Molido 500g", priceUsd: 6.5, initialQty: 1 },
  { id: "harina", name: "Harina de Maíz 1kg", priceUsd: 1.5, initialQty: 1 },
  { id: "queso", name: "Queso Blanco Duro 0.5kg", priceUsd: 3.2, initialQty: 0 },
] as const;

type PaymentMethod = "Pago Móvil" | "Punto / Tarjeta" | "Efectivo";

const EXPENSE_CATEGORIES = ["Insumos", "Servicios", "Alquiler", "Nómina"] as const;
type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export function PillarsBentoSection({ bcvRate }: { bcvRate: number }) {
  const [activeModule, setActiveModule] = useState<ModuleId>("cobro");
  const [internalStep, setInternalStep] = useState<InternalStep>(1);

  // Module 01 state: Cart & Payment
  const [quantities, setQuantities] = useState<Record<string, number>>({
    cafe: 1,
    harina: 1,
    queso: 0,
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Pago Móvil");

  const cartItemsCount = CATALOG_ITEMS.reduce((acc, item) => acc + (quantities[item.id] ?? 0), 0);
  const cartTotalUsd = CATALOG_ITEMS.reduce(
    (acc, item) => acc + item.priceUsd * (quantities[item.id] ?? 0),
    0
  );

  // Module 02 state: Stock, Fiados & Expenses
  const [movementType, setMovementType] = useState<"stock" | "gasto">("stock");
  const [saleMode, setSaleMode] = useState<"contado" | "fiado">("contado");
  const [stockCount, setStockCount] = useState(14);
  const [fiadoBalanceUsd, setFiadoBalanceUsd] = useState(12.0);
  const [selectedExpenseCat, setSelectedExpenseCat] = useState<ExpenseCategory>("Servicios");
  const [attachReceiptPhoto, setAttachReceiptPhoto] = useState(true);
  const [dailyExpensesUsd, setDailyExpensesUsd] = useState(38.0);

  const currentModule = MODULES.find((m) => m.id === activeModule) ?? MODULES[0];

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setInternalStep(1);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
  };

  const handleResetSale = () => {
    setQuantities({ cafe: 1, harina: 1, queso: 0 });
    setPaymentMethod("Pago Móvil");
    setInternalStep(1);
  };

  const handleApplyMovement = () => {
    if (movementType === "stock") {
      setStockCount((prev) => (prev > 1 ? prev - 1 : 14));
      if (saleMode === "fiado") {
        setFiadoBalanceUsd((prev) => prev + 6.5);
      }
    } else {
      setDailyExpensesUsd((prev) => prev + 18.0);
    }
    setInternalStep(3);
  };

  return (
    <section
      id="funciones"
      className="py-16 sm:py-22"
      aria-labelledby="pillars-heading"
    >
      <div className="w-full px-4 sm:px-6 md:px-0">
        {/* Encabezado centrado */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--vala-violet)]">
            Cómo te alivia el día
          </p>
          <h2
            id="pillars-heading"
            className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-4xl"
          >
            Cobra, controla tu stock y cuadra tu caja sin complicaciones
          </h2>
          <p className="mt-3 text-base text-[var(--vala-muted)]">
            Elige un módulo y prueba paso a paso cómo funciona tu operación diaria dentro de VALA POS.
          </p>
        </div>

        {/* Selector superior de 3 Módulos */}
        <div
          role="tablist"
          aria-label="Módulos operativos de VALA POS"
          className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {MODULES.map((mod) => {
            const active = mod.id === activeModule;
            return (
              <button
                key={mod.id}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`pillar-panel-${mod.id}`}
                onClick={() => handleSelectModule(mod.id)}
                className={
                  active
                    ? "inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[var(--vala-indigo)] px-4 text-xs font-extrabold text-white shadow-lg shadow-[var(--vala-indigo)]/25 sm:px-5 sm:text-sm"
                    : "vala-glass-surface inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 text-xs font-bold text-[var(--vala-indigo)] transition-all hover:bg-white/85 sm:px-5 sm:text-sm"
                }
              >
                {mod.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Escenario principal de 2 columnas */}
        <div
          id={`pillar-panel-${currentModule.id}`}
          role="tabpanel"
          key={currentModule.id}
          className="vala-glass-surface animate-vala-pop mt-6 grid grid-cols-1 items-center gap-8 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-12"
        >
          {/* Columna izquierda: Propuesta de valor + Indicador de 3 pasos */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                {currentModule.tabLabel}
              </span>
              <span className="tabular-nums-strict rounded-full bg-[var(--vala-indigo)]/8 px-3 py-1 text-xs font-bold text-[var(--vala-indigo)]">
                Tasa ref. {formatBs(bcvRate)}
              </span>
            </div>

            <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--vala-indigo)] sm:text-3xl">
              {currentModule.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[var(--vala-muted)] sm:text-base">
              {currentModule.description}
            </p>

            {/* Indicador visual de los 3 pasos internos */}
            <div className="mt-6 space-y-2.5" aria-label="Pasos del flujo">
              {currentModule.steps.map((stepLabel, idx) => {
                const stepNum = (idx + 1) as InternalStep;
                const isCurrent = internalStep === stepNum;
                const isDone = internalStep > stepNum;
                return (
                  <button
                    key={stepLabel}
                    type="button"
                    onClick={() => setInternalStep(stepNum)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-xs font-bold transition-all sm:text-sm ${
                      isCurrent
                        ? "bg-[var(--vala-indigo)] text-white shadow-md"
                        : isDone
                          ? "bg-white/80 text-[var(--vala-indigo)] ring-1 ring-[var(--vala-violet)]/25"
                          : "bg-white/50 text-[var(--vala-muted)] hover:bg-white/75"
                    }`}
                  >
                    <span>{stepLabel}</span>
                    {isDone && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Columna derecha: Flujo interno interactivo de 3 pasos */}
          <div className="lg:col-span-7">
            {activeModule === "cobro" && (
              <div className="vala-glass-subcard rounded-2xl p-5 sm:p-6">
                {internalStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--vala-indigo)]/10 pb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                        Paso 1 · Seleccionar productos
                      </span>
                      <span className="text-xs font-semibold text-[var(--vala-muted)]">
                        {cartItemsCount} {cartItemsCount === 1 ? "artículo" : "artículos"}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {CATALOG_ITEMS.map((item) => {
                        const qty = quantities[item.id] ?? 0;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 rounded-xl bg-white/85 px-3.5 py-2.5 shadow-sm"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[var(--vala-indigo)]">
                                {item.name}
                              </p>
                              <p className="tabular-nums-strict text-xs text-[var(--vala-muted)]">
                                {formatUsd(item.priceUsd)} c/u
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Quitar ${item.name}`}
                                onClick={() => handleUpdateQty(item.id, -1)}
                                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[var(--vala-indigo)]/15 bg-white text-[var(--vala-indigo)] transition-colors hover:bg-[var(--vala-indigo)]/5"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="tabular-nums-strict w-6 text-center text-sm font-extrabold text-[var(--vala-indigo)]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Agregar ${item.name}`}
                                onClick={() => handleUpdateQty(item.id, 1)}
                                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-[var(--vala-indigo)] text-white transition-colors hover:bg-[var(--vala-violet)]"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-col gap-3 rounded-xl bg-[var(--vala-indigo)]/6 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-[var(--vala-muted)]">
                          Total a cobrar
                        </p>
                        <div className="flex items-baseline gap-2.5">
                          <span className="tabular-nums-strict text-2xl font-extrabold text-[var(--vala-indigo)]">
                            {formatUsd(cartTotalUsd)}
                          </span>
                          <span className="tabular-nums-strict text-sm font-bold text-[var(--vala-violet)]">
                            {formatBs(usdToBs(cartTotalUsd, bcvRate))}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={cartTotalUsd <= 0}
                        onClick={() => setInternalStep(2)}
                        className="vala-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Ir a cobrar →
                      </button>
                    </div>
                  </div>
                )}

                {internalStep === 2 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--vala-indigo)]/10 pb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                        Paso 2 · Elegir método de pago
                      </span>
                      <span className="tabular-nums-strict text-sm font-extrabold text-[var(--vala-indigo)]">
                        {formatUsd(cartTotalUsd)} · {formatBs(usdToBs(cartTotalUsd, bcvRate))}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {(
                        [
                          { id: "Pago Móvil", icon: QrCode },
                          { id: "Punto / Tarjeta", icon: CreditCard },
                          { id: "Efectivo", icon: Banknote },
                        ] as const
                      ).map(({ id, icon: PayIcon }) => {
                        const selected = paymentMethod === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setPaymentMethod(id)}
                            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
                              selected
                                ? "bg-[var(--vala-indigo)] text-white shadow-md"
                                : "bg-white/85 text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/15 hover:bg-white"
                            }`}
                          >
                            <PayIcon className="h-4 w-4 shrink-0" />
                            <span>{id}</span>
                          </button>
                        );
                      })}
                    </div>

                    {paymentMethod === "Pago Móvil" && (
                      <div className="flex items-center gap-4 rounded-xl border border-[var(--vala-violet)]/20 bg-white/90 p-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[var(--vala-indigo)] text-white">
                          <QrCode className="h-10 w-10 text-[var(--vala-cyan-bright)]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--vala-violet)]">
                            QR listo en pantalla
                          </p>
                          <p className="tabular-nums-strict text-base font-extrabold text-[var(--vala-indigo)]">
                            {formatBs(usdToBs(cartTotalUsd, bcvRate))}
                          </p>
                          <p className="text-xs text-[var(--vala-muted)]">
                            Validación ágil con bancos asociados
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setInternalStep(1)}
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--vala-indigo)]/20 bg-white px-4 text-xs font-bold text-[var(--vala-indigo)] hover:bg-white/80 sm:text-sm"
                      >
                        ← Editar productos
                      </button>
                      <button
                        type="button"
                        onClick={() => setInternalStep(3)}
                        className="vala-btn-primary inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-extrabold"
                      >
                        Confirmar cobro
                      </button>
                    </div>
                  </div>
                )}

                {internalStep === 3 && (
                  <div className="space-y-4 text-center sm:text-left">
                    <div className="flex flex-col items-center gap-3 rounded-xl bg-emerald-500/12 p-4 sm:flex-row">
                      <CheckCircle2 className="h-9 w-9 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                          Cobro registrado con éxito
                        </p>
                        <p className="text-xs font-semibold text-emerald-700">
                          Inventario descontado automáticamente
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-white/85 p-4 text-left text-xs sm:grid-cols-3">
                      <div>
                        <p className="text-[var(--vala-muted)]">Artículos</p>
                        <p className="font-extrabold text-[var(--vala-indigo)]">{cartItemsCount}</p>
                      </div>
                      <div>
                        <p className="text-[var(--vala-muted)]">Método</p>
                        <p className="font-extrabold text-[var(--vala-indigo)]">{paymentMethod}</p>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-[var(--vala-muted)]">Total pagado</p>
                        <p className="tabular-nums-strict font-extrabold text-[var(--vala-indigo)]">
                          {formatUsd(cartTotalUsd)} · {formatBs(usdToBs(cartTotalUsd, bcvRate))}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleResetSale}
                        className="vala-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-extrabold"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Nueva venta</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeModule === "stock" && (
              <div className="vala-glass-subcard rounded-2xl p-5 sm:p-6">
                {internalStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--vala-indigo)]/10 pb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                        Paso 1 · Elegir movimiento
                      </span>
                      <span className="tabular-nums-strict text-xs font-bold text-[var(--vala-indigo)]">
                        Fiados: {formatUsd(fiadoBalanceUsd)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setMovementType("stock")}
                        className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-extrabold transition-all sm:text-sm ${
                          movementType === "stock"
                            ? "bg-[var(--vala-indigo)] text-white shadow-md"
                            : "bg-white/85 text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/15"
                        }`}
                      >
                        <Box className="h-4 w-4 shrink-0" />
                        <span>Salida de mercancía</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMovementType("gasto")}
                        className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-extrabold transition-all sm:text-sm ${
                          movementType === "gasto"
                            ? "bg-[var(--vala-indigo)] text-white shadow-md"
                            : "bg-white/85 text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/15"
                        }`}
                      >
                        <Receipt className="h-4 w-4 shrink-0" />
                        <span>Registrar gasto</span>
                      </button>
                    </div>

                    {movementType === "stock" ? (
                      <div className="space-y-3 rounded-xl bg-white/85 p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-extrabold text-[var(--vala-indigo)]">
                              Café Molido 500g
                            </p>
                            <p className="text-xs text-[var(--vala-muted)]">Almacén Principal</p>
                          </div>
                          <div className="text-right">
                            <span className="tabular-nums-strict text-xl font-extrabold text-[var(--vala-indigo)]">
                              {stockCount}
                            </span>
                            <p className="text-[11px] font-bold text-[var(--vala-muted)]">
                              DISPONIBLES
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {(["contado", "fiado"] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setSaleMode(mode)}
                              className={`min-h-[40px] rounded-xl text-xs font-bold transition-all ${
                                saleMode === mode
                                  ? "bg-[var(--vala-violet)] text-white"
                                  : "bg-[var(--vala-indigo)]/8 text-[var(--vala-indigo)]"
                              }`}
                            >
                              {mode === "contado" ? "Venta contado" : "Anotar fiado"}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 rounded-xl bg-white/85 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--vala-muted)]">
                            Categoría del gasto
                          </span>
                          <span className="tabular-nums-strict text-base font-extrabold text-[var(--vala-indigo)]">
                            {formatUsd(18)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {EXPENSE_CATEGORIES.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setSelectedExpenseCat(cat)}
                              className={`min-h-[38px] rounded-xl px-2.5 text-xs font-bold transition-all ${
                                selectedExpenseCat === cat
                                  ? "bg-[var(--vala-violet)] text-white"
                                  : "bg-[var(--vala-indigo)]/8 text-[var(--vala-indigo)]"
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                        <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[var(--vala-indigo)]/5 px-3 py-2 text-xs font-bold text-[var(--vala-indigo)]">
                          <span>Adjuntar foto del recibo</span>
                          <input
                            type="checkbox"
                            checked={attachReceiptPhoto}
                            onChange={(e) => setAttachReceiptPhoto(e.target.checked)}
                            className="h-4 w-4 accent-[var(--vala-violet)]"
                          />
                        </label>
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setInternalStep(2)}
                        className="vala-btn-primary inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-extrabold"
                      >
                        Revisar registro →
                      </button>
                    </div>
                  </div>
                )}

                {internalStep === 2 && (
                  <div className="space-y-4">
                    <div className="border-b border-[var(--vala-indigo)]/10 pb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                        Paso 2 · Confirmar registro
                      </span>
                    </div>

                    <div className="rounded-xl bg-white/90 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-[var(--vala-muted)]">
                        Resumen de la operación
                      </p>
                      <p className="mt-1.5 text-base font-extrabold text-[var(--vala-indigo)]">
                        {movementType === "stock"
                          ? `Descontar 1 unidad de Café Molido 500g (${
                              saleMode === "contado" ? "Venta contado" : "Anotar fiado"
                            })`
                          : `Registrar gasto de $18.00 en ${selectedExpenseCat}${
                              attachReceiptPhoto ? " · Foto adjunta" : ""
                            }`}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setInternalStep(1)}
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--vala-indigo)]/20 bg-white px-4 text-xs font-bold text-[var(--vala-indigo)] sm:text-sm"
                      >
                        ← Cambiar
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyMovement}
                        className="vala-btn-primary inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-extrabold"
                      >
                        Aplicar movimiento
                      </button>
                    </div>
                  </div>
                )}

                {internalStep === 3 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-xl bg-emerald-500/12 p-4">
                      <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
                      <div>
                        <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                          Balance actualizado al día
                        </p>
                        {movementType === "stock" ? (
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--vala-muted)]">
                            <span>
                              Stock actual: <strong className="text-[var(--vala-indigo)]">{stockCount} u.</strong>
                            </span>
                            {stockCount <= 5 && (
                              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
                                Stock mínimo
                              </span>
                            )}
                            {saleMode === "fiado" && (
                              <span>
                                · Saldo fiados:{" "}
                                <strong className="text-[var(--vala-indigo)]">
                                  {formatUsd(fiadoBalanceUsd)}
                                </strong>
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="mt-1 text-xs font-semibold text-[var(--vala-muted)]">
                            Egreso de $18.00 en {selectedExpenseCat} descontado de la utilidad del día (
                            {formatUsd(dailyExpensesUsd)} acumulados).
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setInternalStep(1)}
                        className="vala-btn-primary inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-extrabold"
                      >
                        Registrar otro movimiento
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeModule === "cierre" && (
              <div className="vala-liquid-glass rounded-2xl p-5 text-white sm:p-6">
                {internalStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/15 pb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                        Paso 1 · Cuadre del turno
                      </span>
                      <span className="text-xs text-white/75">Turno actual</span>
                    </div>

                    <div className="space-y-2 text-sm">
                      {[
                        { label: "Pago Móvil", amount: 185.0 },
                        { label: "Punto / Tarjeta", amount: 142.5 },
                        { label: "Efectivo", amount: 85.0 },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/8 px-3.5 py-2.5"
                        >
                          <span className="font-medium text-white/90">{row.label}</span>
                          <span className="tabular-nums-strict font-extrabold text-white">
                            {formatUsd(row.amount)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5 rounded-xl bg-white/12 p-4 text-sm">
                      <div className="flex items-center justify-between text-white/80">
                        <span>Total vendido</span>
                        <span className="tabular-nums-strict font-bold">
                          {formatUsd(412.5)} · {formatBs(usdToBs(412.5, bcvRate))}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-rose-300">
                        <span>Gastos del día</span>
                        <span className="tabular-nums-strict font-bold">-{formatUsd(38.0)}</span>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/15 pt-2 text-base font-extrabold text-[var(--vala-cyan-bright)]">
                        <span>Ganancia neta del turno</span>
                        <span className="tabular-nums-strict">{formatUsd(374.5)}</span>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setInternalStep(2)}
                        className="vala-btn-cyan inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-extrabold"
                      >
                        Continuar al cierre →
                      </button>
                    </div>
                  </div>
                )}

                {internalStep === 2 && (
                  <div className="space-y-4">
                    <div className="border-b border-white/15 pb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                        Paso 2 · Confirmar cierre
                      </span>
                    </div>

                    <p className="text-sm text-white/85">
                      Se enviarán 3 respaldos al correo del dueño al cerrar la caja:
                    </p>

                    <div className="space-y-2 text-xs font-semibold sm:text-sm">
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-2.5">
                        <FileText className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                        <span>Resumen_Cierre_Hoy.pdf</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-2.5">
                        <FileSpreadsheet className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                        <span>Movimientos_Contable.xlsx</span>
                      </div>
                      <div className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-2.5">
                        <TrendingUp className="h-4 w-4 shrink-0 text-[var(--vala-cyan-bright)]" />
                        <span>Top_5_Productos.pdf</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setInternalStep(1)}
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-white/25 px-4 text-xs font-bold text-white hover:bg-white/10 sm:text-sm"
                      >
                        ← Volver al cuadre
                      </button>
                      <button
                        type="button"
                        onClick={() => setInternalStep(3)}
                        className="vala-btn-cyan inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-extrabold"
                      >
                        <Send className="h-4 w-4" />
                        <span>Cerrar caja y enviar reporte</span>
                      </button>
                    </div>
                  </div>
                )}

                {internalStep === 3 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-xl bg-emerald-400/15 p-4">
                      <Mail className="h-8 w-8 shrink-0 text-[var(--vala-cyan-bright)]" />
                      <div>
                        <p className="text-base font-extrabold text-white">
                          Reporte enviado al correo
                        </p>
                        <p className="text-xs text-white/80">
                          Cuadre conciliado ({formatUsd(412.5)} · {formatBs(usdToBs(412.5, bcvRate))}) con
                          los 3 archivos adjuntos listos.
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setInternalStep(1)}
                        className="vala-btn-cyan inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-extrabold"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Reiniciar cierre</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
