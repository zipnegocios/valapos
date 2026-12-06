"use client";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  RotateCcw,
  Send,
  Smartphone,
  Tablet,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  ACQUISITION_BANKS,
  buildAcquisitionWhatsappMessage,
  formatAcquisitionSummary,
  getBankById,
  getModelsForBank,
  mapAcquisitionToHardwareInterest,
  type AcquisitionBankId,
  type AcquisitionNewlandModelId,
  type AcquisitionSelection,
} from "@/domain/data/acquisition-flow";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { WhatsAppIcon } from "@/presentation/components/shared/ValaIcons";

type WizardStep = "modality" | "bank" | "model" | "contact" | "success";

export interface AcquisitionWizardProps {
  whatsappNumber: string;
  source?: "web_landing" | "web_simulator" | "web_acquisition_wizard";
  initialBank?: AcquisitionBankId | null;
  initialModel?: AcquisitionNewlandModelId | null;
  initialWantsPos?: boolean | null;
  compact?: boolean;
  onSuccess?: (leadId: string) => void;
}

export function AcquisitionWizard({
  whatsappNumber,
  source = "web_acquisition_wizard",
  initialBank = null,
  initialModel = null,
  initialWantsPos = null,
  compact = false,
  onSuccess,
}: AcquisitionWizardProps) {
  const [wantsPosTerminal, setWantsPosTerminal] = useState<boolean | null>(initialWantsPos);
  const [selectedBank, setSelectedBank] = useState<AcquisitionBankId | null>(initialBank);
  const [selectedModel, setSelectedModel] = useState<AcquisitionNewlandModelId | null>(
    initialModel,
  );
  const [step, setStep] = useState<WizardStep>(() => {
    if (initialWantsPos === false) return "contact";
    if (initialWantsPos === true && initialBank && initialModel) return "contact";
    if (initialWantsPos === true && initialBank) return "model";
    if (initialWantsPos === true) return "bank";
    return "modality";
  });

  const [whatsapp, setWhatsapp] = useState("");
  const [contactName, setContactName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [utm, setUtm] = useState<{
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  }>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: params.get("utm_source") ?? undefined,
      utmMedium: params.get("utm_medium") ?? undefined,
      utmCampaign: params.get("utm_campaign") ?? undefined,
    });
  }, []);

  const totalSteps = wantsPosTerminal === false ? 2 : 4;
  const currentStepNumber =
    step === "modality"
      ? 1
      : step === "bank"
        ? 2
        : step === "model"
          ? 3
          : step === "contact"
            ? wantsPosTerminal === false
              ? 2
              : 4
            : totalSteps;

  const progressPercent =
    step === "success" ? 100 : Math.round((currentStepNumber / totalSteps) * 100);

  const selection: AcquisitionSelection = {
    wantsPosTerminal: wantsPosTerminal === true,
    bank: wantsPosTerminal ? selectedBank : null,
    newlandModel: wantsPosTerminal ? selectedModel : null,
  };

  const modelsForBank = getModelsForBank(selectedBank);
  const chosenBankObj = getBankById(selectedBank);

  const handleChooseModality = (wantsPos: boolean) => {
    setErrorMsg(null);
    setWantsPosTerminal(wantsPos);
    if (wantsPos) {
      setStep("bank");
    } else {
      setSelectedBank(null);
      setSelectedModel(null);
      setStep("contact");
    }
  };

  const handleChooseBank = (bankId: AcquisitionBankId) => {
    setErrorMsg(null);
    setSelectedBank(bankId);
    // Reset model if not supported by newly chosen bank
    const bankModels = getModelsForBank(bankId);
    if (selectedModel && !bankModels.some((m) => m.id === selectedModel)) {
      setSelectedModel(null);
    }
    setStep("model");
  };

  const handleChooseModel = (modelId: AcquisitionNewlandModelId) => {
    setErrorMsg(null);
    setSelectedModel(modelId);
    setStep("contact");
  };

  const handleBack = () => {
    setErrorMsg(null);
    if (step === "bank") {
      setStep("modality");
    } else if (step === "model") {
      setStep("bank");
    } else if (step === "contact") {
      setStep(wantsPosTerminal ? "model" : "modality");
    }
  };

  const handleReset = () => {
    setWantsPosTerminal(null);
    setSelectedBank(null);
    setSelectedModel(null);
    setWhatsapp("");
    setContactName("");
    setErrorMsg(null);
    setSubmittedLeadId(null);
    setStep("modality");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (whatsapp.replace(/\D/g, "").length < 7) {
      setErrorMsg("Ingresa un número telefónico o WhatsApp válido (mínimo 7 dígitos).");
      return;
    }

    setSubmitting(true);
    try {
      const summaryText = formatAcquisitionSummary(selection);
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: contactName.trim() || undefined,
          whatsapp: whatsapp.trim(),
          businessType: "otro",
          hardwareInterest: mapAcquisitionToHardwareInterest(selection),
          acquisition: {
            wantsPosTerminal: selection.wantsPosTerminal,
            bank: selection.bank,
            newlandModel: selection.newlandModel,
          },
          message: `Flujo interactivo de adquisición: ${summaryText}`,
          source,
          ...utm,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.ok) {
        const fieldErrors = json?.error?.details?.fieldErrors as
          | Record<string, string[] | undefined>
          | undefined;
        const firstFieldError = fieldErrors
          ? Object.values(fieldErrors).flat().find(Boolean)
          : null;
        setErrorMsg(
          firstFieldError ||
            json?.error?.message ||
            "No pudimos registrar tu solicitud. Revisa el número e intenta de nuevo.",
        );
        return;
      }

      const id = String(json?.data?.id ?? "");
      setSubmittedLeadId(id);
      setStep("success");
      onSuccess?.(id);
    } catch {
      setErrorMsg("Error de conexión. Puedes continuar directo por WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const prefilledWaHref = buildWhatsappUrl(
    whatsappNumber,
    buildAcquisitionWhatsappMessage({
      selection,
      contactName,
      whatsapp,
    }),
  );

  return (
    <div
      className={`rounded-[1.75rem] bg-white text-[var(--vala-ink)] ${
        compact ? "p-4 sm:p-5" : "p-5 shadow-2xl sm:p-7"
      }`}
    >
      {/* Top Progress Header */}
      {step !== "success" && (
        <div className="mb-5">
          <div className="flex items-center justify-between gap-3">
            <span className="tabular-nums-strict text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
              Paso {currentStepNumber} de {totalSteps}
            </span>
            {step !== "modality" && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 text-xs font-bold text-[var(--vala-muted)] transition-colors hover:bg-[var(--vala-canvas)] hover:text-[var(--vala-indigo)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Volver
              </button>
            )}
          </div>

          {/* Smooth Progress Bar */}
          <div
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--vala-indigo)]/10"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso de tu solicitud"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--vala-violet)] to-[var(--vala-cyan)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* STEP 1: Modality (POS Terminal vs Tablet / Android) */}
      {step === "modality" && (
        <div key="step-modality" className="animate-vala-pop">
          <h3 className="text-xl font-extrabold leading-snug text-[var(--vala-indigo)] sm:text-2xl">
            ¿Quieres trabajar con VALA POS dentro de un punto de venta?
          </h3>
          <p className="mt-1.5 text-sm text-[var(--vala-muted)]">
            Elige cómo prefieres operar tu negocio para mostrarte la opción exacta.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleChooseModality(true)}
              className="group flex min-h-[116px] flex-col justify-between rounded-2xl border-2 border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)]/70 p-4 text-left transition-all hover:border-[var(--vala-violet)] hover:bg-[var(--vala-violet)]/5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)] shadow-sm">
                  <CreditCard className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[var(--vala-violet)]/12 px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--vala-violet)]">
                  Smart POS
                </span>
              </div>
              <div className="mt-3">
                <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                  Sí, en un Punto de Venta
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--vala-muted)]">
                  Terminal físico Newland conectado con tu banco (Mercantil o Provincial).
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleChooseModality(false)}
              className="group flex min-h-[116px] flex-col justify-between rounded-2xl border-2 border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)]/70 p-4 text-left transition-all hover:border-[var(--vala-cyan)] hover:bg-[var(--vala-cyan)]/8"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--vala-cyan)]/20 text-[var(--vala-indigo)]">
                  <Tablet className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                  Tu equipo Android
                </span>
              </div>
              <div className="mt-3">
                <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                  No, prefiero tablet o teléfono
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--vala-muted)]">
                  Instala VALA POS directamente en tu tablet o smartphone Android.
                </p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Bank Selection (Mercantil / Provincial — data-driven) */}
      {step === "bank" && (
        <div key="step-bank" className="animate-vala-pop">
          <h3 className="text-xl font-extrabold leading-snug text-[var(--vala-indigo)] sm:text-2xl">
            ¿Con qué banco prefieres trabajar?
          </h3>
          <p className="mt-1.5 text-sm text-[var(--vala-muted)]">
            Selecciona tu entidad bancaria para mostrarte los modelos Newland compatibles.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ACQUISITION_BANKS.map((bank) => {
              const isSelected = selectedBank === bank.id;
              return (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => handleChooseBank(bank.id)}
                  className={`flex min-h-[104px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all ${
                    isSelected
                      ? "border-[var(--vala-violet)] bg-[var(--vala-violet)]/6 shadow-md"
                      : "border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)]/70 hover:border-[var(--vala-violet)]/60 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${bank.accentBg} ${bank.accentText}`}
                    >
                      <Building2 className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-[var(--vala-muted)]" />
                  </div>
                  <div className="mt-3">
                    <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                      {bank.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--vala-muted)]">{bank.tagline}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: Newland Model Selection for chosen Bank */}
      {step === "model" && (
        <div key="step-model" className="animate-vala-pop">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--vala-indigo)]/6 px-3 py-1 text-xs font-bold text-[var(--vala-indigo)]">
            <Building2 className="h-3.5 w-3.5 text-[var(--vala-violet)]" />
            {chosenBankObj ? chosenBankObj.name : "Terminal Smart POS"}
          </div>
          <h3 className="text-xl font-extrabold leading-snug text-[var(--vala-indigo)] sm:text-2xl">
            Elige el modelo Newland para tu comercio
          </h3>
          <p className="mt-1 text-sm text-[var(--vala-muted)]">
            Todos operan sobre Android 12 con Dual SIM (Digitel, Movistar, Movilnet), Wi-Fi y 3G/4G.
          </p>

          <div className="mt-4 space-y-2.5">
            {modelsForBank.map((model) => {
              const isSelected = selectedModel === model.id;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => handleChooseModel(model.id)}
                  className={`flex min-h-[82px] w-full items-center gap-3.5 rounded-2xl border-2 p-3 text-left transition-all ${
                    isSelected
                      ? "border-[var(--vala-violet)] bg-[var(--vala-violet)]/6 shadow-sm"
                      : "border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)]/60 hover:border-[var(--vala-violet)]/60 hover:bg-white"
                  }`}
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--vala-indigo)]/10 bg-white p-1">
                    <img
                      src={model.imageUrl}
                      alt={model.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                      {model.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--vala-muted)]">
                      {model.shortSpec}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FINAL STEP: Phone / WhatsApp (+ optional Name/Business) */}
      {step === "contact" && (
        <form key="step-contact" onSubmit={handleSubmit} className="animate-vala-pop space-y-4">
          <div>
            <h3 className="text-xl font-extrabold leading-snug text-[var(--vala-indigo)] sm:text-2xl">
              ¡Casi listo! Déjanos tu número telefónico
            </h3>
            <p className="mt-1 text-sm text-[var(--vala-muted)]">
              Un asesor de Solutions Systems 2526 C.A te contactará con los pasos exactos para tu selección.
            </p>
          </div>

          {/* Selection Recap Chip */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--vala-violet)]/20 bg-[var(--vala-violet)]/5 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 text-xs font-bold text-[var(--vala-indigo)]">
              {wantsPosTerminal ? (
                <CreditCard className="h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
              ) : (
                <Smartphone className="h-4 w-4 shrink-0 text-[var(--vala-cyan)]" />
              )}
              <span>{formatAcquisitionSummary(selection)}</span>
            </div>
            <button
              type="button"
              onClick={() => setStep("modality")}
              className="min-h-[44px] shrink-0 px-2 text-xs font-extrabold text-[var(--vala-violet)] underline-offset-2 hover:underline"
            >
              Cambiar
            </button>
          </div>

          <div>
            <label
              htmlFor={`acq-whatsapp-${source}`}
              className="block text-xs font-extrabold text-[var(--vala-indigo)]"
            >
              Número telefónico / WhatsApp *
            </label>
            <input
              id={`acq-whatsapp-${source}`}
              type="tel"
              required
              autoFocus
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Ej. 0412-1234567"
              className="tabular-nums-strict mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--vala-indigo)]/18 bg-[var(--vala-canvas)] px-4 text-base font-semibold text-[var(--vala-indigo)] outline-none focus:border-[var(--vala-violet)] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`acq-name-${source}`}
              className="block text-xs font-bold text-[var(--vala-muted)]"
            >
              Tu nombre o nombre del comercio (opcional)
            </label>
            <input
              id={`acq-name-${source}`}
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Ej. María Pérez · Bodegón Central"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-4 text-sm text-[var(--vala-indigo)] outline-none focus:border-[var(--vala-violet)] focus:bg-white"
            />
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700"
            >
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="vala-btn-primary flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-extrabold disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Guardando solicitud...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Enviar solicitud
              </>
            )}
          </button>

          <p className="text-center text-[11px] text-[var(--vala-muted)]">
            Sin compromiso. Usamos tus datos únicamente para orientarte sobre VALA POS.
          </p>
        </form>
      )}

      {/* SUCCESS CONFIRMATION */}
      {step === "success" && (
        <div key="step-success" className="animate-vala-pop py-4 text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-2xl font-extrabold text-[var(--vala-indigo)]">
            ¡Solicitud recibida!
          </h3>
          <p className="mt-2 text-sm text-[var(--vala-muted)]">
            Registramos tu interés (<strong className="text-[var(--vala-indigo)]">{formatAcquisitionSummary(selection)}</strong>). Si deseas atención inmediata, abre WhatsApp con tu resumen ya listo:
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            <a
              href={prefilledWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0F7A43] px-5 text-sm font-extrabold text-white shadow-md transition-colors hover:bg-[#0C6537]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Continuar ahora por WhatsApp
            </a>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)] px-4 text-xs font-bold text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Hacer otra consulta
            </button>
          </div>

          {submittedLeadId && (
            <p className="mt-3 text-[11px] text-[var(--vala-muted)]">
              Referencia interna: {submittedLeadId.slice(0, 8)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
