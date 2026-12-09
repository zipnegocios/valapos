import fs from "node:fs";
import path from "node:path";
import type { QaAuditReport } from "@/domain/entities/qa-report";

const DEFAULT_REMOTE_QA_URL =
  "https://raw.githubusercontent.com/zipnegocios/valaweb/qa-reports/qa-report.json";

export interface LoadedQaReport {
  report: QaAuditReport | null;
  source: "github_qa_reports" | "local_bundled" | "none";
}

export async function loadLatestQaReport(
  options?: { bypassCache?: boolean },
): Promise<LoadedQaReport> {
  const baseUrl = process.env.QA_REPORT_URL?.trim() || DEFAULT_REMOTE_QA_URL;
  const bypassCache = Boolean(options?.bypassCache);
  const remoteUrl = bypassCache
    ? `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}t=${Date.now()}`
    : baseUrl;

  const githubToken =
    process.env.QA_GITHUB_TOKEN?.trim() || process.env.GITHUB_TOKEN?.trim();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (githubToken) {
    headers.Authorization = `Bearer ${githubToken}`;
  }

  try {
    const res = await fetch(remoteUrl, {
      method: "GET",
      headers,
      ...(bypassCache ? { cache: "no-store" as const } : { next: { revalidate: 60 } }),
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
