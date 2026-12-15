import { NextResponse } from "next/server";
import type { ApiErrorCode, ApiErrorResponse } from "@/types/api";

export function errorResponse(
  status: 400 | 404 | 500,
  code: ApiErrorCode,
  message: string,
  details?: Record<string, string[]>
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}
