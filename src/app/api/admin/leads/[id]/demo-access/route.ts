import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { createDemoAccessToken } from "@/infrastructure/security/demo-access";
import { errorJson, okJson } from "@/presentation/http/api-response";
import { requireAdmin } from "@/presentation/http/auth-helpers";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const validDays =
      typeof body?.validDays === "number" && body.validDays >= 1 && body.validDays <= 30
        ? Math.floor(body.validDays)
        : 7;

    const container = getContainer();
    const detail = await container.useCases.getLeadDetail.execute(id);

    const { token, expiresAt } = createDemoAccessToken(detail.id, validDays);
    const accessPath = `/simulador?access=${encodeURIComponent(token)}`;

    await container.useCases.updateLead.execute(
      detail.id,
      {
        commercialMetadata: {
          demoAccess: {
            authorized: true,
            revoked: false,
            authorizedBy: admin.name,
            authorizedAt: new Date().toISOString(),
            expiresAt: expiresAt.toISOString(),
            accessPath,
          },
        },
        commercialMetadataMode: "merge",
        note: `Acceso privado al recorrido Smart POS autorizado por ${admin.name} (vigencia: ${validDays} días).`,
      },
      { name: admin.name, source: "admin" },
    );

    return okJson({
      leadId: detail.id,
      token,
      accessPath,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    return errorJson(error);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const container = getContainer();
    const detail = await container.useCases.getLeadDetail.execute(id);

    const prevDemo =
      detail.commercialMetadata &&
      typeof detail.commercialMetadata.demoAccess === "object" &&
      detail.commercialMetadata.demoAccess !== null
        ? (detail.commercialMetadata.demoAccess as Record<string, unknown>)
        : {};

    await container.useCases.updateLead.execute(
      detail.id,
      {
        commercialMetadata: {
          demoAccess: {
            ...prevDemo,
            authorized: false,
            revoked: true,
            revokedBy: admin.name,
            revokedAt: new Date().toISOString(),
          },
        },
        commercialMetadataMode: "merge",
        note: `Acceso privado al recorrido Smart POS revocado por ${admin.name}.`,
      },
      { name: admin.name, source: "admin" },
    );

    return okJson({ leadId: detail.id, revoked: true });
  } catch (error) {
    return errorJson(error);
  }
}
