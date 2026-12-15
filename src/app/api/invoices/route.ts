import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/apiResponse";
import {
  InvalidInvoiceDocumentError,
  MissingAiConfigurationError,
  extractInvoiceWithVision,
} from "@/lib/invoiceExtractor";
import { createInvoice, listInvoices } from "@/lib/invoiceStore";
import {
  buildExtractedInvoiceRecord,
  validateCreateInvoiceJson,
  validateUploadedFile,
} from "@/lib/invoiceValidation";
import type {
  ApiErrorResponse,
  InvoiceDetailResponse,
  InvoiceListResponse,
} from "@/types/api";

export const runtime = "nodejs";

export async function GET(): Promise<
  NextResponse<InvoiceListResponse | ApiErrorResponse>
> {
  try {
    const invoices = await listInvoices();
    return NextResponse.json(
      {
        ok: true,
        invoices,
        count: invoices.length,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("GET /api/invoices failed:", err);
    return errorResponse(500, "INTERNAL_ERROR", "Failed to load invoices.");
  }
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<InvoiceDetailResponse | ApiErrorResponse>> {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");

      if (!(file instanceof File)) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          "A file field is required in multipart/form-data requests.",
          { file: ["Expected a valid File under the 'file' form field."] }
        );
      }

      const validation = validateUploadedFile(file);
      if (!validation.success) {
        return errorResponse(
          400,
          "VALIDATION_ERROR",
          validation.message,
          validation.details
        );
      }

      const record = await extractInvoiceWithVision(file);
      const saved = await createInvoice(record);
      return NextResponse.json({ ok: true, invoice: saved }, { status: 201 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse(
        400,
        "BAD_REQUEST",
        "Request body must be valid JSON or multipart/form-data."
      );
    }

    const validation = validateCreateInvoiceJson(body);
    if (!validation.success) {
      return errorResponse(
        400,
        "VALIDATION_ERROR",
        validation.message,
        validation.details
      );
    }

    const record = buildExtractedInvoiceRecord(validation.data);
    const saved = await createInvoice(record);
    return NextResponse.json({ ok: true, invoice: saved }, { status: 201 });
  } catch (err) {
    if (err instanceof InvalidInvoiceDocumentError) {
      return errorResponse(400, "VALIDATION_ERROR", err.message, {
        file: [err.message],
      });
    }
    if (err instanceof MissingAiConfigurationError) {
      return errorResponse(500, "INTERNAL_ERROR", err.message);
    }
    console.error("POST /api/invoices failed:", err);
    return errorResponse(500, "INTERNAL_ERROR", "Failed to process invoice.");
  }
}
