import { NextResponse } from "next/server";
import { getContainer } from "@/infrastructure/container";
import { pingDatabase } from "@/infrastructure/db";

export async function GET() {
  const dbOk = await pingDatabase();
  const container = getContainer();

  const status = dbOk ? 200 : 503;
  return NextResponse.json(
    {
      ok: dbOk,
      service: "vala-web",
      timestamp: new Date().toISOString(),
      database: dbOk ? "connected" : "unreachable",
      storageProvider: container.storageProvider,
    },
    { status },
  );
}
