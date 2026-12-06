"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import {
  BUSINESS_TYPES,
  BUSINESS_TYPE_LABELS,
  type BusinessType,
} from "@/domain/entities/lead";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";
import {
  DemoLockIcon,
  SmartPosDeviceIcon,
  WhatsAppIcon,
} from "@/presentation/components/shared/ValaIcons";

export function DemoAccessRequestGate({
  whatsappNumber,
  invalidOrExpiredToken = false,
}: {
  whatsappNumber: string;
  invalidOrExpiredToken?: boolean;
}) {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("retail");
  const [whatsapp, setWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          businessName: businessName.trim() || undefined,
          businessType,
          whatsapp: whatsapp.trim(),
          demoAccessRequested: true,
          source: "web_demo_request",
          message: "Solicitud de autorización para acceder al recorrido interactivo en Smart POS.",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        const fieldErrors = json?.error?.details?.fieldErrors as
          | Record<string, string[] | undefined>
          | undefined;
        const firstField = fieldErrors
          ? Object.values(fieldErrors).flat().find(Boolean)
          : null;
        setErrorMsg(
          firstField ||
            json?.error?.message ||
            "No pudimos registrar tu solicitud de demo. Verifica los datos.",
        );
        return;
      }

      setSubmittedId(String(json?.data?.id ?? ""));
    } catch {
      setErrorMsg("Error de conexión. Puedes solicitar tu acceso directo por WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const waHref = buildWhatsappUrl(
    whatsappNumber,
    fullName.trim()
      ? `Hola equipo VALA POS, soy ${fullName.trim()}${businessName.trim() ? ` (${businessName.trim()})` : ""}. Solicito autorización para ver la demo interactiva en Smart POS.`
      : "Hola equipo VALA POS, solicito autorización para ver la demo interactiva en Smart POS.",
  );

  return (
    <div className="min-h-screen bg-[var(--vala-canvas)] text-[var(--vala-ink)]">
      <header className="border-b border-[var(--vala-indigo)]/10 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)] px-3.5 text-xs font-bold text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/6"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
          <ValaLogo variant="dark" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Context Column */}
          <div className="lg:col-span-5">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)]">
              <DemoLockIcon className="h-6 w-6" />
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[var(--vala-indigo)]">
              Solicita acceso a la demo en Smart POS
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[var(--vala-muted)] sm:text-base">
              El recorrido interactivo de pantallas reales de <strong className="font-semibold text-[var(--vala-indigo)]">VALA POS</strong> es un entorno privado habilitado por un asesor administrativo de Solutions Systems 2526 C.A.
            </p>

            {invalidOrExpiredToken && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-950"
              >
                El enlace de acceso ingresado expiró o no está autorizado. Solicita una nueva autorización aquí para recibir un enlace vigente.
              </div>
            )}

            <div className="mt-6 space-y-3 border-t border-[var(--vala-indigo)]/10 pt-5 text-sm text-[var(--vala-ink)]/85">
              <div className="flex items-start gap-3">
                <SmartPosDeviceIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vala-violet)]" />
                <span>Recorrido paso a paso por los 12 módulos reales de la aplicación nativa.</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vala-indigo)]" />
                <span>Un asesor valida tu solicitud y te envía tu enlace personal habilitado por WhatsApp.</span>
              </div>
            </div>
          </div>

          {/* Right Demo Request Form */}
          <div className="vala-card rounded-[2rem] p-6 sm:p-8 lg:col-span-7">
            {submittedId ? (
              <div className="py-4 text-center">
                <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold text-[var(--vala-indigo)]">
                  Solicitud de demo registrada
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[var(--vala-muted)]">
                  Nuestro equipo administrativo revisará tu solicitud y habilitará tu enlace de acceso al recorrido Smart POS. Si deseas agilizar la autorización, escríbenos directo por WhatsApp:
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-6 text-sm font-extrabold text-[#0A2916] shadow-md transition-colors hover:bg-[#1EBE5D]"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    Solicitar autorización por WhatsApp
                  </a>
                  <Link
                    href="/"
                    className="inline-flex min-h-[50px] items-center justify-center rounded-2xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-5 text-sm font-bold text-[var(--vala-indigo)]"
                  >
                    Volver al sitio
                  </Link>
                </div>

                <p className="mt-4 text-xs text-[var(--vala-muted)]">
                  Referencia: {submittedId.slice(0, 8)}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[var(--vala-indigo)]">
                    Formulario de solicitud de demo
                  </h2>
                  <p className="mt-1 text-xs text-[var(--vala-muted)]">
                    Completa estos datos para autorizar tu acceso al recorrido guiado.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="demo-fullname"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Nombre y apellido *
                    </label>
                    <input
                      id="demo-fullname"
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Carlos Mendoza"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/18 bg-[var(--vala-canvas)] px-3.5 text-sm text-[var(--vala-indigo)] outline-none focus:border-[var(--vala-violet)] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="demo-whatsapp"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      id="demo-whatsapp"
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="Ej. 0412-1234567"
                      className="tabular-nums-strict mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/18 bg-[var(--vala-canvas)] px-3.5 text-sm text-[var(--vala-indigo)] outline-none focus:border-[var(--vala-violet)] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="demo-business"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Nombre del comercio (opcional)
                    </label>
                    <input
                      id="demo-business"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Ej. Café Central"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3.5 text-sm text-[var(--vala-indigo)] outline-none focus:border-[var(--vala-violet)] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="demo-type"
                      className="block text-xs font-bold text-[var(--vala-indigo)]"
                    >
                      Tipo de negocio *
                    </label>
                    <select
                      id="demo-type"
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-sm text-[var(--vala-indigo)] outline-none focus:border-[var(--vala-violet)] focus:bg-white"
                    >
                      {BUSINESS_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {BUSINESS_TYPE_LABELS[type]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800"
                  >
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
                        Enviando solicitud...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Solicitar autorización de demo
                      </>
                    )}
                  </button>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-[#25D366]/40 bg-[#25D366]/12 px-4 text-sm font-extrabold text-[#0F5132] transition-colors hover:bg-[#25D366]/20"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#128C7E]" />
                    WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
