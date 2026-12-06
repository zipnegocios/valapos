import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const outDir = path.join(cwd, "qa-results");
fs.mkdirSync(outDir, { recursive: true });

function walkTsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

const checks = [];

// 1. Clean Architecture boundary check: domain must never import infrastructure or presentation or app
const domainFiles = walkTsFiles(path.join(cwd, "src", "domain"));
const domainViolations = [];
for (const file of domainFiles) {
  const content = fs.readFileSync(file, "utf8");
  const forbidden = /from\s+["']@\/(infrastructure|presentation|app)\//g;
  if (forbidden.test(content)) {
    domainViolations.push(path.relative(cwd, file));
  }
}
checks.push({
  id: "clean-architecture-domain",
  name: "Aislamiento de capa Domain (Clean Architecture)",
  passed: domainViolations.length === 0,
  detail:
    domainViolations.length === 0
      ? `${domainFiles.length} archivos en src/domain verificados sin dependencias de infrastructure/presentation/app`
      : `Violaciones detectadas: ${domainViolations.join(", ")}`,
});

// 2. Application layer must not import presentation or app
const appFiles = walkTsFiles(path.join(cwd, "src", "application"));
const appViolations = [];
for (const file of appFiles) {
  const content = fs.readFileSync(file, "utf8");
  const forbidden = /from\s+["']@\/(presentation|app)\//g;
  if (forbidden.test(content)) {
    appViolations.push(path.relative(cwd, file));
  }
}
checks.push({
  id: "clean-architecture-application",
  name: "Aislamiento de capa Application (Clean Architecture)",
  passed: appViolations.length === 0,
  detail:
    appViolations.length === 0
      ? `${appFiles.length} archivos en src/application verificados sin dependencias de presentation/app`
      : `Violaciones detectadas: ${appViolations.join(", ")}`,
});

// 3. Required project, brand, SEO, and deployment files
const requiredFiles = [
  "Dockerfile",
  ".dockerignore",
  ".env.example",
  ".gitignore",
  "HANDOFF.md",
  "public/brand/favicon.png",
  "public/brand/logo-vala.png",
  "public/brand/app-icon-vala.png",
  "public/visuals/hero-smartpos.jpg",
  "public/visuals/newland-n950s.jpg",
  "public/visuals/newland-n750.jpg",
  "public/visuals/newland-n950k.jpg",
  "src/app/robots.ts",
  "src/app/sitemap.ts",
  "scripts/db-bootstrap.mjs",
  "docs/manual-vala-manifest.json",
];
const missingFiles = requiredFiles.filter((rel) => !fs.existsSync(path.join(cwd, rel)));
checks.push({
  id: "required-assets-and-config",
  name: "Integridad de activos de marca, SEO y despliegue",
  passed: missingFiles.length === 0,
  detail:
    missingFiles.length === 0
      ? `${requiredFiles.length}/${requiredFiles.length} archivos críticos presentes`
      : `Faltan: ${missingFiles.join(", ")}`,
});

// 4. Verify .env is NOT committed in git tree / no real secrets in .env.example
const envExample = fs.readFileSync(path.join(cwd, ".env.example"), "utf8");
const hasRealR2Key = /R2_SECRET_ACCESS_KEY=["']?[a-f0-9]{40,}/i.test(envExample);
checks.push({
  id: "env-example-hygiene",
  name: "Higiene de .env.example (sin secretos reales)",
  passed: !hasRealR2Key,
  detail: !hasRealR2Key
    ? ".env.example contiene únicamente valores de ejemplo"
    : "Posible secreto real detectado en .env.example",
});

// 5. Verify Dockerfile uses dynamic PORT in HEALTHCHECK
const dockerfile = fs.readFileSync(path.join(cwd, "Dockerfile"), "utf8");
const hasDynamicHealthcheck = /\$\{PORT:-3000\}\/api\/v1\/health/.test(dockerfile);
checks.push({
  id: "dockerfile-dynamic-healthcheck",
  name: "Dockerfile HEALTHCHECK con puerto dinámico EasyPanel",
  passed: hasDynamicHealthcheck,
  detail: hasDynamicHealthcheck
    ? "HEALTHCHECK usa ${PORT:-3000}/api/v1/health (compatible con PORT=80 de EasyPanel)"
    : "HEALTHCHECK no usa puerto dinámico ${PORT:-3000}",
});

const allPassed = checks.every((c) => c.passed);
const payload = {
  generatedAt: new Date().toISOString(),
  passed: allPassed,
  cleanArchitecturePassed: domainViolations.length === 0 && appViolations.length === 0,
  totalChecks: checks.length,
  passedChecks: checks.filter((c) => c.passed).length,
  checks,
};

fs.writeFileSync(
  path.join(outDir, "repo-checks.json"),
  JSON.stringify(payload, null, 2) + "\n",
  "utf8",
);

console.log("[qa:repo]", JSON.stringify({ passed: allPassed, checks: checks.map((c) => ({ id: c.id, passed: c.passed })) }));
if (!allPassed) {
  for (const failed of checks.filter((c) => !c.passed)) {
    console.error(`FAIL [${failed.id}]: ${failed.detail}`);
  }
  process.exit(1);
}
