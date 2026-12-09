import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { QaExecutiveReport } from "@/presentation/components/admin/QaExecutiveReport";
import { ValaLogo } from "@/presentation/components/shared/ValaBrand";
import { getAuthenticatedAdmin } from "@/presentation/http/auth-helpers";
import { loadLatestQaReport } from "@/presentation/lib/qa-report-loader";
import { loadQaTechnicalDetails } from "@/presentation/lib/qa-technical-details";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Certificado Ejecutivo de Calidad QA | VALA POS",
  robots: { index: false, follow: false },
};

export default async function AdminCalidadPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { report, source } = await loadLatestQaReport({ bypassCache: true });
  const techDetails = loadQaTechnicalDetails();

  return (
    <div className="min-h-screen bg-[var(--vala-canvas)] text-[var(--vala-ink)] print:bg-white">
      <header className="border-b border-[var(--vala-indigo)]/10 bg-white print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--vala-indigo)]/15 bg-[var(--vala-canvas)] px-3 text-xs font-bold text-[var(--vala-indigo)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al panel
            </Link>
            <ValaLogo variant="dark" />
          </div>
          <span className="text-xs font-bold text-[var(--vala-muted)]">
            Informe Ejecutivo Imprimible · Solutions Systems 2526 C.A
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 print:max-w-none print:p-0">
        <QaExecutiveReport report={report} source={source} techDetails={techDetails} />
      </main>
    </div>
  );
}
