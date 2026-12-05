"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Boxes,
  CheckCircle2,
  ChefHat,
  CreditCard,
  FileSpreadsheet,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  Receipt,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  buildWhatsappUrl,
  calculateCashCloseSummary,
  formatBs,
  formatUsd,
  roundMoney,
  usdToBs,
  type SalePaymentRecord,
} from "@/domain/services/currency";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";

type SimTab = "pos" | "stock" | "kds" | "close";

interface CatalogItem {
  id: string;
  name: string;
  category: "Unidad" | "Por peso" | "Combo" | "Servicio";
  unitLabel: string;
  priceUsd: number;
  stock: number | null; // null for intangible services
  minStock: number;
  shelf: string;
}

interface CartEntry {
  itemId: string;
  qty: number;
}

interface CompletedSale extends SalePaymentRecord {
  id: string;
  timestamp: string;
  itemsSummary: string;
  reference?: string;
}

interface ExpenseEntry {
  id: string;
  concept: string;
  amountUsd: number;
  hasPhoto: boolean;
  timestamp: string;
}

interface KdsOrder {
  id: string;
  table: string;
  items: string;
  status: "pendiente" | "preparando" | "listo";
}

const INITIAL_CATALOG: CatalogItem[] = [
  {
    id: "cafe-molido",
    name: "Café Molido 500g",
    category: "Unidad",
    unitLabel: "und",
    priceUsd: 6.5,
    stock: 12,
    minStock: 4,
    shelf: "Almacén A · Estante 1",
  },
  {
    id: "combo-burger",
    name: "Combo Burger + Papas + Bebida",
    category: "Combo",
    unitLabel: "combo",
    priceUsd: 9.0,
    stock: 18,
    minStock: 5,
    shelf: "Cocina · Prep",
  },
  {
    id: "queso-kg",
    name: "Queso Blanco Duro (0.5 kg)",
    category: "Por peso",
    unitLabel: "0.5 kg",
    priceUsd: 3.2,
    stock: 9,
    minStock: 3,
    shelf: "Cava Fría · B2",
  },
  {
    id: "papel-limon",
    name: "Papelón con Limón Grande",
    category: "Unidad",
    unitLabel: "und",
    priceUsd: 2.5,
    stock: 20,
    minStock: 6,
    shelf: "Barra · Nevera 1",
  },
  {
    id: "servicio-mantenimiento",
    name: "Servicio Técnico / Diagnóstico",
    category: "Servicio",
    unitLabel: "srv",
    priceUsd: 15.0,
    stock: null,
    minStock: 0,
    shelf: "Servicios",
  },
];

const INITIAL_KDS: KdsOrder[] = [
  {
    id: "KDS-01",
    table: "Mesa 03 · Salón",
    items: "2x Combo Burger + 2x Papelón",
    status: "pendiente",
  },
  {
    id: "KDS-02",
    table: "Mesa 07 · Terraza",
    items: "1x Tequeños x6 + 1x Café Especial",
    status: "preparando",
  },
];

const INITIAL_SALES: CompletedSale[] = [
  {
    id: "V-101",
    method: "efectivo_usd",
    amountUsd: 13.0,
    tipUsd: 0,
    timestamp: "09:18",
    itemsSummary: "2x Café Molido 500g",
  },
  {
    id: "V-102",
    method: "pago_movil",
    amountUsd: 11.5,
    tipUsd: 1.15,
    reference: "442918",
    timestamp: "10:05",
    itemsSummary: "1x Combo Burger + 1x Papelón",
  },
];

const INITIAL_EXPENSES: ExpenseEntry[] = [
  {
    id: "G-01",
    concept: "Bolsa de hielo y servilletas",
    amountUsd: 5.5,
    hasPhoto: true,
    timestamp: "08:45",
  },
];

const METHOD_LABELS: Record<SalePaymentRecord["method"], string> = {
  efectivo_usd: "Efectivo USD",
  pago_movil: "Pago Móvil (Bs)",
  tarjeta: "Tarjeta (Débito/Crédito)",
  transferencia: "Transferencia",
};

