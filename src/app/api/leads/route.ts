import type { NextRequest } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { errorJson, okJson } from "@/presentation/http/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const container = getContainer();
    const lead = await container.useCases.createLead.executePublic(body);

    return okJson(
      {
        id: lead.id,
        fullName: lead.fullName,
        businessType: lead.businessType,
        createdAt: lead.createdAt,
      },
      201,
    );
  } catch (error) {
    return errorJson(error);
  }
}
