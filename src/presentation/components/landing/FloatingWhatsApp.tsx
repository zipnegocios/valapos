"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { buildWhatsappUrl } from "@/domain/services/currency";
import { WhatsAppIcon } from "@/presentation/components/shared/ValaIcons";

export function FloatingWhatsApp({
  whatsappNumber,
  whatsappMessage,
}: {
  whatsappNumber: string;
  whatsappMessage: string;
}) {
  const [visible, setVisible] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  const waHref = buildWhatsappUrl(whatsappNumber, whatsappMessage);

  return (
    <div className="vala-safe-bottom fixed right-4 z-50 hidden flex-col items-end gap-2 sm:right-6 md:flex">
      {!nudgeDismissed && (
        <div className="vala-glass-pill animate-vala-pop flex items-center gap-1 rounded-2xl py-1 pl-3.5 pr-1 text-xs font-bold text-[var(--vala-indigo)] shadow-xl">
          <span>¿Quieres ver VALA POS en acción?</span>
          <button
            type="button"
            onClick={() => setNudgeDismissed(true)}
            aria-label="Cerrar aviso de WhatsApp"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[var(--vala-muted)] hover:bg-[var(--vala-indigo)]/6 hover:text-[var(--vala-indigo)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Solicitar demo por WhatsApp"
        className="inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-[#0F7A43] px-5 text-sm font-extrabold text-white shadow-[0_14px_34px_-6px_rgba(15,122,67,0.55)] transition-transform active:scale-95 hover:bg-[#0C6537]"
      >
        <WhatsAppIcon className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp · Demo</span>
      </a>
    </div>
  );
}
