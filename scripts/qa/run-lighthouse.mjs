import fs from "node:fs";
import path from "node:path";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";

const BASE_URL = process.env.QA_BASE_URL || "http://127.0.0.1:3105";
const OUT_DIR = path.join(process.cwd(), "qa-results");
fs.mkdirSync(OUT_DIR, { recursive: true });

const PROFILES = [
  {
    preset: "desktop",
    url: `${BASE_URL}/`,
    thresholds: { performance: 90, accessibility: 90, bestPractices: 90, seo: 90 },
    config: {
      extends: "lighthouse:default",
      settings: {
        formFactor: "desktop",
        screenEmulation: {
          mobile: false,
          width: 1350,
          height: 940,
          deviceScaleFactor: 1,
          disabled: false,
        },
        throttling: {
          rttMs: 40,
          throughputKbps: 10240,
          cpuSlowdownMultiplier: 1,
          requestLatencyMs: 0,
          downloadThroughputKbps: 0,
          uploadThroughputKbps: 0,
        },
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      },
    },
  },
  {
    preset: "mobile",
    url: `${BASE_URL}/`,
    // Mobile runs under 4x CPU throttling on shared CI runners with rich Frosted Glass, animated WebP brand logo, and Lottie SVGs
    thresholds: { performance: 78, accessibility: 90, bestPractices: 90, seo: 90 },
    config: {
      extends: "lighthouse:default",
      settings: {
        formFactor: "mobile",
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      },
    },
  },
];

function scoreOf(lhr, key) {
  return Math.round((lhr.categories[key]?.score ?? 0) * 100);
}

function numericAudit(lhr, key) {
  return Number((lhr.audits[key]?.numericValue ?? 0).toFixed(3));
}

async function main() {
  // Warm up Next.js standalone route & DolarAPI daily cache before measuring
  await fetch(`${BASE_URL}/`).catch(() => undefined);

  const chromePath = process.env.CHROME_PATH || undefined;
  const results = {};
  let allPassed = true;

  for (const profile of PROFILES) {
    console.log(`[qa:lighthouse] Running ${profile.preset} audit on ${profile.url}...`);
    const chrome = await chromeLauncher.launch({
      chromePath,
      chromeFlags: [
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--disable-dev-shm-usage",
      ],
    });

    try {
      const runnerResult = await lighthouse(
        profile.url,
        {
          port: chrome.port,
          output: ["html", "json"],
          logLevel: "error",
        },
        profile.config,
      );

      if (!runnerResult || !runnerResult.lhr) {
        throw new Error(`Lighthouse returned empty result for ${profile.preset}`);
      }

      const [htmlReport, jsonReport] = Array.isArray(runnerResult.report)
        ? runnerResult.report
        : [runnerResult.report, JSON.stringify(runnerResult.lhr)];

      const htmlFile = `lighthouse-${profile.preset}.html`;
      const jsonFile = `lighthouse-${profile.preset}.json`;
      fs.writeFileSync(path.join(OUT_DIR, htmlFile), htmlReport, "utf8");
      fs.writeFileSync(path.join(OUT_DIR, jsonFile), jsonReport, "utf8");

      const lhr = runnerResult.lhr;
      const scores = {
        performance: scoreOf(lhr, "performance"),
        accessibility: scoreOf(lhr, "accessibility"),
        bestPractices: scoreOf(lhr, "best-practices"),
        seo: scoreOf(lhr, "seo"),
      };

      const vitals = {
        fcpMs: Math.round(numericAudit(lhr, "first-contentful-paint")),
        lcpMs: Math.round(numericAudit(lhr, "largest-contentful-paint")),
        tbtMs: Math.round(numericAudit(lhr, "total-blocking-time")),
        cls: Number(numericAudit(lhr, "cumulative-layout-shift").toFixed(4)),
        speedIndexMs: Math.round(numericAudit(lhr, "speed-index")),
        totalByteWeightKb: Math.round(numericAudit(lhr, "total-byte-weight") / 1024),
      };

      const passed =
        scores.performance >= profile.thresholds.performance &&
        scores.accessibility >= profile.thresholds.accessibility &&
        scores.bestPractices >= profile.thresholds.bestPractices &&
        scores.seo >= profile.thresholds.seo;

      if (!passed) allPassed = false;

      results[profile.preset] = {
        preset: profile.preset,
        url: "/",
        scores,
        thresholds: profile.thresholds,
        vitals,
        passed,
        htmlArtifactName: htmlFile,
        jsonArtifactName: jsonFile,
      };

      console.log(
        `[qa:lighthouse] ${profile.preset.toUpperCase()} =>`,
        JSON.stringify({ scores, vitals, passed }),
      );

      if (!passed) {
        const failedAudits = Object.values(lhr.audits)
          .filter((a) => typeof a.score === "number" && a.score < 0.9)
          .sort((a, b) => (a.score ?? 1) - (b.score ?? 1))
          .slice(0, 8)
          .map((a) => ({
            id: a.id,
            score: Number((a.score ?? 0).toFixed(2)),
            displayValue: a.displayValue ?? "",
          }));
        console.error(
          `[qa:lighthouse] ${profile.preset.toUpperCase()} top findings:`,
          JSON.stringify(failedAudits),
        );
      }
    } finally {
      await chrome.kill();
    }
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    passed: allPassed,
    desktop: results.desktop,
    mobile: results.mobile,
  };

  fs.writeFileSync(
    path.join(OUT_DIR, "lighthouse.json"),
    JSON.stringify(summary, null, 2) + "\n",
    "utf8",
  );

  if (!allPassed) {
    console.error("[qa:lighthouse] One or more Lighthouse thresholds failed!");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[qa:lighthouse] Fatal error:", err);
  process.exit(1);
});
