import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ValaSimulator } from "@/presentation/components/simulator/ValaSimulator";
import { getPublicSiteData } from "@/presentation/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Simulador Interactivo | VALA POS",
  description:
    "Recorrido interactivo de VALA POS (en preparación fiel a la app móvil Flutter).",
};

export default async function SimuladorPage() {
  if (process.env.NEXT_PUBLIC_ENABLE_SIMULATOR !== "true") {
    redirect("/#solicitar-demo");
  }

  const { settings } = await getPublicSiteData();

  return (
    <ValaSimulator
      defaultBcvRate={settings.bcvReferenceRate}
      whatsappNumber={settings.whatsappNumber}
    />
  );
}
