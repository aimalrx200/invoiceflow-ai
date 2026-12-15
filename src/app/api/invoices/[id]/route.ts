import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/apiResponse";
import {
  deleteInvoice,
  getInvoiceById,
  updateInvoice,
} from "@/lib/invoiceStore";
import {
  validateInvoiceId,
  validateUpdateInvoiceJson,
} from "@/lib/invoiceValidation";
import type {
  ApiErrorResponse,
  InvoiceDeleteResponse,
  InvoiceDetailResponse,
} from "@/types/api";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
): Promise<NextResponse<InvoiceDetailResponse | ApiErrorResponse>> {
  try {
    const { id } = await context.params;
    if (!validateInvoiceId(id)) {
      return errorResponse(400, "BAD_REQUEST", "Invalid invoice ID format.");
    }

    const invoice = await getInvoiceById(id);
    if (!invoice) {
      return errorResponse(404, "NOT_FOUND", `Invoice '${id}' was not found.`);
    }

    return NextResponse.json({ ok: true, invoice }, { status: 200 });
  } catch (err) {
    console.error("GET /api/invoices/[id] failed:", err);
    return errorResponse(500, "INTERNAL_ERROR", "Failed to fetch invoice.");
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
): Promise<NextResponse<InvoiceDetailResponse | ApiErrorResponse>> {
  try {
    const { id } = await context.params;
    if (!validateInvoiceId(id)) {
      return errorResponse(400, "BAD_REQUEST", "Invalid invoice ID format.");
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse(
        400,
        "BAD_REQUEST",
        "Request body must be valid JSON."
      );
    }

    const validation = validateUpdateInvoiceJson(body);
    if (!validation.success) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        validation.message,
        validation.details
      );
    }

    const updated = await updateInvoice(id, validation.data);
    if (!updated) {
      return errorResponse(404, "NOT_FOUND", `Invoice '${id}' was not found.`);
    }

    return NextResponse.json({ ok: true, invoice: updated }, { status: 200 });
  } catch (err) {
    console.error("PATCH /api/invoices/[id] failed:", err);
    return errorResponse(500, "INTERNAL_ERROR", "Failed to update invoice.");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext
): Promise<NextResponse<InvoiceDeleteResponse | ApiErrorResponse>> {
  try {
    const { id } = await context.params;
    if (!validateInvoiceId(id)) {
      return errorResponse(400, "BAD_REQUEST", "Invalid invoice ID format.");
    }

    const removed = await deleteInvoice(id);
    if (!removed) {
      return errorResponse(404, "NOT_FOUND", `Invoice '${id}' was not found.`);
    }

    return NextResponse.json(
      { ok: true, deleted: true, id },
      { status: 200 }
    );
  } catch (err) {
    console.error("DELETE /api/invoices/[id] failed:", err);
    return errorResponse(500, "INTERNAL_ERROR", "Failed to delete invoice.");
  }
}
