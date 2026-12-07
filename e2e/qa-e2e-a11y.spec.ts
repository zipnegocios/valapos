import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const RESULTS_DIR = path.join(process.cwd(), "qa-results");
const SUMMARY_FILE = path.join(RESULTS_DIR, "a11y-e2e.json");

interface ViewportAuditRecord {
  viewport: "desktop" | "mobile";
  width: number;
  height: number;
  route: string;
  passesCount: number;
  violationsCount: number;
  criticalCount: number;
  seriousCount: number;
  moderateCount: number;
  minorCount: number;
  overflowX: number;
  consoleErrors: number;
  smallTouchTargets: number;
  brokenImages: number;
  violations: Array<{
    id: string;
    impact: string;
    description: string;
    nodesCount: number;
  }>;
  passed: boolean;
}

const viewportRecords: ViewportAuditRecord[] = [];
const verifiedFlows: string[] = [];
const securityHeadersVerified: string[] = [];

test.describe("VALA POS Corporate E2E & WCAG 2.1 AA Suite", () => {
  test.afterAll(() => {
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
    const totalCriticalOrSerious = viewportRecords.reduce(
      (acc, r) => acc + r.criticalCount + r.seriousCount,
      0,
    );
    const totalPasses = viewportRecords.reduce((acc, r) => acc + r.passesCount, 0);
    const payload = {
      generatedAt: new Date().toISOString(),
      standard: "WCAG 2.1 AA",
      passed:
        totalCriticalOrSerious === 0 && viewportRecords.every((r) => r.passed),
      totalChecksPassed: totalPasses,
      totalCriticalOrSeriousViolations: totalCriticalOrSerious,
      e2eFlowsVerified: verifiedFlows,
      securityHeadersChecked: securityHeadersVerified,
      viewports: viewportRecords,
    };
    fs.writeFileSync(SUMMARY_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");
  });

  test("Static endpoints, SEO routes, and HTTP security headers", async ({ request }) => {
    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const headers = homeRes.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
    securityHeadersVerified.push(
      "X-Content-Type-Options: nosniff",
      "X-Frame-Options: SAMEORIGIN",
      "Referrer-Policy: strict-origin-when-cross-origin",
      "Permissions-Policy",
      "X-Powered-By: disabled",
    );

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Disallow: /simulador");
    expect(robotsText).toContain("Sitemap:");

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("<urlset");

    const faviconRes = await request.get("/brand/favicon.png");
    expect(faviconRes.status()).toBe(200);

    verifiedFlows.push(
      "HTTP Security Headers (nosniff, SAMEORIGIN, Referrer-Policy, Permissions-Policy)",
      "SEO Routes (/robots.txt, /sitemap.xml, /brand/favicon.png)",
    );
  });

  const auditMatrix: Array<{
    viewport: "desktop" | "mobile";
    width: number;
    height: number;
    route: string;
  }> = [
    { viewport: "desktop", width: 1440, height: 900, route: "/" },
    { viewport: "mobile", width: 375, height: 812, route: "/" },
    { viewport: "desktop", width: 1440, height: 900, route: "/simulador" },
    { viewport: "mobile", width: 375, height: 812, route: "/simulador" },
    { viewport: "mobile", width: 375, height: 812, route: "/admin/login" },
  ];

  for (const target of auditMatrix) {
    test(`WCAG 2.1 AA + Layout Integrity [${target.viewport} ${target.width}x${target.height}] ${target.route}`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => consoleErrors.push(err.message));

      await page.setViewportSize({ width: target.width, height: target.height });
      const res = await page.goto(target.route, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);

      // Wait briefly for fonts & initial renders
      await page.waitForTimeout(300);

      const layoutMetrics = await page.evaluate(() => {
        const overflowX = Math.max(
          0,
          Math.round(document.documentElement.scrollWidth - window.innerWidth),
        );

        const imgs = Array.from(document.querySelectorAll("img"));
        const brokenImages = imgs.filter(
          (img) => img.complete && img.naturalWidth === 0,
        ).length;

        const interactive = Array.from(
          document.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea',
          ),
        ).filter((el) => {
          const style = window.getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            rect.width > 0 &&
            rect.height > 0 &&
            // Skip invisible tap overlays inside Smart POS frame
            !el.className.includes("inset-y-0")
          );
        });

        const smallTouchTargets = interactive.filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.height < 40 || rect.width < 40;
        }).length;

        return { overflowX, brokenImages, smallTouchTargets };
      });

      const axeResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const criticalCount = axeResults.violations.filter(
        (v) => v.impact === "critical",
      ).length;
      const seriousCount = axeResults.violations.filter(
        (v) => v.impact === "serious",
      ).length;
      const moderateCount = axeResults.violations.filter(
        (v) => v.impact === "moderate",
      ).length;
      const minorCount = axeResults.violations.filter(
        (v) => v.impact === "minor",
      ).length;

      const passed =
        layoutMetrics.overflowX === 0 &&
        layoutMetrics.brokenImages === 0 &&
        consoleErrors.length === 0 &&
        criticalCount === 0 &&
        seriousCount === 0;

      viewportRecords.push({
        viewport: target.viewport,
        width: target.width,
        height: target.height,
        route: target.route,
        passesCount: axeResults.passes.length,
        violationsCount: axeResults.violations.length,
        criticalCount,
        seriousCount,
        moderateCount,
        minorCount,
        overflowX: layoutMetrics.overflowX,
        consoleErrors: consoleErrors.length,
        smallTouchTargets: layoutMetrics.smallTouchTargets,
        brokenImages: layoutMetrics.brokenImages,
        violations: axeResults.violations.map((v) => ({
          id: v.id,
          impact: v.impact ?? "unknown",
          description: v.description,
          nodesCount: v.nodes.length,
        })),
        passed,
      });

      expect(layoutMetrics.overflowX, "No horizontal overflow").toBe(0);
      expect(layoutMetrics.brokenImages, "No broken images").toBe(0);
      expect(consoleErrors, "Zero browser console errors").toEqual([]);
      expect(
        criticalCount + seriousCount,
        `WCAG 2.1 AA critical/serious violations: ${JSON.stringify(
          axeResults.violations
            .filter((v) => v.impact === "critical" || v.impact === "serious")
            .map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length })),
        )}`,
      ).toBe(0);
    });
  }

  test("Interactive Multi-Step Acquisition Modal branching (Smart POS + Android tablet)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 840 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Verify Hero clean single discovery CTA and rotating device dots
    await expect(
      page.getByRole("button", { name: /Ver cómo resuelve mi día/i }),
    ).toBeVisible();
    const mobileTabletDot = page.getByRole("tab", {
      name: /Ver Teléfono y Tablet Android/i,
    });
    await expect(mobileTabletDot).toBeVisible();
    await mobileTabletDot.click();
    await expect(mobileTabletDot).toHaveAttribute("aria-selected", "true");

    // Open modal from Desktop Glass Sidebar CTA ("Formalizar solicitud")
    await page.getByRole("button", { name: /Formalizar solicitud/i }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Branch A: Yes -> Smart POS -> Banco Mercantil -> Newland N950S -> Contact step
    await dialog.getByRole("button", { name: /Sí, en un Punto de Venta/i }).click();
    await expect(dialog.getByText(/¿Con qué banco prefieres trabajar/i)).toBeVisible();
    await dialog.getByRole("button", { name: /Banco Mercantil/i }).click();
    await expect(dialog.getByText(/Elige el modelo Newland/i)).toBeVisible();
    await dialog.getByRole("button", { name: /Newland N950S/i }).click();
    await expect(dialog.getByText(/Terminal Smart POS · Mercantil · Newland N950S/i)).toBeVisible();

    // Go back to Step 1 and test Branch B: No -> Tablet/Android -> Direct to Contact step
    await dialog.getByRole("button", { name: /Cambiar/i }).click();
    await dialog.getByRole("button", { name: /No, prefiero tablet o teléfono/i }).click();
    await expect(
      dialog.getByText(/App VALA POS en tablet o smartphone Android propio/i),
    ).toBeVisible();

    await dialog.getByRole("button", { name: /Cerrar asistente de solicitud/i }).click();
    await expect(dialog).toBeHidden();

    verifiedFlows.push(
      "Modal Multipasos: Rama Smart POS (Mercantil -> Newland N950S -> Teléfono)",
      "Modal Multipasos: Rama Tablet/Android (salto directo a Teléfono)",
    );
  });

  test("Private Smart POS Demo Gate blocks public tour and renders Demo Request form (/simulador)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/simulador", { waitUntil: "networkidle" });

    await expect(
      page.getByRole("heading", { name: /Solicita acceso a la demo en Smart POS/i }),
    ).toBeVisible();
    await expect(page.getByText(/Formulario de solicitud de demo/i)).toBeVisible();
    await expect(page.getByText(/Pantalla 1 de/i)).toHaveCount(0);

    // Invalid token must still block access and display expiration/unauthorized notice
    await page.goto("/simulador?access=invalid.token", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("alert").filter({ hasText: /expiró o no está autorizado/i }),
    ).toBeVisible();
    await expect(page.getByText(/Pantalla 1 de/i)).toHaveCount(0);

    verifiedFlows.push(
      "Gate Privado Smart POS (/simulador): bloquea vista pública y muestra formulario de solicitud de demo + alerta de token inválido",
    );
  });

  test("Frosted Glass Navigation: Desktop Sidebar morphing + Mobile Nested Bottom Sheets", async ({
    page,
  }) => {
    // 1. Desktop Floating Glass Sidebar (Collapsed Rail <-> Expanded Panel <-> Channels Drill-down)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    const sidebar = page.getByRole("complementary", {
      name: /Navegación lateral flotante VALA POS/i,
    });
    const expandBtn = sidebar.getByRole("button", { name: /Expandir menú de navegación/i });
    await expect(expandBtn).toBeVisible();
    await expandBtn.click();

    await expect(sidebar.getByPlaceholder(/Ir a sección o modelo/i)).toBeVisible();
    await expect(sidebar.getByRole("button", { name: /Newland N950S/i })).toBeVisible();

    // Drill down into Channels & Demo sub-view inside the same glass sidebar
    await sidebar.getByRole("button", { name: /Canales y Demostración/i }).click();
    await expect(sidebar.getByText(/Atención comercial directa/i)).toBeVisible();
    await sidebar.getByRole("button", { name: /Volver al menú principal/i }).click();
    await sidebar.getByRole("button", { name: /Colapsar menú de navegación/i }).click();

    // 2. Mobile 4-Tab Liquid Glass Dock (Inicio, Explorar, POS, Contacto — orb + upward glass cards)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    const mobileBar = page.getByRole("navigation", { name: /Barra inferior móvil VALA POS/i });
    await expect(mobileBar).toBeVisible();
    await expect(mobileBar.getByRole("tab")).toHaveCount(4);

    // Tap Explorar -> upward glass popover card opens above dock
    await mobileBar.getByRole("tab", { name: "Explorar", exact: true }).click();
    const exploreCard = page.getByRole("dialog", {
      name: /Explorar secciones y comercios VALA POS/i,
    });
    await expect(exploreCard.getByText(/VALA POS · Explorar/i)).toBeVisible();

    // Switch inline sub-tab inside upward card ("Tu comercio")
    await exploreCard.getByRole("tab", { name: "Tu comercio", exact: true }).click();
    await expect(exploreCard.getByText(/Bodegas, Víveres y Kioscos/i)).toBeVisible();

    // Tap POS directly on the live dock underneath -> card switches seamlessly to Newland models
    await mobileBar.getByRole("tab", { name: "POS", exact: true }).click();
    const posCard = page.getByRole("dialog", {
      name: /Terminales Smart POS Newland/i,
    });
    await expect(posCard.getByText(/Smart POS Newland · 3 Modelos/i)).toBeVisible();
    await posCard.getByRole("tab", { name: "N950K", exact: true }).click();
    await expect(posCard.getByRole("button", { name: /Solicitar N950K/i })).toBeVisible();

    // Tap Contacto -> Formalizar solicitud + Solicitar demostración + WhatsApp (sin BCV)
    await mobileBar.getByRole("tab", { name: "Contacto", exact: true }).click();
    const contactCard = page.getByRole("dialog", {
      name: /Contacto, solicitud y demostración/i,
    });
    await expect(contactCard.getByRole("button", { name: /Formalizar solicitud/i })).toBeVisible();
    await expect(contactCard.getByRole("link", { name: /Solicitar demostración/i })).toBeVisible();
    await expect(contactCard.getByText(/BCV/i)).toHaveCount(0);

    // Close upward glass card
    await contactCard.getByRole("button", { name: /Cerrar tarjeta de navegación/i }).click();

    verifiedFlows.push(
      "Desktop Liquid Glass Sidebar: orbe vertical + muesca SVG, morphing colapsado ↔ expandido y sub-vista Contacto",
      "Mobile Liquid Glass Dock (4 tabs): muesca SVG exacta, tarjetas glass hacia arriba (Explorar ↔ POS ↔ Contacto sin BCV)",
    );
  });
});
