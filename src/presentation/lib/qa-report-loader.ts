import fs from "node:fs";
import path from "node:path";
import type { QaAuditReport } from "@/domain/entities/qa-report";

const DEFAULT_REMOTE_QA_URL =
  "https://raw.githubusercontent.com/zipnegocios/valaweb/qa-reports/qa-report.json";

export interface LoadedQaReport {
  report: QaAuditReport | null;
  source: "github_qa_reports" | "local_bundled" | "none";
}

export async function loadLatestQaReport(): Promise<LoadedQaReport> {
  const remoteUrl = process.env.QA_REPORT_URL?.trim() || DEFAULT_REMOTE_QA_URL;

  try {
    const res = await fetch(remoteUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });

    if (res.ok) {
      const json = (await res.json()) as QaAuditReport;
      if (json && json.schemaVersion === "1.0" && json.summary) {
        return { report: json, source: "github_qa_reports" };
      }
    }
  } catch {
    // Fall back to bundled public/qa-report.json
  }

  const localPath = path.join(process.cwd(), "public", "qa-report.json");
  if (fs.existsSync(localPath)) {
    try {
      const raw = fs.readFileSync(localPath, "utf8");
      const json = JSON.parse(raw) as QaAuditReport;
      if (json && json.schemaVersion === "1.0" && json.summary) {
        return { report: json, source: "local_bundled" };
      }
    } catch {
      return { report: null, source: "none" };
    }
  }

  return { report: null, source: "none" };
}
