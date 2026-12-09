"use client";

import {
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Gauge,
  Lock,
  ShieldCheck,
  Terminal,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import type { QaAuditReport } from "@/domain/entities/qa-report";
import type { QaTechnicalDetails } from "@/presentation/lib/qa-technical-details";

type ReportTab = "executive" | "full";
type FullSection = "controls" | "tests" | "lighthouse" | "wcag" | "security";

export function QaExecutiveReport({
  report,
  source,
  techDetails,
}: {
  report: QaAuditReport | null;
  source: "github_qa_reports" | "local_bundled" | "none";
  techDetails: QaTechnicalDetails;
}) {
  const [activeTab, setActiveTab] = useState<ReportTab>("executive");
  const [activeFullSection, setActiveFullSection] = useState<FullSection>("controls");
  const [splitOpen, setSplitOpen] = useState(false);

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
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Barra superior: Tabs + Botón Split de descarga PDF (Legal / Oficio en R2) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--vala-indigo)]/12 bg-white px-5 py-3.5 shadow-xs">
        <div role="tablist" aria-label="Vistas del reporte QA" className="flex items-center gap-2">
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === "executive"}
            onClick={() => setActiveTab("executive")}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-extrabold transition-all ${
              activeTab === "executive"
                ? "bg-[var(--vala-indigo)] text-white shadow-sm"
                : "bg-[var(--vala-canvas)] text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/10"
            }`}
          >
            Resumen Ejecutivo (1 Hoja Legal)
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === "full"}
            onClick={() => setActiveTab("full")}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-extrabold transition-all ${
              activeTab === "full"
                ? "bg-[var(--vala-indigo)] text-white shadow-sm"
                : "bg-[var(--vala-canvas)] text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/10"
            }`}
          >
            Full Report
          </button>
        </div>

        {/* Botón Split PDF */}
        <div className="relative inline-flex">
          <a
            href="/api/admin/qa-report/pdf?type=executive"
            className="vala-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-l-xl px-4 text-xs font-extrabold"
          >
            <Download className="h-4 w-4" />
            Descargar PDF · Resumen Ejecutivo
          </a>
          <button
            type="button"
            aria-label="Más opciones de descarga PDF"
            aria-expanded={splitOpen}
            onClick={() => setSplitOpen((v) => !v)}
            className="vala-btn-primary inline-flex min-h-[42px] items-center justify-center rounded-r-xl border-l border-white/25 px-2.5"
          >
            <ChevronDown className="h-4 w-4" />
          </button>

          {splitOpen && (
            <div className="absolute right-0 top-full z-20 mt-2 w-72 overflow-hidden rounded-xl border border-[var(--vala-indigo)]/15 bg-white shadow-xl">
              <a
                href="/api/admin/qa-report/pdf?type=executive"
                onClick={() => setSplitOpen(false)}
                className="flex items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[var(--vala-canvas)]"
              >
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
                <div>
                  <p className="text-xs font-extrabold text-[var(--vala-indigo)]">
                    Resumen Ejecutivo (PDF)
                  </p>
                  <p className="text-[11px] text-[var(--vala-muted)]">
                    1 sola hoja tamaño Legal (Oficio) · Guardado en R2
                  </p>
                </div>
              </a>
              <a
                href="/api/admin/qa-report/pdf?type=full"
                onClick={() => setSplitOpen(false)}
                className="flex items-start gap-2.5 border-t border-[var(--vala-indigo)]/10 px-4 py-3 text-left transition-colors hover:bg-[var(--vala-canvas)]"
              >
                <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vala-violet)]" />
                <div>
                  <p className="text-xs font-extrabold text-[var(--vala-indigo)]">
                    Detalle Técnico Completo (PDF)
                  </p>
                  <p className="text-[11px] text-[var(--vala-muted)]">
                    Controles, tests, Lighthouse y dependencias · Guardado en R2
                  </p>
                </div>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: RESUMEN EJECUTIVO */}
      {activeTab === "executive" && (
        <article className="mx-auto max-w-[216mm] rounded-2xl border border-[var(--vala-indigo)]/15 bg-white p-8 text-[var(--vala-ink)] shadow-sm">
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

          {/* 1. Resumen Ejecutivo */}
          <section className="mt-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
              1. Resumen Ejecutivo
            </h2>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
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
                <p className="text-[11px] font-bold text-[var(--vala-muted)]">Score Corporativo</p>
                <p className="mt-1 text-xl font-extrabold text-[var(--vala-indigo)]">
                  {report.summary.corporateScore}/100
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

          {/* 2. Seguridad, Secretos y Supply Chain */}
          <section className="mt-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
              2. Seguridad, Secretos y Supply Chain
            </h2>
            <div className="mt-2.5 space-y-2 rounded-xl border border-[var(--vala-indigo)]/12 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[var(--vala-indigo)]">
                  Gitleaks (Escaneo de secretos en Git):
                </span>
                <span className="font-extrabold text-emerald-700">
                  {report.security.gitleaksFindings} secretos detectados ({report.security.gitleaksStatus.toUpperCase()})
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[var(--vala-indigo)]">
                  Dependencias de Producción (npm audit):
                </span>
                <span className="font-semibold text-[var(--vala-ink)]">
                  Critical: {report.security.vulnerabilities.critical} · High:{" "}
                  {report.security.vulnerabilities.high} · Moderate:{" "}
                  {report.security.vulnerabilities.moderate} · Low: {report.security.vulnerabilities.low}
                </span>
              </div>
              <div className="border-t border-[var(--vala-indigo)]/10 pt-2">
                <p className="font-bold text-[var(--vala-indigo)]">
                  Cabeceras HTTP de Endurecimiento Verificadas:
                </p>
                <p className="mt-1 text-[11px] text-[var(--vala-muted)]">
                  {report.security.securityHeadersChecked.join(" · ")}
                </p>
              </div>
            </div>
          </section>

          {/* 3. Lighthouse Desktop y Mobile */}
          <section className="mt-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
              3. Rendimiento, Accesibilidad y SEO (Lighthouse)
            </h2>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {([report.lighthouse.desktop, report.lighthouse.mobile] as const).map((profile) => (
                <div
                  key={profile.preset}
                  className="rounded-xl border border-[var(--vala-indigo)]/12 p-3.5"
                >
                  <div className="flex items-center justify-between border-b border-[var(--vala-indigo)]/10 pb-2">
                    <span className="text-xs font-extrabold uppercase text-[var(--vala-indigo)]">
                      Perfil {profile.preset === "desktop" ? "Escritorio" : "Móvil"}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700">
                      LCP {(profile.vitals.lcpMs / 1000).toFixed(2)}s · CLS {profile.vitals.cls.toFixed(3)}
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-4 gap-2 text-center">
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

          {/* 4. Controles ISO/IEC 25010 */}
          <section className="mt-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--vala-violet)]">
              4. Controles de Calidad (ISO/IEC 25010)
            </h2>
            <div className="mt-2.5 overflow-hidden rounded-xl border border-[var(--vala-indigo)]/12">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[var(--vala-indigo)]/6 text-[11px] font-extrabold text-[var(--vala-indigo)]">
                  <tr>
                    <th className="px-3 py-2">Control</th>
                    <th className="px-3 py-2">Resultado</th>
                    <th className="px-3 py-2 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--vala-indigo)]/10">
                  {report.iso25010Matrix.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-1.5 font-bold text-[var(--vala-indigo)]">{item.title}</td>
                      <td className="px-3 py-1.5 text-[var(--vala-ink)]">{item.measuredValue}</td>
                      <td className="px-3 py-1.5 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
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
          <footer className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-[var(--vala-indigo)]/15 pt-5">
            <div className="text-[11px] text-[var(--vala-muted)]">
              <p className="font-bold text-[var(--vala-indigo)]">
                {report.project.company} — Plataforma {report.project.name}
              </p>
              <p>Documento oficial tamaño Legal (Oficio) · /admin/calidad</p>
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
      )}

      {/* TAB 2: FULL REPORT NAVEGABLE */}
      {activeTab === "full" && (
        <div className="rounded-2xl border border-[var(--vala-indigo)]/15 bg-white p-6 shadow-sm">
          {/* Sub-navegación por apartados */}
          <nav
            aria-label="Apartados del reporte técnico completo"
            className="flex flex-wrap gap-2 border-b border-[var(--vala-indigo)]/10 pb-4"
          >
            {(
              [
                { id: "controls", label: `Controles ISO 25010 (${report.iso25010Matrix.length})` },
                { id: "tests", label: `Tests Unitarios (${report.codeQuality.totalTests})` },
                { id: "lighthouse", label: "Lighthouse PageSpeed" },
                { id: "wcag", label: "WCAG 2.1 AA & E2E" },
                { id: "security", label: `Seguridad & Dependencias (${techDetails.dependencies.length})` },
              ] as const
            ).map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveFullSection(sec.id)}
                className={`min-h-[38px] rounded-xl px-3.5 text-xs font-bold transition-all ${
                  activeFullSection === sec.id
                    ? "bg-[var(--vala-violet)] text-white"
                    : "bg-[var(--vala-canvas)] text-[var(--vala-indigo)] hover:bg-[var(--vala-indigo)]/10"
                }`}
              >
                {sec.label}
              </button>
            ))}
          </nav>

          {/* Apartado 1: 7 Controles ISO/IEC 25010 */}
          {activeFullSection === "controls" && (
            <div className="mt-5 space-y-3">
              <p className="text-xs text-[var(--vala-muted)]">
                Leyenda: Cada control evalúa una característica de calidad según <strong>ISO/IEC 25010</strong> con su herramienta, comando exacto y umbral mínimo de aprobación.
              </p>
              {report.iso25010Matrix.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)]/40 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-[var(--vala-indigo)]">{item.title}</p>
                    <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-[var(--vala-violet)]">
                    {item.isoCharacteristic} · {item.standard} · Herramienta: {item.tool}
                  </p>
                  <p className="mt-1.5 text-[var(--vala-muted)]">{item.whatWasMeasured}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-[11px]">
                    <span>
                      <strong>Comando:</strong> <code>{item.command}</code>
                    </span>
                    <span>
                      <strong>Umbral:</strong> {item.threshold}
                    </span>
                    <span>
                      <strong>Medido:</strong> {item.measuredValue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Apartado 2: Tests Unitarios */}
          {activeFullSection === "tests" && (
            <div className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-[var(--vala-canvas)] p-3">
                  <p className="text-[var(--vala-muted)]">Tests Aprobados</p>
                  <p className="mt-1 text-lg font-extrabold text-[var(--vala-indigo)]">
                    {report.codeQuality.passedTests}/{report.codeQuality.totalTests}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--vala-canvas)] p-3">
                  <p className="text-[var(--vala-muted)]">Archivos de Test</p>
                  <p className="mt-1 text-lg font-extrabold text-[var(--vala-indigo)]">
                    {techDetails.testFiles.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--vala-canvas)] p-3">
                  <p className="text-[var(--vala-muted)]">Errores TypeScript</p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700">
                    {report.codeQuality.typecheckErrors}
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--vala-canvas)] p-3">
                  <p className="text-[var(--vala-muted)]">Errores ESLint</p>
                  <p className="mt-1 text-lg font-extrabold text-emerald-700">
                    {report.codeQuality.lintErrors}
                  </p>
                </div>
              </div>
              <div>
                <p className="mb-2 font-extrabold text-[var(--vala-indigo)]">
                  Suites de prueba registradas en <code>tests/</code>:
                </p>
                <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {techDetails.testFiles.map((file) => (
                    <li
                      key={file}
                      className="flex items-center gap-2 rounded-lg border border-[var(--vala-indigo)]/10 px-3 py-2 font-mono text-[11px] text-[var(--vala-ink)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      {file}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Apartado 3: Lighthouse PageSpeed Completo */}
          {activeFullSection === "lighthouse" && (
            <div className="mt-5 space-y-4 text-xs">
              <p className="text-[var(--vala-muted)]">
                Leyenda Core Web Vitals: <strong>LCP</strong> ≤ 2.5s (carga principal),{" "}
                <strong>CLS</strong> ≤ 0.1 (estabilidad visual), <strong>TBT</strong> ≤ 200ms (bloqueo).
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {([report.lighthouse.desktop, report.lighthouse.mobile] as const).map((profile) => (
                  <div
                    key={profile.preset}
                    className="rounded-xl border border-[var(--vala-indigo)]/12 p-4"
                  >
                    <div className="flex items-center gap-2 font-extrabold text-[var(--vala-indigo)]">
                      <Gauge className="h-4 w-4 text-[var(--vala-violet)]" />
                      <span>Perfil {profile.preset.toUpperCase()}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div>Performance: <strong>{profile.scores.performance}/100</strong></div>
                      <div>Accessibility: <strong>{profile.scores.accessibility}/100</strong></div>
                      <div>Best Practices: <strong>{profile.scores.bestPractices}/100</strong></div>
                      <div>SEO: <strong>{profile.scores.seo}/100</strong></div>
                      <div>FCP: <strong>{profile.vitals.fcpMs} ms</strong></div>
                      <div>LCP: <strong>{profile.vitals.lcpMs} ms</strong></div>
                      <div>TBT: <strong>{profile.vitals.tbtMs} ms</strong></div>
                      <div>CLS: <strong>{profile.vitals.cls}</strong></div>
                      <div>Speed Index: <strong>{profile.vitals.speedIndexMs} ms</strong></div>
                      <div>Peso Total: <strong>{profile.vitals.totalByteWeightKb} KB</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Apartado 4: WCAG 2.1 AA & E2E */}
          {activeFullSection === "wcag" && (
            <div className="mt-5 space-y-3 text-xs">
              <p className="text-[var(--vala-muted)]">
                Flujos E2E verificados: {report.wcagAndE2e.e2eFlowsVerified.join(" · ")}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {report.wcagAndE2e.viewports.map((vp) => (
                  <div
                    key={`${vp.viewport}-${vp.route}`}
                    className="rounded-xl border border-[var(--vala-indigo)]/12 p-4"
                  >
                    <p className="font-extrabold text-[var(--vala-indigo)]">
                      {vp.viewport.toUpperCase()} ({vp.width}×{vp.height}) — {vp.route}
                    </p>
                    <p className="mt-1 text-[var(--vala-muted)]">
                      Reglas aprobadas: {vp.passesCount} · Violaciones críticas/serias:{" "}
                      {vp.criticalCount + vp.seriousCount} · Overflow X: {vp.overflowX}px
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Apartado 5: Seguridad & Listado de Dependencias */}
          {activeFullSection === "security" && (
            <div className="mt-5 space-y-4 text-xs">
              <div className="flex items-center gap-2 font-extrabold text-[var(--vala-indigo)]">
                <Lock className="h-4 w-4 text-[var(--vala-violet)]" />
                <span>Listado real de dependencias en package.json ({techDetails.dependencies.length})</span>
              </div>
              <div className="max-h-96 overflow-y-auto rounded-xl border border-[var(--vala-indigo)]/12">
                <table className="w-full border-collapse text-left text-[11px]">
                  <thead className="sticky top-0 bg-[var(--vala-canvas)] font-extrabold text-[var(--vala-indigo)]">
                    <tr>
                      <th className="px-3 py-2">Paquete</th>
                      <th className="px-3 py-2">Versión</th>
                      <th className="px-3 py-2 text-right">Ámbito</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--vala-indigo)]/10">
                    {techDetails.dependencies.map((dep) => (
                      <tr key={`${dep.scope}-${dep.name}`}>
                        <td className="px-3 py-1.5 font-mono font-semibold text-[var(--vala-indigo)]">
                          {dep.name}
                        </td>
                        <td className="px-3 py-1.5 font-mono text-[var(--vala-muted)]">{dep.version}</td>
                        <td className="px-3 py-1.5 text-right">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              dep.scope === "production"
                                ? "bg-emerald-500/12 text-emerald-800"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {dep.scope === "production" ? "Producción" : "Desarrollo"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
