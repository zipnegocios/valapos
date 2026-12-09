import PDFDocument from "pdfkit";
import type { QaAuditReport } from "@/domain/entities/qa-report";
import type { QaTechnicalDetails } from "@/presentation/lib/qa-technical-details";

const LEGAL_SIZE: [number, number] = [612, 1008]; // 8.5" x 14" (Oficio / Legal)
const INDIGO = "#1A0B5E";
const VIOLET = "#5B21B6";
const MUTED = "#5A5673";
const INK = "#14112B";
const EMERALD = "#047857";
const ROSE = "#BE123C";
const BORDER = "#DCD8EE";
const SURFACE = "#F6F5FC";

function formatReportDate(iso: string): string {
  return new Intl.DateTimeFormat("es-VE", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(iso));
}

function collectPdfBuffer(doc: PDFKit.PDFDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}

function drawSectionHeading(doc: PDFKit.PDFDocument, title: string, y: number): number {
  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(VIOLET)
    .text(title.toUpperCase(), 36, y);
  doc
    .moveTo(36, y + 12)
    .lineTo(576, y + 12)
    .lineWidth(0.75)
    .strokeColor(BORDER)
    .stroke();
  return y + 18;
}

export async function generateExecutiveQaPdf(
  report: QaAuditReport,
  source: "github_qa_reports" | "local_bundled" | "none",
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: LEGAL_SIZE,
    margin: 36,
    info: {
      Title: `Resumen Ejecutivo QA - ${report.project.name} (${report.run.shortSha})`,
      Author: "Gustavo Amarista",
      Subject: "Certificación Ejecutiva de Calidad QA",
    },
  });

  const isPass = report.summary.overallStatus === "pass";
  const dateLabel = formatReportDate(report.run.generatedAt);

  // Header
  doc.font("Helvetica-Bold").fontSize(9).fillColor(VIOLET).text(report.project.company, 36, 34);
  doc
    .font("Helvetica-Bold")
    .fontSize(18)
    .fillColor(INDIGO)
    .text("Certificado Ejecutivo de Calidad QA", 36, 48);
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(
      `Proyecto: ${report.project.name} · ISO/IEC 25010 · WCAG 2.1 AA · Core Web Vitals`,
      36,
      70,
    );

  // Status badge & metadata (right)
  doc
    .roundedRect(408, 34, 168, 22, 6)
    .fillColor(isPass ? "#D1FAE5" : "#FFE4E6")
    .fill();
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(isPass ? EMERALD : ROSE)
    .text(isPass ? "APROBADO PARA PRODUCCIÓN" : "CON OBSERVACIONES", 408, 41, {
      width: 168,
      align: "center",
    });

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(MUTED)
    .text(`Commit: ${report.run.shortSha} (${report.run.branch})`, 360, 62, {
      width: 216,
      align: "right",
    })
    .text(`Medido el: ${dateLabel}`, 360, 73, { width: 216, align: "right" })
    .text(
      `Fuente: ${source === "github_qa_reports" ? "GitHub Actions CI (en vivo)" : "Línea base local"}`,
      360,
      84,
      { width: 216, align: "right" },
    );

  doc.moveTo(36, 98).lineTo(576, 98).lineWidth(1.5).strokeColor(INDIGO).stroke();

  // 1. Resumen Ejecutivo (4 KPI boxes)
  let y = drawSectionHeading(doc, "1. Resumen Ejecutivo", 110);
  const kpis = [
    {
      label: "Controles Aprobados",
      value: `${report.summary.passedGates}/${report.summary.totalGates}`,
    },
    {
      label: "Tests Unitarios",
      value: `${report.codeQuality.passedTests}/${report.codeQuality.totalTests}`,
    },
    {
      label: "Score Corporativo",
      value: `${report.summary.corporateScore}/100`,
    },
    {
      label: "Typecheck / Lint",
      value: `${report.codeQuality.typecheckErrors} / ${report.codeQuality.lintErrors} err.`,
    },
  ];
  kpis.forEach((kpi, idx) => {
    const x = 36 + idx * 136;
    doc.roundedRect(x, y, 128, 42, 6).fillAndStroke(SURFACE, BORDER);
    doc.font("Helvetica").fontSize(7.5).fillColor(MUTED).text(kpi.label, x + 8, y + 7, { width: 112 });
    doc
      .font("Helvetica-Bold")
      .fontSize(13)
      .fillColor(INDIGO)
      .text(kpi.value, x + 8, y + 20, { width: 112 });
  });
  y += 54;

  // 2. Seguridad, Secretos y Supply Chain
  y = drawSectionHeading(doc, "2. Seguridad, Secretos y Supply Chain", y);
  doc.roundedRect(36, y, 540, 82, 6).fillAndStroke("#FFFFFF", BORDER);
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(INDIGO)
    .text("Gitleaks (Escaneo de secretos en Git):", 46, y + 10);
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(EMERALD)
    .text(
      `${report.security.gitleaksFindings} secretos detectados en todo el historial (${report.security.gitleaksStatus.toUpperCase()})`,
      235,
      y + 10,
    );

  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(INDIGO)
    .text("Dependencias de Producción (npm audit):", 46, y + 27);
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(INK)
    .text(
      `Critical: ${report.security.vulnerabilities.critical}  |  High: ${report.security.vulnerabilities.high}  |  Moderate: ${report.security.vulnerabilities.moderate}  |  Low: ${report.security.vulnerabilities.low}`,
      235,
      y + 27,
    );

  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(INDIGO)
    .text("Cabeceras HTTP de Endurecimiento Verificadas:", 46, y + 44);
  doc
    .font("Helvetica")
    .fontSize(7.8)
    .fillColor(MUTED)
    .text(report.security.securityHeadersChecked.join("  ·  "), 46, y + 57, { width: 520 });
  y += 94;

  // 3. Lighthouse Desktop & Mobile + WCAG
  y = drawSectionHeading(doc, "3. Rendimiento, Accesibilidad y SEO (Lighthouse & WCAG 2.1 AA)", y);
  const profiles = [report.lighthouse.desktop, report.lighthouse.mobile] as const;
  profiles.forEach((profile, idx) => {
    const x = 36 + idx * 274;
    doc.roundedRect(x, y, 266, 56, 6).fillAndStroke(SURFACE, BORDER);
    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor(INDIGO)
      .text(
        `Perfil ${profile.preset === "desktop" ? "Escritorio" : "Móvil"} — LCP ${(profile.vitals.lcpMs / 1000).toFixed(2)}s · CLS ${profile.vitals.cls.toFixed(3)}`,
        x + 10,
        y + 8,
      );
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(INK)
      .text(
        `Perf: ${profile.scores.performance}   |   A11y: ${profile.scores.accessibility}   |   Prácticas: ${profile.scores.bestPractices}   |   SEO: ${profile.scores.seo}`,
        x + 10,
        y + 26,
      );
    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(MUTED)
      .text(`FCP: ${profile.vitals.fcpMs}ms · TBT: ${profile.vitals.tbtMs}ms · Peso: ${profile.vitals.totalByteWeightKb} KB`, x + 10, y + 40);
  });
  y += 64;

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(INK)
    .text(
      `WCAG 2.1 AA & E2E: ${report.wcagAndE2e.totalChecksPassed} verificaciones aprobadas · ${report.wcagAndE2e.totalCriticalOrSeriousViolations} violaciones críticas/serias · Flujos: ${report.wcagAndE2e.e2eFlowsVerified.join(", ")}`,
      36,
      y,
      { width: 540 },
    );
  y += 26;

  // 4. Matriz Compacta de los 7 Controles ISO/IEC 25010
  y = drawSectionHeading(doc, "4. Controles de Calidad ISO/IEC 25010", y);
  report.iso25010Matrix.forEach((item, idx) => {
    const rowY = y + idx * 24;
    doc.roundedRect(36, rowY, 540, 21, 4).fillAndStroke(idx % 2 === 0 ? "#FFFFFF" : SURFACE, BORDER);
    doc
      .font("Helvetica-Bold")
      .fontSize(7.8)
      .fillColor(INDIGO)
      .text(item.title, 44, rowY + 6, { width: 220, ellipsis: true });
    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(MUTED)
      .text(item.measuredValue, 270, rowY + 6, { width: 225, ellipsis: true });
    doc
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .fillColor(item.status === "pass" ? EMERALD : ROSE)
      .text(item.status === "pass" ? "APROBADO" : "OBSERVACIÓN", 500, rowY + 6, {
        width: 70,
        align: "right",
      });
  });

  // Footer & Signature (fixed near bottom of single Legal page)
  const sigY = 918;
  doc.moveTo(36, sigY - 12).lineTo(576, sigY - 12).lineWidth(0.75).strokeColor(BORDER).stroke();
  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(INDIGO)
    .text(`${report.project.company} — Plataforma ${report.project.name}`, 36, sigY);
  doc
    .font("Helvetica")
    .fontSize(7.5)
    .fillColor(MUTED)
    .text("Documento oficial generado desde /admin/calidad (Hoja Legal 1/1)", 36, sigY + 12);

  doc.moveTo(370, sigY + 16).lineTo(576, sigY + 16).lineWidth(1).strokeColor(INDIGO).stroke();
  doc
    .font("Helvetica-Oblique")
    .fontSize(12)
    .fillColor(INDIGO)
    .text("Gustavo Amarista", 370, sigY - 2, { width: 206, align: "center" });
  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(INDIGO)
    .text("Gustavo Amarista", 370, sigY + 20, { width: 206, align: "center" });
  doc
    .font("Helvetica")
    .fontSize(7)
    .fillColor(MUTED)
    .text("Responsable de Calidad y Arquitectura · VALA POS", 370, sigY + 31, {
      width: 206,
      align: "center",
    });

  return collectPdfBuffer(doc);
}

