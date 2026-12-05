"use client";

import { ChevronDown, MessageCircle, Quote, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { Testimonial } from "@/domain/entities/testimonial";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { useAcquisitionModal } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { AcquisitionWizard } from "@/presentation/components/acquisition/AcquisitionWizard";

const FAQ_ITEMS = [
  {
    q: "¿Necesito comprar un terminal Newland obligatorio para empezar con VALA POS?",
    a: "No es obligatorio. Puedes operar VALA POS desde tu smartphone o tablet Android, y si prefieres un punto de venta físico todo-en-uno con lector NFC/contactless y Dual SIM, contamos con ecosistema compatible en terminales Smart POS Newland (N950S, N750 y N950K).",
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
    q: "¿Cómo solicito VALA POS para mi comercio?",
    a: "Solo responde las preguntas rápidas aquí al lado indicando si prefieres punto de venta (con Mercantil o Provincial y el modelo Newland) o tablet/teléfono Android, deja tu teléfono y un asesor de Solutions Systems 2526 C.A te contactará de inmediato.",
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
  const modal = useAcquisitionModal();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const directWaHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);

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
          <button
            type="button"
            onClick={() => modal?.openAcquisitionModal({ source: "web_landing" })}
            className="vala-btn-primary inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl px-5 text-sm font-bold"
          >
            Empezar ahora
          </button>
        </div>

        {/* Real Verified Testimonials Block (NEVER invented — renders published DB items only) */}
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

        {/* FAQ + Interactive Multi-Step Acquisition Wizard Split */}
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

          {/* Right: Interactive Multi-Step Acquisition Wizard + Direct WhatsApp */}
          <div className="lg:col-span-6">
            <div className="rounded-[2.15rem] bg-gradient-to-br from-[var(--vala-indigo)] via-[#23125A] to-[#121D3D] p-3 shadow-[0_28px_70px_-24px_rgba(27,14,68,0.45)] sm:p-4">
              <div className="mb-3 px-2 pt-1 text-white">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-cyan-bright)]">
                  Solicitud rápida · 30 segundos
                </p>
                <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
                  ¿Listo para trabajar con VALA POS?
                </h3>
              </div>

              <AcquisitionWizard
                whatsappNumber={whatsappNumber}
                source="web_acquisition_wizard"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs text-white/80">
                <span>¿Prefieres conversar directamente con un asesor?</span>
                <a
                  href={directWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white/10 px-3.5 font-extrabold text-[var(--vala-cyan-bright)] transition-colors hover:bg-white/18"
                >
                  <MessageCircle className="h-4 w-4" />
                  Ir directo a WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
