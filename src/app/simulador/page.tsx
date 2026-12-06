import type { Metadata } from "next";
import { getContainer } from "@/infrastructure/container";
import { verifyDemoAccessToken } from "@/infrastructure/security/demo-access";
import { AcquisitionModalProvider } from "@/presentation/components/acquisition/AcquisitionModalContext";
import { DemoAccessRequestGate } from "@/presentation/components/simulator/DemoAccessRequestGate";
import { RealAppTour } from "@/presentation/components/simulator/RealAppTour";
import { getAuthenticatedAdmin } from "@/presentation/http/auth-helpers";
import { getPublicSiteData } from "@/presentation/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Demo Privada Smart POS | VALA POS",
  description:
    "Solicita acceso autorizado al recorrido interactivo de VALA POS en Smart POS.",
  robots: { index: false, follow: false },
};

async function isAuthorizedDemoToken(rawToken: string | undefined): Promise<{
  authorized: boolean;
  attempted: boolean;
}> {
  if (!rawToken) return { authorized: false, attempted: false };
  const verified = verifyDemoAccessToken(rawToken);
  if (!verified) return { authorized: false, attempted: true };

  try {
    const container = getContainer();
    const detail = await container.useCases.getLeadDetail.execute(verified.leadId);
    const demoAccess = detail.commercialMetadata?.demoAccess as
      | { authorized?: boolean; revoked?: boolean }
      | undefined;
    if (demoAccess?.authorized === true && demoAccess?.revoked !== true) {
      return { authorized: true, attempted: true };
    }
    return { authorized: false, attempted: true };
  } catch {
    return { authorized: false, attempted: true };
  }
}

export default async function SimuladorPage({
  searchParams,
}: {
  searchParams: Promise<{ access?: string }>;
}) {
  const { settings } = await getPublicSiteData();
  const params = await searchParams;
  const admin = await getAuthenticatedAdmin();

  let hasAccess = Boolean(admin);
  let invalidOrExpiredToken = false;

  if (!hasAccess) {
    const tokenCheck = await isAuthorizedDemoToken(params?.access);
    hasAccess = tokenCheck.authorized;
    invalidOrExpiredToken = tokenCheck.attempted && !tokenCheck.authorized;
  }

  if (!hasAccess) {
    return (
      <DemoAccessRequestGate
        whatsappNumber={settings.whatsappNumber}
        invalidOrExpiredToken={invalidOrExpiredToken}
      />
    );
  }

  return (
    <AcquisitionModalProvider
      whatsappNumber={settings.whatsappNumber}
      whatsappMessage={settings.whatsappDefaultMessage}
    >
      <RealAppTour
        whatsappNumber={settings.whatsappNumber}
        accessMode={admin ? "admin" : "authorized_client"}
      />
    </AcquisitionModalProvider>
  );
}
