import fs from "node:fs";
import path from "node:path";

export interface DependencyEntry {
  name: string;
  version: string;
  scope: "production" | "development";
}

export interface QaTechnicalDetails {
  dependencies: DependencyEntry[];
  testFiles: string[];
}

function collectTestFiles(dir: string, baseDir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTestFiles(fullPath, baseDir));
    } else if (entry.isFile() && /\.(test|spec)\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      results.push(path.relative(baseDir, fullPath).replace(/\\/g, "/"));
    }
  }

  return results.sort();
}

export function loadQaTechnicalDetails(): QaTechnicalDetails {
  const rootDir = process.cwd();
  const dependencies: DependencyEntry[] = [];

  try {
    const pkgRaw = fs.readFileSync(path.join(rootDir, "package.json"), "utf8");
    const pkg = JSON.parse(pkgRaw) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    for (const [name, version] of Object.entries(pkg.dependencies ?? {})) {
      dependencies.push({ name, version, scope: "production" });
    }
    for (const [name, version] of Object.entries(pkg.devDependencies ?? {})) {
      dependencies.push({ name, version, scope: "development" });
    }
  } catch {
    // Ignore if package.json cannot be read
  }

  dependencies.sort((a, b) => a.name.localeCompare(b.name));
  const testFiles = collectTestFiles(path.join(rootDir, "tests"), rootDir);

  return { dependencies, testFiles };
}
