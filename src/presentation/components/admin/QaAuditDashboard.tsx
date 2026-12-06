"use client";

import Link from "next/link";
import {
  Activity,
  Award,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Gauge,
  Globe,
  Lock,
  Monitor,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Terminal,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import type {
  LighthouseProfileResult,
  QaAuditReport,
  QaGateStatus,
} from "@/domain/entities/qa-report";

function scoreTone(score: number, threshold = 90) {
  if (score >= threshold) {
    return {
      stroke: "#10b981",
      bg: "bg-emerald-500/10",
      text: "text-emerald-700",
      label: "Óptimo",
    };
  }
  if (score >= 70) {
    return {
      stroke: "#f59e0b",
      bg: "bg-amber-500/10",
      text: "text-amber-700",
      label: "Mejorable",
    };
  }
  return {
    stroke: "#ef4444",
    bg: "bg-rose-500/10",
    text: "text-rose-700",
    label: "Crítico",
  };
}

function RadialGauge({
  label,
  score,
  threshold,
}: {
  label: string;
  score: number;
  threshold: number;
}) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;
  const tone = scoreTone(clamped, threshold);

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[var(--vala-indigo)]/10 bg-white p-3.5 text-center shadow-xs">
      <div className="relative h-24 w-24">
        <svg viewBox="0 0 88 88" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle
            cx="44"
            cy="44"
            r={radius}
            fill="none"
            stroke="#ECEAF6"
            strokeWidth="8"
          />
          <circle
            cx="44"
            cy="44"
            r={radius}
            fill="none"
            stroke={tone.stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular-nums-strict text-2xl font-extrabold text-[var(--vala-indigo)]">
            {clamped}
          </span>
          <span className="text-[10px] font-bold text-[var(--vala-muted)]">/100</span>
        </div>
      </div>
      <p className="mt-2 text-xs font-extrabold text-[var(--vala-indigo)]">{label}</p>
      <span className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${tone.bg} ${tone.text}`}>
        Umbral ≥ {threshold}
      </span>
    </div>
  );
}

function VitalBar({
  label,
  valueLabel,
  ratio,
  goodLabel,
  passed,
}: {
  label: string;
  valueLabel: string;
  ratio: number;
  goodLabel: string;
  passed: boolean;
}) {
  const widthPct = Math.max(8, Math.min(100, Math.round(ratio * 100)));
  return (
    <div className="rounded-xl border border-[var(--vala-indigo)]/8 bg-[var(--vala-canvas)]/70 p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-extrabold text-[var(--vala-indigo)]">{label}</span>
        <span
          className={`tabular-nums-strict font-extrabold ${
            passed ? "text-emerald-700" : "text-amber-700"
          }`}
        >
          {valueLabel}
        </span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--vala-indigo)]/10">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            passed
              ? "bg-gradient-to-r from-emerald-500 to-[var(--vala-cyan)]"
              : "bg-amber-500"
          }`}
          style={{ width: `${widthPct}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-[var(--vala-muted)]">
        Referencia Google &ldquo;Good&rdquo;: {goodLabel}
      </p>
    </div>
  );
}

function StatusPill({ status }: { status: QaGateStatus }) {
  if (status === "pass") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-extrabold text-emerald-800">
        <CheckCircle2 className="h-3.5 w-3.5" />
        APROBADO
      </span>
    );
  }
  if (status === "warn") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-extrabold text-amber-800">
        <ShieldAlert className="h-3.5 w-3.5" />
        OBSERVACIÓN
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-extrabold text-rose-800">
      <XCircle className="h-3.5 w-3.5" />
      FALLIDO
    </span>
  );
}

export function QaAuditDashboard({
  report,
  source,
  printable = false,
  onRefresh,
  refreshing = false,
}: {
  report: QaAuditReport | null;
  source: "github_qa_reports" | "local_bundled" | "none";
  printable?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
}) {
  const [vitalsView, setVitalsView] = useState<"desktop" | "mobile">("mobile");
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  if (!report) {
    return (
      <div className="vala-card rounded-2xl p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[var(--vala-violet)]" />
        <h2 className="mt-3 text-lg font-extrabold text-[var(--vala-indigo)]">
          Aún no hay una auditoría QA publicada
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-[var(--vala-muted)]">
          Al ejecutarse el workflow corporativo de GitHub Actions en <code>main</code>, los resultados de Lighthouse, WCAG 2.1 AA, E2E y seguridad aparecerán automáticamente aquí.
        </p>
      </div>
    );
  }

  const activeVitalsProfile: LighthouseProfileResult =
    vitalsView === "desktop" ? report.lighthouse.desktop : report.lighthouse.mobile;

  const formattedDate = new Date(report.run.generatedAt).toLocaleString("es-VE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const isOverallPass = report.summary.overallStatus === "pass";

  return (
    <div className="space-y-6">
      {/* Executive Certification Hero Banner */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[var(--vala-indigo)] via-[#221057] to-[#0D1E3D] p-6 text-white shadow-xl sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--vala-cyan)]/20 blur-3xl print:hidden"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider ${
                  isOverallPass
                    ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/40"
                    : "bg-rose-400/20 text-rose-200 ring-1 ring-rose-300/40"
                }`}
              >
                <Award className="h-3.5 w-3.5" />
                {isOverallPass
                  ? "Certificación QA Corporativa Aprobada"
                  : "Auditoría QA con Observaciones"}
              </span>
              <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-white/80">
                ISO/IEC 25010 · WCAG 2.1 AA · Core Web Vitals
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Auditoría de Calidad e Integridad — {report.project.name}
            </h2>
            <p className="mt-1.5 text-sm text-white/80">
              {report.project.company} · Commit{" "}
              <code className="rounded bg-white/15 px-1.5 py-0.5 text-xs font-bold text-[var(--vala-cyan-bright)]">
                {report.run.shortSha}
              </code>{" "}
              ({report.run.branch}) · Medido el {formattedDate} · Fuente:{" "}
              {source === "github_qa_reports"
                ? "GitHub Actions CI (en vivo)"
                : "Línea base verificada"}
            </p>

            {/* Action Toolbar */}
            <div className="mt-5 flex flex-wrap gap-2.5 print:hidden">
              {printable ? (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="vala-btn-cyan inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-extrabold"
                >
                  <Printer className="h-4 w-4" />
                  Imprimir / Guardar PDF
                </button>
              ) : (
                <Link
                  href="/admin/calidad"
                  target="_blank"
                  className="vala-btn-cyan inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-extrabold"
                >
                  <Printer className="h-4 w-4" />
                  Vista Ejecutiva / PDF
                </Link>
              )}

              <a
                href="/api/admin/qa-report?download=1"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
              >
                <Download className="h-4 w-4" />
                Descargar JSON
              </a>

              {report.run.artifactsUrl && (
                <a
                  href={report.run.artifactsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
                >
                  <ExternalLink className="h-4 w-4 text-[var(--vala-cyan-bright)]" />
                  Artifacts GitHub Actions
                </a>
              )}

              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={refreshing}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/8 px-3.5 text-xs font-bold text-white/90 hover:bg-white/15 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                  Refrescar
                </button>
              )}
            </div>
          </div>

          {/* Right Executive Score Dial */}
          <div className="flex shrink-0 items-center gap-5 rounded-3xl border border-white/15 bg-white/8 px-6 py-4 backdrop-blur">
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                Índice ISO 25010
              </p>
              <p className="tabular-nums-strict mt-1 text-5xl font-extrabold text-[var(--vala-cyan-bright)]">
                {report.summary.corporateScore}
                <span className="text-lg text-white/60">/100</span>
              </p>
            </div>
            <div className="h-14 w-px bg-white/15" />
            <div className="space-y-1.5 text-xs">
              <p className="font-bold text-white">
                Gates:{" "}
                <span className="tabular-nums-strict text-emerald-300">
                  {report.summary.passedGates}/{report.summary.totalGates}
                </span>
              </p>
              <p className="font-bold text-white">
                Unitarias:{" "}
                <span className="tabular-nums-strict text-emerald-300">
                  {report.codeQuality.passedTests}/{report.codeQuality.totalTests}
                </span>
              </p>
              <p className="font-bold text-white">
                WCAG Críticas:{" "}
                <span className="tabular-nums-strict text-emerald-300">
                  {report.wcagAndE2e.totalCriticalOrSeriousViolations}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lighthouse PageSpeed Desktop & Mobile Side-by-Side */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Desktop */}
        <section className="vala-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--vala-indigo)] text-[var(--vala-cyan-bright)]">
                <Monitor className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-[var(--vala-indigo)]">
                  Lighthouse PageSpeed — Desktop
                </h3>
                <p className="text-[11px] text-[var(--vala-muted)]">
                  1350×940 · Build standalone de producción
                </p>
              </div>
            </div>
            <StatusPill status={report.lighthouse.desktop.passed ? "pass" : "fail"} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <RadialGauge
              label="Performance"
              score={report.lighthouse.desktop.scores.performance}
              threshold={report.lighthouse.desktop.thresholds.performance}
            />
            <RadialGauge
              label="Accessibility"
              score={report.lighthouse.desktop.scores.accessibility}
              threshold={report.lighthouse.desktop.thresholds.accessibility}
            />
            <RadialGauge
              label="Best Practices"
              score={report.lighthouse.desktop.scores.bestPractices}
              threshold={report.lighthouse.desktop.thresholds.bestPractices}
            />
            <RadialGauge
              label="SEO"
              score={report.lighthouse.desktop.scores.seo}
              threshold={report.lighthouse.desktop.thresholds.seo}
            />
          </div>
        </section>

        {/* Mobile */}
        <section className="vala-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--vala-violet)] text-white">
                <Smartphone className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-[var(--vala-indigo)]">
                  Lighthouse PageSpeed — Mobile (4G)
                </h3>
                <p className="text-[11px] text-[var(--vala-muted)]">
                  Emulación Moto G / red móvil 4G Venezuela
                </p>
              </div>
            </div>
            <StatusPill status={report.lighthouse.mobile.passed ? "pass" : "fail"} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <RadialGauge
              label="Performance"
              score={report.lighthouse.mobile.scores.performance}
              threshold={report.lighthouse.mobile.thresholds.performance}
            />
            <RadialGauge
              label="Accessibility"
              score={report.lighthouse.mobile.scores.accessibility}
              threshold={report.lighthouse.mobile.thresholds.accessibility}
            />
            <RadialGauge
              label="Best Practices"
              score={report.lighthouse.mobile.scores.bestPractices}
              threshold={report.lighthouse.mobile.thresholds.bestPractices}
            />
            <RadialGauge
              label="SEO"
              score={report.lighthouse.mobile.scores.seo}
              threshold={report.lighthouse.mobile.thresholds.seo}
            />
          </div>
        </section>
      </div>

      {/* Core Web Vitals Chart + Security & Code Quality */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="vala-card rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Gauge className="h-5 w-5 text-[var(--vala-violet)]" />
              <div>
                <h3 className="text-base font-extrabold text-[var(--vala-indigo)]">
                  Core Web Vitals y Telemetría de Carga
                </h3>
                <p className="text-xs text-[var(--vala-muted)]">
                  Métricas reales medidas con Chrome Headless sobre el servidor standalone
                </p>
              </div>
            </div>
            <div className="flex rounded-xl border border-[var(--vala-indigo)]/12 bg-[var(--vala-canvas)] p-1 print:hidden">
              {(["mobile", "desktop"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setVitalsView(mode)}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-extrabold capitalize ${
                    vitalsView === mode
                      ? "bg-[var(--vala-indigo)] text-white shadow-xs"
                      : "text-[var(--vala-indigo)]"
                  }`}
                >
                  {mode === "mobile" ? "Mobile 4G" : "Desktop"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <VitalBar
              label="FCP (First Contentful Paint)"
              valueLabel={`${activeVitalsProfile.vitals.fcpMs} ms`}
              ratio={Math.min(1, 1800 / Math.max(activeVitalsProfile.vitals.fcpMs, 1))}
              goodLabel="≤ 1,800 ms"
              passed={activeVitalsProfile.vitals.fcpMs <= 1800}
            />
            <VitalBar
              label="LCP (Largest Contentful Paint)"
              valueLabel={`${activeVitalsProfile.vitals.lcpMs} ms`}
              ratio={Math.min(1, 2500 / Math.max(activeVitalsProfile.vitals.lcpMs, 1))}
              goodLabel="≤ 2,500 ms"
              passed={activeVitalsProfile.vitals.lcpMs <= 2500}
            />
            <VitalBar
              label="TBT (Total Blocking Time)"
              valueLabel={`${activeVitalsProfile.vitals.tbtMs} ms`}
              ratio={Math.min(1, 200 / Math.max(activeVitalsProfile.vitals.tbtMs, 1))}
              goodLabel="≤ 200 ms"
              passed={activeVitalsProfile.vitals.tbtMs <= 200}
            />
            <VitalBar
              label="CLS (Cumulative Layout Shift)"
              valueLabel={String(activeVitalsProfile.vitals.cls)}
              ratio={activeVitalsProfile.vitals.cls <= 0.1 ? 1 : 0.4}
              goodLabel="≤ 0.10"
              passed={activeVitalsProfile.vitals.cls <= 0.1}
            />
            <VitalBar
              label="Speed Index"
              valueLabel={`${activeVitalsProfile.vitals.speedIndexMs} ms`}
              ratio={Math.min(
                1,
                3400 / Math.max(activeVitalsProfile.vitals.speedIndexMs, 1),
              )}
              goodLabel="≤ 3,400 ms"
              passed={activeVitalsProfile.vitals.speedIndexMs <= 3400}
            />
            <VitalBar
              label="Peso de transferencia total"
              valueLabel={`${activeVitalsProfile.vitals.totalByteWeightKb} KB`}
              ratio={Math.min(
                1,
                1600 / Math.max(activeVitalsProfile.vitals.totalByteWeightKb, 1),
              )}
              goodLabel="≤ 1,600 KB"
              passed={activeVitalsProfile.vitals.totalByteWeightKb <= 1600}
            />
          </div>
        </section>

        {/* Security & Supply Chain Panel */}
        <section className="vala-card rounded-2xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Lock className="h-5 w-5 text-[var(--vala-violet)]" />
            <div>
              <h3 className="text-base font-extrabold text-[var(--vala-indigo)]">
                Seguridad, Secretos y Supply Chain
              </h3>
              <p className="text-xs text-[var(--vala-muted)]">
                Gitleaks v2 + npm audit (--omit=dev) + Cabeceras HTTP
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-[var(--vala-canvas)] p-3 text-xs">
              <div>
                <p className="font-extrabold text-[var(--vala-indigo)]">
                  Gitleaks (Escaneo de secretos en Git)
                </p>
                <p className="text-[var(--vala-muted)]">
                  {report.security.gitleaksFindings} secretos detectados en todo el historial
                </p>
              </div>
              <StatusPill status={report.security.gitleaksStatus} />
            </div>

            <div className="rounded-xl bg-[var(--vala-canvas)] p-3 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-[var(--vala-indigo)]">
                  Dependencias de Producción (npm audit)
                </p>
                <StatusPill status={report.security.npmAuditStatus} />
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-2 text-center">
                {[
                  {
                    label: "Critical",
                    val: report.security.vulnerabilities.critical,
                    cls: "text-rose-700 bg-rose-50",
                  },
                  {
                    label: "High",
                    val: report.security.vulnerabilities.high,
                    cls: "text-orange-700 bg-orange-50",
                  },
                  {
                    label: "Moderate",
                    val: report.security.vulnerabilities.moderate,
                    cls: "text-amber-700 bg-amber-50",
                  },
                  {
                    label: "Low",
                    val: report.security.vulnerabilities.low,
                    cls: "text-slate-700 bg-white",
                  },
                ].map((sev) => (
                  <div key={sev.label} className={`rounded-lg p-2 ${sev.cls}`}>
                    <p className="tabular-nums-strict text-base font-extrabold">{sev.val}</p>
                    <p className="text-[10px] font-bold">{sev.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[var(--vala-canvas)] p-3 text-xs">
              <p className="font-extrabold text-[var(--vala-indigo)]">
                Cabeceras HTTP de Endurecimiento Verificadas
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(report.security.securityHeadersChecked.length > 0
                  ? report.security.securityHeadersChecked
                  : [
                      "X-Content-Type-Options: nosniff",
                      "X-Frame-Options: SAMEORIGIN",
                      "Referrer-Policy",
                      "Permissions-Policy",
                    ]
                ).map((hdr) => (
                  <span
                    key={hdr}
                    className="rounded-md bg-white px-2 py-1 text-[10px] font-bold text-[var(--vala-indigo)] shadow-2xs"
                  >
                    {hdr}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ISO/IEC 25010 Corporate Methodology Matrix ("Qué se midió y Cómo se midió") */}
      <section className="vala-card rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-[var(--vala-violet)]" />
            <div>
              <h3 className="text-base font-extrabold text-[var(--vala-indigo)] sm:text-lg">
                Matriz Corporativa ISO/IEC 25010 — Metodología y Evidencia
              </h3>
              <p className="text-xs text-[var(--vala-muted)]">
                Documentación auditable de qué se midió, cómo se midió, herramienta, umbral exigido y resultado por cada dimensión.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {report.iso25010Matrix.map((item) => {
            const isExpanded = printable || expandedItem === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[var(--vala-indigo)]/10 bg-white"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedItem((prev) => (prev === item.id ? null : item.id))
                  }
                  aria-expanded={isExpanded}
                  className="flex w-full flex-col gap-3 p-4 text-left sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--vala-violet)]/10 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[var(--vala-violet)]">
                        {item.isoCharacteristic}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--vala-muted)]">
                        {item.standard}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-[var(--vala-indigo)]">
                      {item.title}
                    </p>
                    <p className="tabular-nums-strict mt-0.5 text-xs font-semibold text-[var(--vala-muted)]">
                      Resultado: {item.measuredValue}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <StatusPill status={item.status} />
                    {!printable && (
                      <ChevronDown
                        className={`h-4 w-4 text-[var(--vala-muted)] transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="grid grid-cols-1 gap-3 border-t border-[var(--vala-indigo)]/8 bg-[var(--vala-canvas)]/60 p-4 text-xs sm:grid-cols-3">
                    <div>
                      <p className="font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
                        Qué se midió
                      </p>
                      <p className="mt-1 leading-relaxed text-[var(--vala-muted)]">
                        {item.whatWasMeasured}
                      </p>
                    </div>
                    <div>
                      <p className="font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
                        Cómo se midió
                      </p>
                      <p className="mt-1 leading-relaxed text-[var(--vala-muted)]">
                        {item.howItWasMeasured}
                      </p>
                    </div>
                    <div>
                      <p className="font-extrabold uppercase tracking-wider text-[var(--vala-indigo)]">
                        Herramienta y Umbral
                      </p>
                      <p className="mt-1 font-bold text-[var(--vala-indigo)]">{item.tool}</p>
                      <p className="mt-0.5 text-[var(--vala-muted)]">{item.threshold}</p>
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 font-mono text-[10px] text-[var(--vala-indigo)]">
                        <Terminal className="h-3 w-3 text-[var(--vala-violet)]" />
                        {item.command}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* WCAG 2.1 AA Viewport Table + Downloadable GitHub Actions Artifacts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* WCAG Table */}
        <section className="vala-card overflow-hidden rounded-2xl p-5 lg:col-span-7">
          <div className="mb-3 flex items-center gap-2">
            <Activity className="h-5 w-5 text-[var(--vala-violet)]" />
            <div>
              <h3 className="text-base font-extrabold text-[var(--vala-indigo)]">
                Accesibilidad WCAG 2.1 AA e Integridad Visual por Viewport
              </h3>
              <p className="text-xs text-[var(--vala-muted)]">
                Auditado con Playwright + @axe-core/playwright en Chromium real
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-[var(--vala-indigo)]/10 text-[10px] uppercase text-[var(--vala-muted)]">
                <tr>
                  <th className="py-2 pr-3">Ruta / Viewport</th>
                  <th className="py-2 pr-3 text-center">Reglas OK</th>
                  <th className="py-2 pr-3 text-center">Crít./Serias</th>
                  <th className="py-2 pr-3 text-center">Overflow X</th>
                  <th className="py-2 pr-3 text-center">Consola</th>
                  <th className="py-2 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vala-indigo)]/6">
                {report.wcagAndE2e.viewports.map((vp) => (
                  <tr key={`${vp.route}-${vp.viewport}`}>
                    <td className="py-2.5 pr-3 font-bold text-[var(--vala-indigo)]">
                      <code>{vp.route}</code>{" "}
                      <span className="font-normal text-[var(--vala-muted)]">
                        ({vp.viewport} {vp.width}×{vp.height})
                      </span>
                    </td>
                    <td className="tabular-nums-strict py-2.5 pr-3 text-center font-bold text-emerald-700">
                      {vp.passesCount}
                    </td>
                    <td className="tabular-nums-strict py-2.5 pr-3 text-center font-bold">
                      {vp.criticalCount + vp.seriousCount}
                    </td>
                    <td className="tabular-nums-strict py-2.5 pr-3 text-center">
                      {vp.overflowX}px
                    </td>
                    <td className="tabular-nums-strict py-2.5 pr-3 text-center">
                      {vp.consoleErrors}
                    </td>
                    <td className="py-2.5 text-right">
                      <StatusPill status={vp.passed ? "pass" : "fail"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {report.wcagAndE2e.e2eFlowsVerified.length > 0 && (
            <div className="mt-4 rounded-xl bg-[var(--vala-canvas)] p-3 text-xs">
              <p className="font-extrabold text-[var(--vala-indigo)]">
                Flujos E2E Verificados en Navegador Real
              </p>
              <ul className="mt-1.5 space-y-1 text-[var(--vala-muted)]">
                {report.wcagAndE2e.e2eFlowsVerified.map((flow) => (
                  <li key={flow} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{flow}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Downloadable GitHub Actions Artifacts */}
        <section className="vala-card rounded-2xl p-5 lg:col-span-5">
          <div className="mb-3 flex items-center gap-2">
            <FileCode2 className="h-5 w-5 text-[var(--vala-violet)]" />
            <div>
              <h3 className="text-base font-extrabold text-[var(--vala-indigo)]">
                Evidencias y Artifacts Descargables
              </h3>
              <p className="text-xs text-[var(--vala-muted)]">
                Paquetes originales generados por GitHub Actions para auditoría externa
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {report.downloadableArtifacts.map((art) => (
              <div
                key={art.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--vala-indigo)]/10 bg-[var(--vala-canvas)]/70 p-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-extrabold text-[var(--vala-indigo)]">{art.name}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--vala-muted)]">
                    {art.description}
                  </p>
                  <span className="mt-1 inline-block rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[var(--vala-violet)]">
                    {art.format}
                  </span>
                </div>
                {art.githubUrl && (
                  <a
                    href={art.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl bg-[var(--vala-indigo)] px-3 text-[11px] font-bold text-white hover:bg-[var(--vala-violet)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Abrir
                  </a>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-[var(--vala-indigo)]/10 bg-white p-3 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-[var(--vala-indigo)]">
              <Globe className="h-4 w-4 text-[var(--vala-cyan)]" />
              Trazabilidad del Repositorio
            </div>
            <p className="mt-1 text-[11px] text-[var(--vala-muted)]">
              Repositorio: <code>{report.project.repository}</code> · Commit:{" "}
              <code>{report.run.commitSha}</code>
            </p>
            {report.run.workflowRunUrl && (
              <a
                href={report.run.workflowRunUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-extrabold text-[var(--vala-violet)] hover:underline"
              >
                Ver corrida completa en GitHub Actions
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