export function ValaSimulator({
  defaultBcvRate,
  whatsappNumber,
}: {
  defaultBcvRate: number;
  whatsappNumber: string;
}) {
  const [activeTab, setActiveTab] = useState<SimTab>("pos");
  const [bcvRate, setBcvRate] = useState<number>(defaultBcvRate);
  const [catalog, setCatalog] = useState<CatalogItem[]>(INITIAL_CATALOG);
  const [cart, setCart] = useState<CartEntry[]>([
    { itemId: "combo-burger", qty: 1 },
    { itemId: "papel-limon", qty: 1 },
  ]);

  const [paymentMethod, setPaymentMethod] =
    useState<SalePaymentRecord["method"]>("pago_movil");
  const [reference, setReference] = useState("884120");
  const [includeTip, setIncludeTip] = useState(false);
  const [lastCheckoutBanner, setLastCheckoutBanner] = useState<string | null>(null);

  const [sales, setSales] = useState<CompletedSale[]>(INITIAL_SALES);

  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [expenseConcept, setExpenseConcept] = useState("");
  const [expenseUsd, setExpenseUsd] = useState("");

  const [kdsOrders, setKdsOrders] = useState<KdsOrder[]>(INITIAL_KDS);
  const [valiQuestion, setValiQuestion] = useState<
    "pago_movil" | "stock" | "balance" | "top"
  >("balance");

  const cartDetails = useMemo(() => {
    return cart
      .map((entry) => {
        const item = catalog.find((c) => c.id === entry.itemId);
        if (!item) return null;
        return {
          ...item,
          qty: entry.qty,
          subtotalUsd: roundMoney(item.priceUsd * entry.qty),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, catalog]);

  const cartSubtotalUsd = useMemo(
    () => roundMoney(cartDetails.reduce((sum, item) => sum + item.subtotalUsd, 0)),
    [cartDetails],
  );
  const cartTipUsd = includeTip ? roundMoney(cartSubtotalUsd * 0.1) : 0;
  const cartTotalUsd = roundMoney(cartSubtotalUsd + cartTipUsd);
  const cartTotalBs = usdToBs(cartTotalUsd, bcvRate);

  const summary = useMemo(
    () => calculateCashCloseSummary(sales, expenses, bcvRate),
    [sales, expenses, bcvRate],
  );

  const lowStockItems = useMemo(
    () => catalog.filter((item) => item.stock !== null && item.stock <= item.minStock),
    [catalog],
  );

  const addToCart = (itemId: string) => {
    const item = catalog.find((c) => c.id === itemId);
    if (!item) return;
    if (item.stock !== null && item.stock <= 0) return;

    setLastCheckoutBanner(null);
    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === itemId);
      if (existing) {
        if (item.stock !== null && existing.qty >= item.stock) {
          return prev;
        }
        return prev.map((c) => (c.itemId === itemId ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { itemId, qty: 1 }];
    });
  };

  const changeQty = (itemId: string, delta: number) => {
    const item = catalog.find((c) => c.id === itemId);
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.itemId !== itemId) return c;
          const nextQty = c.qty + delta;
          if (delta > 0 && item && item.stock !== null && nextQty > item.stock) {
            return c;
          }
          return { ...c, qty: nextQty };
        })
        .filter((c) => c.qty > 0),
    );
  };

  const handleCheckout = () => {
    if (cartDetails.length === 0) return;

    // Deduct stock for physical items (conservative: combos decrement their catalog counter)
    setCatalog((prev) =>
      prev.map((item) => {
        const entry = cart.find((c) => c.itemId === item.id);
        if (!entry || item.stock === null) return item;
        return { ...item, stock: Math.max(0, item.stock - entry.qty) };
      }),
    );

    const itemsSummary = cartDetails.map((d) => `${d.qty}x ${d.name}`).join(", ");
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`;

    setSales((prev) => [
      {
        id: `V-${101 + prev.length}`,
        method: paymentMethod,
        amountUsd: cartSubtotalUsd,
        tipUsd: cartTipUsd,
        reference: paymentMethod === "pago_movil" ? reference || "Sin ref" : undefined,
        timestamp: timeStr,
        itemsSummary,
      },
      ...prev,
    ]);

    setLastCheckoutBanner(
      `Venta cobrada por ${formatUsd(cartTotalUsd)} (${formatBs(cartTotalBs)}) en ${METHOD_LABELS[paymentMethod]}. Inventario actualizado.`,
    );
    setCart([]);
    setIncludeTip(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number.parseFloat(expenseUsd);
    if (!expenseConcept.trim() || !Number.isFinite(amount) || amount <= 0) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`;

    setExpenses((prev) => [
      {
        id: `G-0${prev.length + 1}`,
        concept: expenseConcept.trim(),
        amountUsd: roundMoney(amount),
        hasPhoto: true,
        timestamp: timeStr,
      },
      ...prev,
    ]);
    setExpenseConcept("");
    setExpenseUsd("");
  };

  const advanceKds = (orderId: string) => {
    setKdsOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const next =
          o.status === "pendiente"
            ? "preparando"
            : o.status === "preparando"
              ? "listo"
              : "pendiente";
        return { ...o, status: next };
      }),
    );
  };

  const resetDemo = () => {
    setBcvRate(defaultBcvRate);
    setCatalog(INITIAL_CATALOG);
    setCart([
      { itemId: "combo-burger", qty: 1 },
      { itemId: "papel-limon", qty: 1 },
    ]);
    setSales(INITIAL_SALES);
    setExpenses(INITIAL_EXPENSES);
    setKdsOrders(INITIAL_KDS);
    setIncludeTip(false);
    setLastCheckoutBanner(null);
  };

  const valiResponse = useMemo(() => {
    if (valiQuestion === "pago_movil") {
      const pmUsd = summary.byMethodUsd.pago_movil;
      return `En esta sesión simulada registras ${formatUsd(pmUsd)} (${formatBs(usdToBs(pmUsd, bcvRate))}) por Pago Móvil con referencia anotada en el sistema.`;
    }
    if (valiQuestion === "stock") {
      if (lowStockItems.length === 0) {
        return "Todos los productos de tu catálogo simulado están por encima del stock mínimo configurado.";
      }
      return `Detecto ${lowStockItems.length} ítem(s) en alerta de stock mínimo: ${lowStockItems
        .map((i) => `${i.name} (${i.stock} ${i.unitLabel})`)
        .join(", ")}.`;
    }
    if (valiQuestion === "top") {
      return `Llevas ${sales.length} venta(s) procesadas en el turno por ${formatUsd(summary.grossSalesUsd)} bruto. Puedes revisar el desglose completo en tu reporte PDF/Excel de cierre.`;
    }
    return `Tu balance operativo simulado actual es de ${formatUsd(summary.netBalanceUsd)} (${formatBs(summary.netBalanceBs)}): ventas por ${formatUsd(summary.grossSalesUsd)}, propinas por ${formatUsd(summary.totalTipsUsd)} y gastos con recibo por ${formatUsd(summary.totalExpensesUsd)}.`;
  }, [valiQuestion, summary, bcvRate, lowStockItems, sales.length]);

  const waHref = buildWhatsappUrl(
    whatsappNumber,
    "Hola equipo VALA POS, acabo de probar el simulador web y quiero coordinar una demo para mi negocio.",
  );

  return (
    <div className="min-h-screen bg-[var(--vala-canvas)] text-[var(--vala-ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--vala-indigo)]/10 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)] px-3 text-xs font-bold text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/5"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Link>
            <ValaLogo variant="dark" className="hidden sm:inline-flex" />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sim-bcv-rate" className="hidden text-xs font-bold text-[var(--vala-muted)] sm:inline">
              Tasa ref. Bs:
            </label>
            <input
              id="sim-bcv-rate"
              type="number"
              step="0.10"
              min="1"
              value={bcvRate}
              onChange={(e) => {
                const v = Number.parseFloat(e.target.value);
                if (Number.isFinite(v) && v > 0) setBcvRate(v);
              }}
              className="tabular-nums-strict min-h-[44px] w-24 rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-2.5 text-sm font-extrabold text-[var(--vala-indigo)]"
            />
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="vala-btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Solicitar demo</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Intro Strip + Module Switcher */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--vala-violet)]/10 px-3 py-1 text-xs font-extrabold text-[var(--vala-violet)]">
              <Sparkles className="h-3.5 w-3.5" />
              Simulador interactivo en navegador
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[var(--vala-indigo)] sm:text-3xl">
              Experimenta el flujo diario de VALA POS
            </h1>
          </div>
          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-xl border border-[var(--vala-indigo)]/12 bg-white px-3.5 text-xs font-bold text-[var(--vala-indigo)] sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar simulador
          </button>
        </div>

        {/* 4 Module Tabs */}
        <div
          role="tablist"
          aria-label="Módulos del simulador VALA POS"
          className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1"
        >
          {[
            { id: "pos", label: "1. Venta Multimoneda", icon: ShoppingCart },
            { id: "stock", label: "2. Stock y Gastos", icon: Boxes },
            { id: "kds", label: "3. Mesas y Cocina (KDS)", icon: ChefHat },
            { id: "close", label: "4. Cierre y VALI IA", icon: Bot },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls={`sim-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id as SimTab)}
                className={`inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-2xl px-4 text-sm font-extrabold transition-colors ${
                  active
                    ? "bg-[var(--vala-indigo)] text-white shadow-md"
                    : "border border-[var(--vala-indigo)]/12 bg-white text-[var(--vala-indigo)]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? "text-[var(--vala-cyan-bright)]" : "text-[var(--vala-violet)]"}`}
                />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* MODULE 1: POS */}
        {activeTab === "pos" && (
          <div id="sim-panel-pos" role="tabpanel" className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Catalog */}
            <div className="lg:col-span-7">
              <div className="vala-card rounded-[1.75rem] p-5">
                <h2 className="text-base font-extrabold text-[var(--vala-indigo)]">
                  Catálogo de prueba (toca para agregar al cobro)
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {catalog.map((item) => {
                    const outOfStock = item.stock !== null && item.stock <= 0;
                    return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => addToCart(item.id)}
                      className={`flex min-h-[96px] flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                        outOfStock
                          ? "cursor-not-allowed border-rose-200 bg-rose-50/40 opacity-60"
                          : "border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/70 active:scale-[0.98] hover:border-[var(--vala-violet)]/40 hover:bg-white"
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <span className="rounded-lg bg-[var(--vala-indigo)]/8 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[var(--vala-indigo)]">
                          {item.category}
                        </span>
                        <span
                          className={`tabular-nums-strict text-xs font-bold ${
                            outOfStock ? "text-rose-700" : "text-[var(--vala-muted)]"
                          }`}
                        >
                          {item.stock === null
                            ? "Servicio"
                            : outOfStock
                              ? "Agotado"
                              : `Stock: ${item.stock}`}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-extrabold text-[var(--vala-indigo)]">
                        {item.name}
                      </p>
                      <div className="mt-2 flex w-full items-baseline justify-between">
                        <span className="tabular-nums-strict text-base font-extrabold text-[var(--vala-violet)]">
                          {formatUsd(item.priceUsd)}
                        </span>
                        <span className="tabular-nums-strict text-xs font-semibold text-[var(--vala-muted)]">
                          {formatBs(usdToBs(item.priceUsd, bcvRate))}
                        </span>
                      </div>
                    </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Cart + Payment */}
            <div className="lg:col-span-5">
              <div className="vala-card rounded-[1.75rem] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-[var(--vala-indigo)]">
                    Cobro actual
                  </h2>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCart([])}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Limpiar
                    </button>
                  )}
                </div>

                {lastCheckoutBanner && (
                  <div className="animate-vala-pop mt-3 flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{lastCheckoutBanner}</span>
                  </div>
                )}

                {cartDetails.length === 0 ? (
                  <p className="mt-6 rounded-2xl border border-dashed border-[var(--vala-indigo)]/20 p-6 text-center text-sm text-[var(--vala-muted)]">
                    Selecciona productos del catálogo para simular un cobro multimoneda.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {cartDetails.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[var(--vala-canvas)] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--vala-indigo)]">
                            {item.name}
                          </p>
                          <p className="tabular-nums-strict text-xs text-[var(--vala-muted)]">
                            {formatUsd(item.subtotalUsd)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => changeQty(item.id, -1)}
                            aria-label={`Restar ${item.name}`}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/15"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="tabular-nums-strict w-6 text-center text-sm font-extrabold">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeQty(item.id, 1)}
                            disabled={item.stock !== null && item.qty >= item.stock}
                            aria-label={`Sumar ${item.name}`}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[var(--vala-indigo)] ring-1 ring-[var(--vala-indigo)]/15 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tip Toggle */}
                <label className="mt-4 flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)] px-3.5 text-xs font-bold text-[var(--vala-indigo)]">
                  <span>Incluir propina sugerida (10%)</span>
                  <input
                    type="checkbox"
                    checked={includeTip}
                    onChange={(e) => setIncludeTip(e.target.checked)}
                    className="h-4 w-4 accent-[var(--vala-violet)]"
                  />
                </label>

                {/* Payment Methods */}
                <div className="mt-4">
                  <p className="text-xs font-bold text-[var(--vala-muted)]">Método de pago</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(Object.keys(METHOD_LABELS) as SalePaymentRecord["method"][]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`min-h-[44px] rounded-xl px-3 text-xs font-bold ${
                          paymentMethod === m
                            ? "bg-[var(--vala-indigo)] text-white"
                            : "border border-[var(--vala-indigo)]/12 bg-white text-[var(--vala-indigo)]"
                        }`}
                      >
                        {METHOD_LABELS[m]}
                      </button>
                    ))}
                  </div>
                </div>

                {paymentMethod === "pago_movil" && (
                  <div className="mt-3 rounded-xl border border-[var(--vala-cyan)]/40 bg-[var(--vala-canvas)] p-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--vala-indigo)]">
                      <QrCode className="h-4 w-4 text-[var(--vala-violet)]" />
                      <span>QR en pantalla + registro de referencia</span>
                    </div>
                    <input
                      type="text"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="Últimos 6 dígitos de referencia"
                      className="tabular-nums-strict mt-2 min-h-[44px] w-full rounded-lg border border-[var(--vala-indigo)]/15 bg-white px-3 text-xs font-bold text-[var(--vala-indigo)]"
                    />
                  </div>
                )}

                {/* Dual Total */}
                <div className="mt-4 rounded-2xl bg-[var(--vala-indigo)] p-4 text-white">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-white/75">Total a cobrar</span>
                    <span className="tabular-nums-strict text-2xl font-extrabold">
                      {formatUsd(cartTotalUsd)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between text-xs">
                    <span className="text-white/65">Equivalente tasa ref.</span>
                    <span className="tabular-nums-strict font-bold text-[var(--vala-cyan-bright)]">
                      {formatBs(cartTotalBs)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cartDetails.length === 0}
                  onClick={handleCheckout}
                  className="vala-btn-primary mt-4 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold disabled:opacity-50"
                >
                  <CreditCard className="h-4 w-4" />
                  Registrar cobro y descontar stock
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODULE 2: STOCK & EXPENSES */}
        {activeTab === "stock" && (
          <div id="sim-panel-stock" role="tabpanel" className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="vala-card rounded-[1.75rem] p-5 lg:col-span-7">
              <h2 className="text-base font-extrabold text-[var(--vala-indigo)]">
                Inventario vivo por almacén y estantería
              </h2>
              <div className="mt-4 space-y-2.5">
                {catalog.map((item) => {
                  const isLow = item.stock !== null && item.stock <= item.minStock;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/70 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-extrabold text-[var(--vala-indigo)]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[var(--vala-muted)]">
                          {item.shelf} · {item.category}
                        </p>
                      </div>
                      <div className="text-right">
                        {item.stock === null ? (
                          <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[var(--vala-muted)]">
                            Intangible
                          </span>
                        ) : (
                          <span
                            className={`tabular-nums-strict rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                              isLow
                                ? "bg-amber-100 text-amber-900"
                                : "bg-emerald-100 text-emerald-900"
                            }`}
                          >
                            {item.stock} {item.unitLabel} {isLow ? "· Mínimo" : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="vala-card rounded-[1.75rem] p-5 lg:col-span-5">
              <h2 className="text-base font-extrabold text-[var(--vala-indigo)]">
                Registro diario de gastos (con respaldo)
              </h2>
              <form onSubmit={handleAddExpense} className="mt-4 space-y-3">
                <input
                  value={expenseConcept}
                  onChange={(e) => setExpenseConcept(e.target.value)}
                  placeholder="Ej. Compra de empaques o delivery"
                  required
                  className="min-h-[44px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3.5 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.50"
                    min="0.50"
                    value={expenseUsd}
                    onChange={(e) => setExpenseUsd(e.target.value)}
                    placeholder="Monto USD"
                    required
                    className="tabular-nums-strict min-h-[44px] flex-1 rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="vala-btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold"
                  >
                    <Receipt className="h-4 w-4" />
                    Registrar
                  </button>
                </div>
              </form>

              <div className="mt-5 space-y-2.5">
                {expenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between rounded-xl bg-[var(--vala-canvas)] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-[var(--vala-indigo)]">{exp.concept}</p>
                      <p className="text-[var(--vala-muted)]">
                        {exp.timestamp} · Foto factura adjunta
                      </p>
                    </div>
                    <span className="tabular-nums-strict font-extrabold text-rose-700">
                      -{formatUsd(exp.amountUsd)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MODULE 3: KDS */}
        {activeTab === "kds" && (
          <div id="sim-panel-kds" role="tabpanel" className="vala-card mt-6 rounded-[1.75rem] p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-[var(--vala-indigo)]">
              Vista opcional Gastronomía — Mesas y Pantalla de Cocina (KDS)
            </h2>
            <p className="mt-1 text-sm text-[var(--vala-muted)]">
              Toca una comanda para cambiar su estado en tiempo real entre Pendiente, En preparación y Listo para servir.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {kdsOrders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => advanceKds(order.id)}
                  className="rounded-2xl border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)] p-5 text-left transition-all hover:border-[var(--vala-violet)]/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[var(--vala-indigo)]">
                      {order.table}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                        order.status === "listo"
                          ? "bg-emerald-100 text-emerald-900"
                          : order.status === "preparando"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-[var(--vala-violet)]/15 text-[var(--vala-violet)]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-medium text-[var(--vala-ink)]">{order.items}</p>
                  <p className="mt-3 text-xs font-bold text-[var(--vala-violet)]">
                    Toca para avanzar estado →
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MODULE 4: CASH CLOSE + VALI IA */}
        {activeTab === "close" && (
          <div id="sim-panel-close" role="tabpanel" className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Reconciled Cash Close */}
            <div className="vala-card rounded-[1.75rem] p-6 lg:col-span-6">
              <h2 className="text-lg font-extrabold text-[var(--vala-indigo)]">
                Cierre convencional de caja (en vivo)
              </h2>
              <p className="mt-1 text-xs text-[var(--vala-muted)]">
                Conciliado automáticamente con tus ventas y gastos simulados.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[var(--vala-indigo)] p-4 text-white">
                  <p className="text-xs text-white/70">Balance neto del turno</p>
                  <p className="tabular-nums-strict mt-1 text-2xl font-extrabold">
                    {formatUsd(summary.netBalanceUsd)}
                  </p>
                  <p className="tabular-nums-strict text-xs text-[var(--vala-cyan-bright)]">
                    {formatBs(summary.netBalanceBs)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[var(--vala-canvas)] p-4">
                  <p className="text-xs text-[var(--vala-muted)]">Gastos registrados</p>
                  <p className="tabular-nums-strict mt-1 text-2xl font-extrabold text-rose-700">
                    -{formatUsd(summary.totalExpensesUsd)}
                  </p>
                  <p className="tabular-nums-strict text-xs text-[var(--vala-muted)]">
                    Propinas: {formatUsd(summary.totalTipsUsd)}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {(Object.keys(METHOD_LABELS) as SalePaymentRecord["method"][]).map((m) => (
                  <div
                    key={m}
                    className="flex items-center justify-between rounded-xl bg-[var(--vala-canvas)] px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-[var(--vala-ink)]">
                      {METHOD_LABELS[m]}
                    </span>
                    <span className="tabular-nums-strict font-extrabold text-[var(--vala-indigo)]">
                      {formatUsd(summary.byMethodUsd[m])}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-[var(--vala-indigo)]">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--vala-canvas)] px-3 py-1.5">
                  <FileText className="h-3.5 w-3.5 text-rose-600" />
                  PDF ejecutivo al correo
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--vala-canvas)] px-3 py-1.5">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                  Excel contable + Top 5
                </span>
              </div>
            </div>

            {/* VALI IA Live Query */}
            <div className="vala-card-dark flex flex-col justify-between rounded-[1.75rem] p-6 text-white lg:col-span-6">
              <div>
                <div className="flex items-center gap-2 text-[var(--vala-cyan-bright)]">
                  <Bot className="h-6 w-6" />
                  <h2 className="text-lg font-extrabold">Consulta en vivo a VALI IA</h2>
                </div>
                <p className="mt-1.5 text-xs text-white/75">
                  VALI IA interpreta los datos que procesas en tu Smart POS o aplicativo para responder preguntas sobre tu operación diaria.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    { id: "balance", label: "¿Cuál es mi balance actual?" },
                    { id: "pago_movil", label: "¿Cuánto cobré por Pago Móvil?" },
                    { id: "stock", label: "¿Qué falta por reponer?" },
                    { id: "top", label: "Resumen de ventas del turno" },
                  ].map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() =>
                        setValiQuestion(q.id as typeof valiQuestion)
                      }
                      className={`min-h-[44px] rounded-xl px-3 text-xs font-bold ${
                        valiQuestion === q.id
                          ? "bg-[var(--vala-cyan)] text-[#0F0729]"
                          : "bg-white/10 text-white/85 hover:bg-white/20"
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>

                <div
                  key={valiQuestion}
                  className="animate-vala-pop mt-4 rounded-2xl border border-[var(--vala-cyan)]/35 bg-white/10 p-4 text-sm leading-relaxed text-white"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                    Respuesta basada en tu sesión simulada
                  </p>
                  <p className="tabular-nums-strict mt-2">{valiResponse}</p>
                </div>
              </div>

              <div className="mt-6 border-t border-white/12 pt-5">
                <p className="text-xs font-semibold text-white/80">
                  ¿Te gustó el flujo? Lleva VALA POS a tu comercio real:
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vala-btn-cyan inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 text-sm font-extrabold"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Solicitar demo por WhatsApp
                  </a>
                  <Link
                    href="/#solicitar-demo"
                    className="inline-flex min-h-[46px] items-center rounded-xl border border-white/20 px-4 text-xs font-bold text-white hover:bg-white/10"
                  >
                    Dejar mis datos en el formulario
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
