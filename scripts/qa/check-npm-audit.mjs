import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const outDir = path.join(cwd, "qa-results");
fs.mkdirSync(outDir, { recursive: true });

const baselinePath = path.join(cwd, "scripts", "qa", "npm-audit-baseline.json");
const baseline = fs.existsSync(baselinePath)
  ? JSON.parse(fs.readFileSync(baselinePath, "utf8"))
  : { maxAllowed: { critical: 0, high: 0 }, allowedAdvisories: [] };

const allowedAdvisories = new Set(baseline.allowedAdvisories || []);

const cmd = process.platform === "win32" ? "npm.cmd" : "npm";
const result = spawnSync(cmd, ["audit", "--omit=dev", "--json"], {
  cwd,
  encoding: "utf8",
  shell: process.platform === "win32",
});

let parsed = null;
try {
  parsed = JSON.parse(result.stdout || "{}");
} catch {
  parsed = null;
}

if (!parsed || !parsed.metadata?.vulnerabilities) {
  console.error("[qa:audit-deps] Could not parse npm audit JSON output:", result.stderr);
  process.exit(1);
}

const vulns = parsed.metadata.vulnerabilities;
const advisories = Object.entries(parsed.vulnerabilities || {});

const blockingFindings = [];
for (const [pkg, info] of advisories) {
  const severity = info?.severity;
  if (severity === "high" || severity === "critical") {
    if (!allowedAdvisories.has(pkg)) {
      blockingFindings.push({
        package: pkg,
        severity,
        range: info?.range ?? "",
        fixAvailable: Boolean(info?.fixAvailable),
      });
    }
  }
}

const passed =
  blockingFindings.length === 0 &&
  (vulns.critical ?? 0) <= (baseline.maxAllowed?.critical ?? 0) &&
  (vulns.high ?? 0) <= (baseline.maxAllowed?.high ?? 0);

const report = {
  generatedAt: new Date().toISOString(),
  scope: "production-dependencies (--omit=dev)",
  passed,
  vulnerabilities: {
    critical: vulns.critical ?? 0,
    high: vulns.high ?? 0,
    moderate: vulns.moderate ?? 0,
    low: vulns.low ?? 0,
    total: vulns.total ?? 0,
  },
  newHighOrCritical: blockingFindings.length,
  blockingFindings,
};

fs.writeFileSync(
  path.join(outDir, "npm-audit.json"),
  JSON.stringify(report, null, 2) + "\n",
  "utf8",
);

console.log("[qa:audit-deps]", JSON.stringify(report));
if (!passed) {
  console.error(
    "[qa:audit-deps] Blocking high/critical production vulnerabilities detected:",
    blockingFindings,
  );
  process.exit(1);
}
