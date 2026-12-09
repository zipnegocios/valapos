"use client";

import { CheckCircle2, Printer, ShieldCheck, XCircle } from "lucide-react";
import type { QaAuditReport } from "@/domain/entities/qa-report";

export function QaExecutiveReport({
  report,
  source,
}: {
  report: QaAuditReport | null;
  source: "github_qa_reports" | "local_bundled" | "none";
}) {
  if (!report) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--vala-indigo)]/15 bg-white p-8 text-center shadow-sm">
        <p className="text-base font-extrabold text-[var(--vala-indigo)]">
          No hay datos de auditoría QA disponibles para generar el informe ejecutivo.
        </p>
      </div>
    );
  }

  const formattedDate = new Intl.DateTimeFormat("es-VE", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(report.run.generatedAt));

  const isOverallPass = report.summary.overallStatus === "pass";

  return (
    <div className="mx-auto max-w-[210mm] space-y-6">
      {/* Barra superior de acción (oculta al imprimir/guardar PDF) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--vala-indigo)]/12 bg-white px-5 py-3.5 shadow-xs print:hidden">
        <div>
          <p className="text-sm font-extrabold text-[var(--vala-indigo)]">
            Plantilla Ejecutiva de Certificación QA
          </p>
          <p className="text-xs text-[var(--vala-muted)]">
            Formato optimizado para guardar como PDF o imprimir en hoja A4 / Carta.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="vala-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-extrabold"
        >
          <Printer className="h-4 w-4" />
          Guardar PDF / Imprimir
        </button>
      </div>

      {/* Documento Ejecutivo A4 */}
      <article className="rounded-2xl border border-[var(--vala-indigo)]/15 bg-white p-8 text-[var(--vala-ink)] shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none">
        {/* Encabezado corporativo */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[var(--vala-indigo)] pb-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--vala-violet)]">
              {report.project.company}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--vala-indigo)]">
              Certificado Ejecutivo de Calidad QA
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--vala-muted)]">
              Proyecto: {report.project.name} · Norma ISO/IEC 25010 · WCAG 2.1 AA · Core Web Vitals
            </p>
          </div>
          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
                isOverallPass
                  ? "bg-emerald-500/12 text-emerald-800"
                  : "bg-rose-500/12 text-rose-800"
              }`}
            >
              {isOverallPass ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              {isOverallPass ? "APROBADO PARA PRODUCCIÓN" : "CON OBSERVACIONES"}
            </span>
            <p className="mt-2 text-[11px] text-[var(--vala-muted)]">
              Commit <strong className="text-[var(--vala-indigo)]">{report.run.shortSha}</strong> (
              {report.run.branch})
            </p>
            <p className="text-[11px] text-[var(--vala-muted)]">Medido el {formattedDate}</p>
            <p className="text-[10px] text-[var(--vala-muted)]">
              Fuente:{" "}
              {source === "github_qa_reports" ? "GitHub Actions CI (en vivo)" : "Línea base local"}
            </p>
          </div>
        </header>

        {/* Resumen Ejecutivo */}
        <section className="mt-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
            1. Resumen Ejecutivo
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/50 p-3">
              <p className="text-[11px] font-bold text-[var(--vala-muted)]">Controles Aprobados</p>
              <p className="mt-1 text-xl font-extrabold text-[var(--vala-indigo)]">
                {report.summary.passedGates}/{report.summary.totalGates}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/50 p-3">
              <p className="text-[11px] font-bold text-[var(--vala-muted)]">Tests Unitarios</p>
              <p className="mt-1 text-xl font-extrabold text-[var(--vala-indigo)]">
                {report.codeQuality.passedTests}/{report.codeQuality.totalTests}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/50 p-3">
              <p className="text-[11px] font-bold text-[var(--vala-muted)]">Secretos / Audit</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-700">
                {report.security.gitleaksFindings} fugas
              </p>
            </div>
            <div className="rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/50 p-3">
              <p className="text-[11px] font-bold text-[var(--vala-muted)]">Typecheck / Lint</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-700">
                {report.codeQuality.typecheckErrors} / {report.codeQuality.lintErrors} err.
              </p>
            </div>
          </div>
        </section>

        {/* Lighthouse Desktop y Mobile */}
        <section className="mt-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
            2. Rendimiento, Accesibilidad y SEO (Lighthouse)
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {([report.lighthouse.desktop, report.lighthouse.mobile] as const).map((profile) => (
              <div
                key={profile.preset}
                className="rounded-xl border border-[var(--vala-indigo)]/12 p-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--vala-indigo)]/10 pb-2">
                  <span className="text-xs font-extrabold uppercase text-[var(--vala-indigo)]">
                    Perfil {profile.preset === "desktop" ? "Escritorio" : "Móvil"}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700">
                    LCP {(profile.vitals.lcpMs / 1000).toFixed(2)}s · CLS {profile.vitals.cls.toFixed(3)}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-[10px] font-bold text-[var(--vala-muted)]">Perf.</p>
                    <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                      {profile.scores.performance}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[var(--vala-muted)]">A11y</p>
                    <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                      {profile.scores.accessibility}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[var(--vala-muted)]">Prácticas</p>
                    <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                      {profile.scores.bestPractices}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[var(--vala-muted)]">SEO</p>
                    <p className="text-base font-extrabold text-[var(--vala-indigo)]">
                      {profile.scores.seo}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Matriz de Controles ISO/IEC 25010 */}
        <section className="mt-6">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
            3. Matriz de Controles de Calidad (ISO/IEC 25010)
          </h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-[var(--vala-indigo)]/12">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[var(--vala-indigo)]/6 text-[11px] font-extrabold text-[var(--vala-indigo)]">
                <tr>
                  <th className="px-3 py-2">Control / Característica</th>
                  <th className="px-3 py-2">Estándar</th>
                  <th className="px-3 py-2">Resultado</th>
                  <th className="px-3 py-2 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vala-indigo)]/10">
                {report.iso25010Matrix.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2">
                      <p className="font-bold text-[var(--vala-indigo)]">{item.title}</p>
                      <p className="text-[10px] text-[var(--vala-muted)]">{item.isoCharacteristic}</p>
                    </td>
                    <td className="px-3 py-2 text-[var(--vala-muted)]">{item.standard}</td>
                    <td className="px-3 py-2 font-semibold text-[var(--vala-ink)]">
                      {item.measuredValue}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          item.status === "pass"
                            ? "bg-emerald-500/12 text-emerald-800"
                            : "bg-amber-500/12 text-amber-800"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {item.status === "pass" ? "Aprobado" : "Observación"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Firma oficial */}
        <footer className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-[var(--vala-indigo)]/15 pt-6">
          <div className="text-[11px] text-[var(--vala-muted)]">
            <p className="font-bold text-[var(--vala-indigo)]">
              {report.project.company} — Plataforma {report.project.name}
            </p>
            <p>Documento generado desde el Panel Administrativo (/admin/calidad)</p>
          </div>
          <div className="min-w-[220px] text-center">
            <div className="border-b border-[var(--vala-indigo)]/50 pb-1">
              <p className="font-serif text-lg italic font-semibold text-[var(--vala-indigo)]">
                Gustavo Amarista
              </p>
            </div>
            <p className="mt-1 text-xs font-extrabold text-[var(--vala-indigo)]">Gustavo Amarista</p>
            <p className="text-[10px] font-semibold text-[var(--vala-muted)]">
              Responsable de Calidad y Arquitectura · VALA POS
            </p>
          </div>
        </footer>
      </article>
    </div>
  );
}
