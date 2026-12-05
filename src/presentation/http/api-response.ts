import { NextResponse } from "next/server";
import { DomainError } from "@/domain/errors/domain-error";

export function okJson<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function errorJson(error: unknown) {
  if (error instanceof DomainError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      { status: error.statusCode },
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INVALID_JSON",
          message: "El cuerpo de la solicitud no es un JSON válido",
        },
      },
      { status: 400 },
    );
  }

  // Postgres error code (direct pg error OR wrapped inside DrizzleQueryError.cause)
  const errObj = error as { code?: string; cause?: { code?: string } } | null;
  const pgCode = errObj?.code ?? errObj?.cause?.code;
  if (pgCode === "22P02") {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INVALID_ID",
          message: "Identificador con formato inválido",
        },
      },
      { status: 400 },
    );
  }
  if (pgCode === "23505") {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "CONFLICT",
          message: "Ya existe un registro con ese identificador único",
        },
      },
      { status: 409 },
    );
  }

  console.error("[API Error]", error);
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Ocurrió un error interno. Intenta nuevamente.",
      },
    },
    { status: 500 },
  );
}
