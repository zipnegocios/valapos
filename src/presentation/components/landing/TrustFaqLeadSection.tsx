"use client";

import {
  Building2,
  CheckCircle2,
  ChevronDown,
  Loader2,
  MessageCircle,
  Quote,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  BUSINESS_TYPES,
  BUSINESS_TYPE_LABELS,
  HARDWARE_INTERESTS,
  HARDWARE_INTEREST_LABELS,
  type BusinessType,
  type HardwareInterest,
} from "@/domain/entities/lead";
import type { Testimonial } from "@/domain/entities/testimonial";
import { buildWhatsappUrl } from "@/domain/services/currency";

const FAQ_ITEMS = [
  {
    q: "¿Necesito comprar un terminal Newland obligatorio para empezar con VALA POS?",
    a: "No es obligatorio. Puedes operar VALA POS desde tu smartphone o tablet Android, y si buscas un equipo físico todo-en-uno con lector NFC/contactless y Dual SIM, contamos con ecosistema compatible en terminales Smart POS Newland (N950S, N750 y N950K).",
  },
  {
    q: "¿Cómo funciona el cobro con Pago Móvil y tasa de referencia BCV?",
    a: "VALA POS calcula automáticamente la conversión entre USD y Bolívares usando la tasa de referencia BCV configurada. Para Pago Móvil muestra un código QR en pantalla para tu cliente y te permite registrar de forma ordenada la referencia y el banco en la venta para facilitar tu conciliación diaria.",
  },
  {
    q: "¿Puedo usar VALA POS en varios dispositivos para mi comercio?",
    a: "Sí. Puedes usar VALA POS con múltiples usuarios y en varios dispositivos asociados a una misma empresa, manteniendo trazabilidad de quién registra cada venta, gasto o cierre convencional de caja.",
  },
  {
    q: "¿Cómo funciona el cierre de caja y qué reportes llegan al correo?",
    a: "Al finalizar la jornada realizas el cierre de caja convencional conciliando cada método de pago (efectivo, Pago Móvil, transferencias y tarjetas), impuestos, propinas y usuario responsable. Recibes reportes de cierre, balances generales, resumen ejecutivo en PDF, Excel contable y el Top 5 de productos.",
  },
  {
    q: "¿Qué puede responder VALI IA sobre mi negocio?",
    a: "VALI IA analiza la información operativa que tu comercio procesa en el Smart POS o aplicativo para responder preguntas en lenguaje natural sobre ventas, métodos de pago, inventario o gastos, siempre con base en los datos registrados en el sistema.",
  },
  {
    q: "¿Cómo solicito una demostración personalizada?",
    a: "Puedes escribirnos directo por WhatsApp o completar el formulario aquí mismo con tu nombre, tipo de negocio y número de WhatsApp. Un asesor de Solutions Systems 2526 C.A te contactará para mostrarte el flujo adaptado a tu comercio.",
  },
];