export async function generateFullTechnicalQaPdf(
  report: QaAuditReport,
  source: "github_qa_reports" | "local_bundled" | "none",
  techDetails: QaTechnicalDetails,
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: LEGAL_SIZE,
    margin: 36,
    info: {
      Title: `Detalle Técnico QA - ${report.project.name} (${report.run.shortSha})`,
      Author: "Gustavo Amarista",
      Subject: "Reporte Técnico Completo de Auditoría QA",
    },
  });

  const ensureSpace = (needed: number) => {
    if (doc.y + needed > 948) {
      doc.addPage({ size: LEGAL_SIZE, margin: 36 });
    }
  };

  doc.font("Helvetica-Bold").fontSize(9).fillColor(VIOLET).text(report.project.company);
  doc.font("Helvetica-Bold").fontSize(18).fillColor(INDIGO).text("Detalle Técnico Completo de Auditoría QA");
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(
      `Proyecto: ${report.project.name} · Commit: ${report.run.shortSha} (${report.run.branch}) · Medido el ${formatReportDate(report.run.generatedAt)} · Fuente: ${
        source === "github_qa_reports" ? "GitHub Actions CI" : "Línea base local"
      }`,
    );
  doc.moveDown(0.8);

  // 1. Controles ISO/IEC 25010
  doc.font("Helvetica-Bold").fontSize(11).fillColor(VIOLET).text("1. Controles de Calidad ISO/IEC 25010");
  doc.moveDown(0.3);
  for (const item of report.iso25010Matrix) {
    ensureSpace(64);
    doc.font("Helvetica-Bold").fontSize(9).fillColor(INDIGO).text(`• ${item.title} [${item.status.toUpperCase()}]`);
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(MUTED)
      .text(`Característica: ${item.isoCharacteristic} | Estándar: ${item.standard} | Herramienta: ${item.tool}`);
    doc.font("Helvetica").fontSize(8).fillColor(INK).text(`Comando: ${item.command}`);
    doc.font("Helvetica").fontSize(8).fillColor(INK).text(`Medido: ${item.measuredValue} (Umbral: ${item.threshold})`);
    doc.moveDown(0.35);
  }

  // 2. Lighthouse PageSpeed Completo
  ensureSpace(90);
  doc.moveDown(0.4);
  doc.font("Helvetica-Bold").fontSize(11).fillColor(VIOLET).text("2. Lighthouse PageSpeed y Core Web Vitals");
  doc.moveDown(0.3);
  for (const profile of [report.lighthouse.desktop, report.lighthouse.mobile]) {
    ensureSpace(48);
    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor(INDIGO)
      .text(`Perfil ${profile.preset.toUpperCase()} (${profile.url})`);
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(INK)
      .text(
        `Scores -> Performance: ${profile.scores.performance}/${profile.thresholds.performance}, Accessibility: ${profile.scores.accessibility}/${profile.thresholds.accessibility}, Best Practices: ${profile.scores.bestPractices}/${profile.thresholds.bestPractices}, SEO: ${profile.scores.seo}/${profile.thresholds.seo}`,
      );
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor(MUTED)
      .text(
        `Vitals -> FCP: ${profile.vitals.fcpMs}ms | LCP: ${profile.vitals.lcpMs}ms | TBT: ${profile.vitals.tbtMs}ms | CLS: ${profile.vitals.cls} | Speed Index: ${profile.vitals.speedIndexMs}ms | Peso: ${profile.vitals.totalByteWeightKb} KB`,
      );
    doc.moveDown(0.3);
  }

  // 3. Tests Unitarios y Guardrails
  ensureSpace(80);
  doc.moveDown(0.4);
  doc.font("Helvetica-Bold").fontSize(11).fillColor(VIOLET).text("3. Tests Unitarios y Guardrails de Código");
  doc.moveDown(0.25);
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(INK)
    .text(
      `Tests aprobados: ${report.codeQuality.passedTests}/${report.codeQuality.totalTests} (${report.codeQuality.totalTestFiles} archivos) · Typecheck errores: ${report.codeQuality.typecheckErrors} · Lint errores: ${report.codeQuality.lintErrors}`,
    );
  doc.moveDown(0.2);
  for (const file of techDetails.testFiles) {
    ensureSpace(14);
    doc.font("Helvetica").fontSize(7.8).fillColor(MUTED).text(`  - ${file}`);
  }

  // 4. Seguridad y Dependencias
  ensureSpace(80);
  doc.moveDown(0.5);
  doc.font("Helvetica-Bold").fontSize(11).fillColor(VIOLET).text("4. Seguridad, Secretos y Listado de Dependencias");
  doc.moveDown(0.25);
  doc
    .font("Helvetica")
    .fontSize(8.5)
    .fillColor(INK)
    .text(
      `Gitleaks: ${report.security.gitleaksFindings} hallazgos | npm audit -> Critical: ${report.security.vulnerabilities.critical}, High: ${report.security.vulnerabilities.high}, Moderate: ${report.security.vulnerabilities.moderate}, Low: ${report.security.vulnerabilities.low}`,
    );
  doc.moveDown(0.25);
  for (const dep of techDetails.dependencies) {
    ensureSpace(13);
    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(dep.scope === "production" ? INK : MUTED)
      .text(`  [${dep.scope === "production" ? "PROD" : "DEV"}] ${dep.name}: ${dep.version}`);
  }

  // Signature
  ensureSpace(65);
  doc.moveDown(1);
  doc.font("Helvetica-Oblique").fontSize(12).fillColor(INDIGO).text("Gustavo Amarista", { align: "right" });
  doc
    .font("Helvetica-Bold")
    .fontSize(8)
    .fillColor(INDIGO)
    .text("Gustavo Amarista — Responsable de Calidad y Arquitectura · VALA POS", { align: "right" });

  return collectPdfBuffer(doc);
}
