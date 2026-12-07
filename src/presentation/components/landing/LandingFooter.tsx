import Link from "next/link";
import { Lock } from "lucide-react";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";

export function LandingFooter({
  companyLegalName,
  supportEmail,
}: {
  companyLegalName: string;
  supportEmail: string;
}) {
  return (
    <footer className="border-t border-[var(--vala-indigo)]/10 bg-[var(--vala-indigo)] text-white">
      <div className="w-full px-4 py-12 sm:px-6 md:pl-[104px] md:pr-8 lg:pl-[112px] lg:pr-12 xl:pr-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <ValaLogo variant="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              Sistema móvil de punto de venta (POS) y control operativo-financiero diario en entornos multimoneda (USD y Bolívares).
            </p>
            <p className="mt-3 text-xs font-semibold text-[var(--vala-cyan-bright)]">
              Desarrollado y respaldado por {companyLegalName}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-white/60">
              Explora
            </p>
            <ul className="mt-2 space-y-0.5 text-sm text-white/80">
              <li>
                <a href="#como-funciona" className="inline-flex min-h-[44px] items-center hover:text-[var(--vala-cyan-bright)]">
                  Cómo funciona
                </a>
              </li>
              <li>
                <a href="#negocios" className="inline-flex min-h-[44px] items-center hover:text-[var(--vala-cyan-bright)]">
                  Adaptabilidad por comercio
                </a>
              </li>
              <li>
                <a href="#hardware" className="inline-flex min-h-[44px] items-center hover:text-[var(--vala-cyan-bright)]">
                  Terminales Smart POS Newland
                </a>
              </li>
              <li>
                <Link href="/simulador" className="inline-flex min-h-[44px] items-center hover:text-[var(--vala-cyan-bright)]">
                  Solicitar demostración
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-white/60">
              Contacto y gestión
            </p>
            <ul className="mt-2 space-y-0.5 text-sm text-white/80">
              <li>
                <a href={`mailto:${supportEmail}`} className="inline-flex min-h-[44px] items-center hover:text-[var(--vala-cyan-bright)]">
                  {supportEmail}
                </a>
              </li>
              <li>
                <a href="#solicitar-demo" className="inline-flex min-h-[44px] items-center hover:text-[var(--vala-cyan-bright)]">
                  Solicitar demostración
                </a>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 text-xs font-semibold text-white/85 hover:bg-white/15"
                >
                  <Lock className="h-3.5 w-3.5 text-[var(--vala-cyan-bright)]" />
                  Panel de gestión
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {companyLegalName}. Todos los derechos reservados.
          </p>
          <p>VALA POS · Android y Smart POS Newland</p>
        </div>
      </div>
    </footer>
  );
}