export function TrustFaqLeadSection({
  testimonials,
  whatsappNumber,
  whatsappMessage,
  companyLegalName,
}: {
  testimonials: Testimonial[];
  whatsappNumber: string;
  whatsappMessage: string;
  companyLegalName: string;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Lead form state
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("retail");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [hardwareInterest, setHardwareInterest] =
    useState<HardwareInterest>("por_definir");
  const [message, setMessage] = useState("");

  const [utm, setUtm] = useState<{
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  }>({});

  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: params.get("utm_source") ?? undefined,
      utmMedium: params.get("utm_medium") ?? undefined,
      utmCampaign: params.get("utm_campaign") ?? undefined,
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          businessName: businessName || undefined,
          businessType,
          whatsapp,
          city: city || undefined,
          hardwareInterest,
          message: message || undefined,
          source: "web_landing",
          ...utm,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        const fieldErrors = json?.error?.details?.fieldErrors as
          | Record<string, string[] | undefined>
          | undefined;
        const firstFieldMsg = fieldErrors
          ? Object.values(fieldErrors).flat().find(Boolean)
          : undefined;
        throw new Error(
          firstFieldMsg || json?.error?.message || "No pudimos registrar tu solicitud.",
        );
      }
      setSubmittedLeadId(json.data.id);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Ocurrió un error al enviar. Intenta por WhatsApp.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const directWaHref = buildWhatsappUrl(
    whatsappNumber,
    fullName
      ? `Hola equipo VALA POS, soy ${fullName} (${BUSINESS_TYPE_LABELS[businessType]}). Quiero coordinar una demo.`
      : whatsappMessage,
  );

  return (
    <section
      id="preguntas"
      className="py-16 sm:py-22"
      aria-labelledby="trust-faq-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Backing Banner — Solutions Systems 2526 C.A */}
        <div className="vala-card flex flex-col items-start justify-between gap-5 rounded-[2rem] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)]">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
                Respaldo tecnológico y acompañamiento local
              </p>
              <h2
                id="trust-faq-heading"
                className="mt-1 text-xl font-extrabold text-[var(--vala-indigo)] sm:text-2xl"
              >
                Desarrollado y respaldado por {companyLegalName}
              </h2>
              <p className="mt-1 text-sm text-[var(--vala-muted)]">
                Equipo venezolano enfocado en herramientas prácticas, claras y confiables para el comercio diario.
              </p>
            </div>
          </div>
          <a
            href="#solicitar-demo"
            className="vala-btn-primary inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl px-5 text-sm font-bold"
          >
            Hablar con un asesor
          </a>
        </div>

        {/* Real Verified Testimonials Block (NEVER invented — renders published DB items or honest prepared slot) */}
        {testimonials.length > 0 && (
          <div className="mt-12">
            <h3 className="text-xl font-extrabold text-[var(--vala-indigo)] sm:text-2xl">
              Experiencias de comercios verificados
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="vala-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <Quote className="h-6 w-6 text-[var(--vala-cyan)]" />
                    <p className="mt-3 text-sm leading-relaxed text-[var(--vala-ink)]">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-4 border-t border-[var(--vala-indigo)]/10 pt-3">
                    <p className="text-sm font-extrabold text-[var(--vala-indigo)]">
                      {t.authorName}
                    </p>
                    <p className="text-xs text-[var(--vala-muted)]">
                      {t.businessName} · {t.city}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}

        {/* FAQ + Lead Capture Form Split */}
        <div
          id="solicitar-demo"
          className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
        >
          {/* Left: FAQ Accordion */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full bg-[var(--vala-indigo)]/6 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
              Preguntas frecuentes
            </span>
            <h3 className="mt-3 text-2xl font-extrabold text-[var(--vala-indigo)] sm:text-3xl">
              Respuestas claras antes de dar el paso
            </h3>

            <div className="mt-6 space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-[var(--vala-indigo)]/10 bg-white shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex min-h-[54px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-extrabold text-[var(--vala-indigo)] sm:text-base"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[var(--vala-violet)] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[var(--vala-indigo)]/8 px-5 py-4 text-sm leading-relaxed text-[var(--vala-muted)]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Conversion Lead Form + Direct WhatsApp */}
          <div className="vala-card rounded-[2rem] p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--vala-violet)]/12 text-[var(--vala-violet)]">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-xl font-extrabold text-[var(--vala-indigo)]">
                  Solicita tu demo personalizada
                </h3>
                <p className="text-xs text-[var(--vala-muted)]">
                  Déjanos tus datos y un asesor te escribe por WhatsApp.
                </p>
              </div>
            </div>

            {submittedLeadId ? (
              <div className="animate-vala-pop mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-center gap-2 text-emerald-900">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  <h4 className="text-base font-extrabold">¡Solicitud registrada!</h4>
                </div>
                <p className="mt-2 text-sm text-emerald-900/85">
                  Recibimos tus datos correctamente. Si deseas atención inmediata, puedes abrir el chat directo por WhatsApp ahora mismo.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={directWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vala-btn-primary inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 text-sm font-bold"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Abrir chat en WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedLeadId(null);
                      setFullName("");
                      setBusinessName("");
                      setWhatsapp("");
                      setCity("");
                      setMessage("");
                    }}
                    className="min-h-[46px] rounded-xl border border-emerald-300 bg-white px-4 text-xs font-bold text-emerald-900"
                  >
                    Enviar otra consulta
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Tu nombre *
                    </label>
                    <input
                      id="lead-name"
                      name="fullName"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Carlos Mendoza"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)]/70 px-3.5 text-sm text-[var(--vala-ink)] focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lead-whatsapp"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      WhatsApp *
                    </label>
                    <input
                      id="lead-whatsapp"
                      name="whatsapp"
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="Ej. 0412-5551234"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)]/70 px-3.5 text-sm text-[var(--vala-ink)] focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-business-type"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Tipo de negocio *
                    </label>
                    <select
                      id="lead-business-type"
                      name="businessType"
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)]/70 px-3 text-sm text-[var(--vala-ink)] focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
                    >
                      {BUSINESS_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {BUSINESS_TYPE_LABELS[type]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-hardware"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      ¿Qué opción te interesa?
                    </label>
                    <select
                      id="lead-hardware"
                      name="hardwareInterest"
                      value={hardwareInterest}
                      onChange={(e) =>
                        setHardwareInterest(e.target.value as HardwareInterest)
                      }
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)]/70 px-3 text-sm text-[var(--vala-ink)] focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
                    >
                      {HARDWARE_INTERESTS.map((hw) => (
                        <option key={hw} value={hw}>
                          {HARDWARE_INTEREST_LABELS[hw]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-business-name"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Nombre del comercio (opcional)
                    </label>
                    <input
                      id="lead-business-name"
                      name="businessName"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Ej. Café El Ávila"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)]/70 px-3.5 text-sm text-[var(--vala-ink)] focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lead-city"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Ciudad (opcional)
                    </label>
                    <input
                      id="lead-city"
                      name="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Ej. Caracas, Valencia, Maracaibo"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)]/70 px-3.5 text-sm text-[var(--vala-ink)] focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lead-message"
                    className="block text-xs font-bold text-[var(--vala-indigo)]"
                  >
                    Cuéntanos brevemente tu necesidad (opcional)
                  </label>
                  <textarea
                    id="lead-message"
                    name="message"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ej. Quiero ver cómo manejan cobro USD/Bs e inventario en mostrador"
                    className="mt-1.5 w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)]/70 p-3 text-sm text-[var(--vala-ink)] focus:border-[var(--vala-violet)] focus:bg-white focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="vala-btn-primary inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-extrabold disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Solicitar demostración
                      </>
                    )}
                  </button>
                  <a
                    href={directWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50 px-4 text-sm font-extrabold text-emerald-900 transition-colors hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    Ir directo a WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
