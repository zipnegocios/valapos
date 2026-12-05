import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ACQUISITION_BANKS,
  buildAcquisitionWhatsappMessage,
  formatAcquisitionSummary,
  getModelsForBank,
} from "@/domain/data/acquisition-flow";
import { REAL_APP_TOUR_FLOWS } from "@/domain/data/manual-vala-tours";

describe("Real app screenshot tour manifest integrity", () => {
  it("resolves every configured tour screenshot to a real non-empty PNG inside public/", () => {
    expect(REAL_APP_TOUR_FLOWS.length).toBeGreaterThanOrEqual(8);

    const missing: string[] = [];
    let totalScreens = 0;

    for (const flow of REAL_APP_TOUR_FLOWS) {
      expect(flow.screens.length).toBeGreaterThan(0);
      for (const screen of flow.screens) {
        totalScreens++;
        const absPath = path.join(
          process.cwd(),
          "public",
          screen.imagePath.replace(/^\/+/, ""),
        );
        if (!fs.existsSync(absPath) || fs.statSync(absPath).size === 0) {
          missing.push(`${flow.id}:${screen.id} -> ${screen.imagePath}`);
        }
      }
    }

    expect(totalScreens).toBeGreaterThanOrEqual(50);
    expect(missing).toEqual([]);
  });
});

describe("Multi-step client acquisition flow configuration", () => {
  it("exposes Mercantil and Provincial banks with all 3 verified Newland models", () => {
    const bankIds = ACQUISITION_BANKS.map((b) => b.id);
    expect(bankIds).toEqual(["mercantil", "provincial"]);

    for (const bankId of bankIds) {
      const models = getModelsForBank(bankId);
      expect(models.map((m) => m.id)).toEqual([
        "newland_n950s",
        "newland_n750",
        "newland_n950k",
      ]);
      for (const m of models) {
        const imgPath = path.join(process.cwd(), "public", m.imageUrl.replace(/^\/+/, ""));
        expect(fs.existsSync(imgPath)).toBe(true);
      }
    }
  });

  it("formats summaries and WhatsApp messages for both Smart POS and Tablet/Android paths", () => {
    const posSelection = {
      wantsPosTerminal: true,
      bank: "mercantil" as const,
      newlandModel: "newland_n950k" as const,
    };
    expect(formatAcquisitionSummary(posSelection)).toBe(
      "Terminal Smart POS · Mercantil · Newland N950K",
    );
    expect(
      buildAcquisitionWhatsappMessage({ selection: posSelection, contactName: "Ana" }),
    ).toContain("Newland N950K");
    expect(
      buildAcquisitionWhatsappMessage({ selection: posSelection, contactName: "Ana" }),
    ).toContain("Banco Mercantil");

    const tabletSelection = {
      wantsPosTerminal: false,
      bank: null,
      newlandModel: null,
    };
    expect(formatAcquisitionSummary(tabletSelection)).toContain("Android");
    expect(
      buildAcquisitionWhatsappMessage({ selection: tabletSelection }),
    ).toContain("tablet o teléfono Android");
  });
});
