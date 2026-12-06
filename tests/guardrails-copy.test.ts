import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PUBLIC_FILES_DIRS = [
  path.join(process.cwd(), "src", "presentation", "components", "landing"),
  path.join(process.cwd(), "src", "presentation", "components", "navigation"),
  path.join(process.cwd(), "src", "presentation", "components", "acquisition"),
  path.join(process.cwd(), "src", "presentation", "components", "simulator"),
];

const EXTRA_PUBLIC_FILES = [
  path.join(process.cwd(), "src", "app", "layout.tsx"),
  path.join(process.cwd(), "src", "app", "page.tsx"),
  path.join(process.cwd(), "src", "app", "simulador", "page.tsx"),
];

const FORBIDDEN_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "SENIAT", regex: /\bseniat\b/i },
  { label: "Facturación fiscal", regex: /facturaci[oó]n\s+fiscal/i },
  { label: "Multicaja", regex: /\bmulticaja\b/i },
  { label: "Multisucursal", regex: /\bmultisucursal(es)?\b/i },
  { label: "Arqueo ciego", regex: /arqueo\s+ciego/i },
  { label: "Auditoría ciega", regex: /auditor[ií]a\s+ciega/i },
  { label: "ERP completo", regex: /\berp\s+completo\b/i },
  { label: "Cero fraude", regex: /cero\s+fraude/i },
  { label: "Cero discrepancias", regex: /cero\s+discrepancias/i },
  { label: "Seguridad absoluta", regex: /seguridad\s+absoluta/i },
  { label: "Control absoluto", regex: /control\s+absoluto/i },
  { label: "Multiplica tus ganancias", regex: /multiplica\s+tus\s+ganancias/i },
  { label: "Lorem ipsum", regex: /lorem\s+ipsum/i },
];

function collectTsxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".tsx") || f.endsWith(".ts"))
    .map((f) => path.join(dir, f));
}

describe("Public website copy guardrails audit", () => {
  const files = [
    ...PUBLIC_FILES_DIRS.flatMap(collectTsxFiles),
    ...EXTRA_PUBLIC_FILES.filter((f) => fs.existsSync(f)),
  ];

  it("scans all public landing and simulator files", () => {
    expect(files.length).toBeGreaterThanOrEqual(12);
  });

  it("contains ZERO forbidden commercial claims, SENIAT/fiscal references, or placeholders", () => {
    const violations: string[] = [];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      for (const rule of FORBIDDEN_PATTERNS) {
        if (rule.regex.test(content)) {
          violations.push(`${path.basename(filePath)} matched forbidden rule: ${rule.label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("includes Solutions Systems 2526 C.A and all 3 verified Newland models", () => {
    const allContent = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
    expect(allContent).toContain("Solutions Systems 2526 C.A");
    expect(allContent).toContain("Newland N950S");
    expect(allContent).toContain("Newland N750");
    expect(allContent).toContain("Newland N950K");
    expect(allContent).toContain("VALI IA");
  });

  it("uses zero Unicode emojis, zero Sparkles icons, and replaces MessageCircle with official WhatsAppIcon", () => {
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    const violations: string[] = [];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf8");
      const base = path.basename(filePath);
      if (emojiRegex.test(content)) {
        violations.push(`${base} contains Unicode emoji`);
      }
      if (/\bSparkles\b/.test(content)) {
        violations.push(`${base} uses forbidden Sparkles icon`);
      }
      if (/\bMessageCircle\b/.test(content)) {
        violations.push(`${base} uses generic MessageCircle instead of official WhatsAppIcon`);
      }
    }

    const allContent = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
    expect(allContent).toContain("WhatsAppIcon");
    expect(violations).toEqual([]);
  });
});
