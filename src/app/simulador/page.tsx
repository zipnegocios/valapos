import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AcquisitionModalProvider } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { RealAppTour } from "@/presentation/components/simulator/RealAppTour";
import { getPublicSiteData } from "@/presentation/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recorrido Real en Smart POS | VALA POS",
  description:
    "Explora pantalla por pantalla el funcionamiento real de VALA POS dentro de un Smart POS: ventas USD/Bs, mesas, cocina KDS, inventario, gastos, cierre de caja y VALI IA.",
};

export default async function SimuladorPage() {
  if (process.env.NEXT_PUBLIC_ENABLE_SIMULATOR === "false") {
    redirect("/#solicitar-demo");
  }

  const { settings } = await getPublicSiteData();

  return (
    <AcquisitionModalProvider
      whatsappNumber={settings.whatsappNumber}
      whatsappMessage={settings.whatsappDefaultMessage}
    >
      <RealAppTour whatsappNumber={settings.whatsappNumber} />
    </AcquisitionModalProvider>
  );
}
