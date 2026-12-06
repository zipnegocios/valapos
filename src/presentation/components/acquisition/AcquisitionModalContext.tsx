"use client";

import { X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  AcquisitionBankId,
  AcquisitionNewlandModelId,
} from "@/domain/data/acquisition-flow";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { AcquisitionWizard } from "@/presentation/components/acquisition/AcquisitionWizard";
import { WhatsAppIcon } from "@/presentation/components/shared/ValaIcons";

export interface OpenAcquisitionOptions {
  initialWantsPos?: boolean | null;
  initialBank?: AcquisitionBankId | null;
  initialModel?: AcquisitionNewlandModelId | null;
  source?: "web_landing" | "web_simulator" | "web_acquisition_wizard";
}

interface AcquisitionModalContextValue {
  openAcquisitionModal: (options?: OpenAcquisitionOptions) => void;
  closeAcquisitionModal: () => void;
}

const AcquisitionModalContext = createContext<AcquisitionModalContextValue | null>(null);

export function useAcquisitionModal() {
  return useContext(AcquisitionModalContext);
}

export function AcquisitionModalProvider({
  whatsappNumber,
  whatsappMessage,
  children,
}: {
  whatsappNumber: string;
  whatsappMessage: string;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [modalKey, setModalKey] = useState(0);
  const [options, setOptions] = useState<OpenAcquisitionOptions>({});

  const openAcquisitionModal = useCallback((nextOptions: OpenAcquisitionOptions = {}) => {
    setOptions(nextOptions);
    setModalKey((k) => k + 1);
    setIsOpen(true);
  }, []);

  const closeAcquisitionModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const directWaHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);

  return (
    <AcquisitionModalContext.Provider
      value={{ openAcquisitionModal, closeAcquisitionModal }}
    >
      {children}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F0729]/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="acquisition-modal-title"
          onClick={closeAcquisitionModal}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[2rem] border border-white/20 bg-[var(--vala-indigo)] p-3 shadow-2xl sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between px-2 pt-1 text-white">
              <div>
                <p
                  id="acquisition-modal-title"
                  className="text-sm font-extrabold tracking-tight"
                >
                  Empieza con VALA POS
                </p>
                <p className="text-[11px] text-white/70">
                  Responde en menos de 30 segundos
                </p>
              </div>
              <button
                type="button"
                onClick={closeAcquisitionModal}
                aria-label="Cerrar asistente de solicitud"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <AcquisitionWizard
              key={modalKey}
              whatsappNumber={whatsappNumber}
              source={options.source ?? "web_acquisition_wizard"}
              initialWantsPos={options.initialWantsPos ?? null}
              initialBank={options.initialBank ?? null}
              initialModel={options.initialModel ?? null}
              compact
            />

            <div className="mt-3 flex items-center justify-between gap-2 px-2 pb-1 text-xs text-white/75">
              <span>¿Prefieres escribir directo?</span>
              <a
                href={directWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3 font-bold text-[var(--vala-cyan-bright)] hover:bg-white/10"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                Ir a WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </AcquisitionModalContext.Provider>
  );
}
