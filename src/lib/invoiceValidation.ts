import {
  ACCEPTED_FILE_TYPES,
  MAX_FILE_SIZE_BYTES,
  buildMockExtractedInvoice,
} from "@/data/mockInvoices";
import type { CreateInvoiceInput, UpdateInvoiceInput } from "@/types/api";
import type { ExtractedInvoice, LineItem } from "@/types/invoice";

const VALID_EXTENSION_REGEX = /\.(pdf|png|jpe?g|webp)$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const CURRENCY_REGEX = /^[A-Z]{3}$/;

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; message: string; details: Record<string, string[]> };

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function validateInvoiceId(id: string): boolean {
  return typeof id === "string" && /^[a-zA-Z0-9_-]{3,64}$/.test(id);
}

export function validateUploadedFile(file: File): ValidationResult<CreateInvoiceInput> {
  const details: Record<string, string[]> = {};

  if (!isNonEmptyString(file.name)) {
    details.file = ["File name is required."];
  }

  const isAcceptedType = ACCEPTED_FILE_TYPES.includes(
    file.type as (typeof ACCEPTED_FILE_TYPES)[number]
  );
  const isAcceptedExt = VALID_EXTENSION_REGEX.test(file.name);

  if (!isAcceptedType && !isAcceptedExt) {
    details.fileType = [
      "Unsupported file format. Accepted formats: PDF, PNG, JPG, WEBP.",
    ];
  }

  if (file.size <= 0) {
    details.fileSize = ["Uploaded file cannot be empty."];
  } else if (file.size > MAX_FILE_SIZE_BYTES) {
    details.fileSize = [
      `File exceeds the maximum allowed size of ${MAX_FILE_SIZE_BYTES} bytes (10 MB).`,
    ];
  }

  if (Object.keys(details).length > 0) {
    return {
      success: false,
      message: "Invalid invoice file upload.",
      details,
    };
  }

  return {
    success: true,
    data: {
      fileName: file.name.trim(),
      fileSize: file.size,
      fileType: file.type || "application/pdf",
    },
  };
}

export function validateCreateInvoiceJson(
  payload: unknown
): ValidationResult<CreateInvoiceInput> {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      success: false,
      message: "Request body must be a JSON object.",
      details: { body: ["Expected a JSON object."] },
    };
  }

  const body = payload as Record<string, unknown>;
  const details: Record<string, string[]> = {};

  if (!isNonEmptyString(body.fileName)) {
    details.fileName = ["fileName must be a non-empty string."];
  }

  if (
    typeof body.fileSize !== "number" ||
    !Number.isFinite(body.fileSize) ||
    body.fileSize <= 0 ||
    body.fileSize > MAX_FILE_SIZE_BYTES
  ) {
    details.fileSize = [
      `fileSize must be a positive number up to ${MAX_FILE_SIZE_BYTES} bytes.`,
    ];
  }

  if (!isNonEmptyString(body.fileType)) {
    details.fileType = ["fileType must be a non-empty MIME type string."];
  } else if (
    !ACCEPTED_FILE_TYPES.includes(
      body.fileType as (typeof ACCEPTED_FILE_TYPES)[number]
    )
  ) {
    details.fileType = [
      `fileType must be one of: ${ACCEPTED_FILE_TYPES.join(", ")}.`,
    ];
  }

  if (body.vendorEmail !== undefined && (!isNonEmptyString(body.vendorEmail) || !EMAIL_REGEX.test(body.vendorEmail))) {
    details.vendorEmail = ["vendorEmail must be a valid email address."];
  }

  if (body.issueDate !== undefined && (!isNonEmptyString(body.issueDate) || !DATE_REGEX.test(body.issueDate))) {
    details.issueDate = ["issueDate must use YYYY-MM-DD format."];
  }

  if (body.dueDate !== undefined && (!isNonEmptyString(body.dueDate) || !DATE_REGEX.test(body.dueDate))) {
    details.dueDate = ["dueDate must use YYYY-MM-DD format."];
  }

  if (body.currency !== undefined && (!isNonEmptyString(body.currency) || !CURRENCY_REGEX.test(body.currency))) {
    details.currency = ["currency must be a 3-letter uppercase ISO code (e.g. USD)."];
  }

  if (body.lineItems !== undefined) {
    const lineItemErrors = validateLineItemsInput(body.lineItems, false);
    if (lineItemErrors.length > 0) {
      details.lineItems = lineItemErrors;
    }
  }

  if (Object.keys(details).length > 0) {
    return {
      success: false,
      message: "Validation failed for invoice payload.",
      details,
    };
  }

  return {
    success: true,
    data: {
      fileName: (body.fileName as string).trim(),
      fileSize: body.fileSize as number,
      fileType: body.fileType as string,
      invoiceNumber: isNonEmptyString(body.invoiceNumber)
        ? body.invoiceNumber.trim()
        : undefined,
      vendorName: isNonEmptyString(body.vendorName)
        ? body.vendorName.trim()
        : undefined,
      vendorEmail: isNonEmptyString(body.vendorEmail)
        ? body.vendorEmail.trim()
        : undefined,
      issueDate: isNonEmptyString(body.issueDate)
        ? body.issueDate.trim()
        : undefined,
      dueDate: isNonEmptyString(body.dueDate)
        ? body.dueDate.trim()
        : undefined,
      currency: isNonEmptyString(body.currency)
        ? body.currency.trim()
        : undefined,
      lineItems: body.lineItems as CreateInvoiceInput["lineItems"],
    },
  };
}

export function validateUpdateInvoiceJson(
  payload: unknown
): ValidationResult<UpdateInvoiceInput> {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      success: false,
      message: "Request body must be a JSON object.",
      details: { body: ["Expected a JSON object."] },
    };
  }

  const body = payload as Record<string, unknown>;
  const details: Record<string, string[]> = {};
  const updates: UpdateInvoiceInput = {};

  if (body.invoiceNumber !== undefined) {
    if (!isNonEmptyString(body.invoiceNumber)) {
      details.invoiceNumber = ["invoiceNumber must be a non-empty string."];
    } else {
      updates.invoiceNumber = body.invoiceNumber.trim();
    }
  }

  if (body.vendorName !== undefined) {
    if (!isNonEmptyString(body.vendorName)) {
      details.vendorName = ["vendorName must be a non-empty string."];
    } else {
      updates.vendorName = body.vendorName.trim();
    }
  }

  if (body.vendorEmail !== undefined) {
    if (!isNonEmptyString(body.vendorEmail) || !EMAIL_REGEX.test(body.vendorEmail)) {
      details.vendorEmail = ["vendorEmail must be a valid email address."];
    } else {
      updates.vendorEmail = body.vendorEmail.trim();
    }
  }

  if (body.issueDate !== undefined) {
    if (!isNonEmptyString(body.issueDate) || !DATE_REGEX.test(body.issueDate)) {
      details.issueDate = ["issueDate must use YYYY-MM-DD format."];
    } else {
      updates.issueDate = body.issueDate.trim();
    }
  }

  if (body.dueDate !== undefined) {
    if (!isNonEmptyString(body.dueDate) || !DATE_REGEX.test(body.dueDate)) {
      details.dueDate = ["dueDate must use YYYY-MM-DD format."];
    } else {
      updates.dueDate = body.dueDate.trim();
    }
  }

  if (body.currency !== undefined) {
    if (!isNonEmptyString(body.currency) || !CURRENCY_REGEX.test(body.currency)) {
      details.currency = ["currency must be a 3-letter uppercase ISO code (e.g. USD)."];
    } else {
      updates.currency = body.currency.trim();
    }
  }

  if (body.lineItems !== undefined) {
    const lineItemErrors = validateLineItemsInput(body.lineItems, true);
    if (lineItemErrors.length > 0) {
      details.lineItems = lineItemErrors;
    } else {
      updates.lineItems = normalizeLineItems(body.lineItems as LineItem[]);
    }
  }

  if (Object.keys(details).length > 0) {
    return {
      success: false,
      message: "Validation failed for invoice update.",
      details,
    };
  }

  if (Object.keys(updates).length === 0) {
    return {
      success: false,
      message: "At least one updatable field must be provided.",
      details: { body: ["No valid update fields were provided."] },
    };
  }

  return { success: true, data: updates };
}

function validateLineItemsInput(
  value: unknown,
  requireId: boolean
): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    return ["lineItems must be a non-empty array."];
  }

  const errors: string[] = [];
  value.forEach((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`lineItems[${index}] must be an object.`);
      return;
    }
    const record = item as Record<string, unknown>;
    if (requireId && !isNonEmptyString(record.id)) {
      errors.push(`lineItems[${index}].id must be a non-empty string.`);
    }
    if (!isNonEmptyString(record.description)) {
      errors.push(`lineItems[${index}].description must be a non-empty string.`);
    }
    if (!isFiniteNonNegativeNumber(record.quantity) || record.quantity <= 0) {
      errors.push(`lineItems[${index}].quantity must be a positive number.`);
    }
    if (!isFiniteNonNegativeNumber(record.unitPrice)) {
      errors.push(`lineItems[${index}].unitPrice must be a non-negative number.`);
    }
  });

  return errors;
}

export function normalizeLineItems(
  items: Array<Omit<LineItem, "id" | "total"> & { id?: string }>
): LineItem[] {
  return items.map((item, idx) => {
    const total = Number((item.quantity * item.unitPrice).toFixed(2));
    return {
      id: item.id && item.id.trim() ? item.id.trim() : `li-${idx + 1}`,
      description: item.description.trim(),
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total,
    };
  });
}

export function recalculateTotals(lineItems: LineItem[]): {
  subtotal: number;
  tax: number;
  total: number;
} {
  const subtotal = Number(
    lineItems.reduce((sum, item) => sum + item.total, 0).toFixed(2)
  );
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));
  return { subtotal, tax, total };
}

/**
 * Builds a server-side ExtractedInvoice record from validated input.
 * Uses deterministic extraction defaults when optional fields are omitted.
 */
export function buildExtractedInvoiceRecord(
  input: CreateInvoiceInput
): ExtractedInvoice {
  const base = buildMockExtractedInvoice({
    name: input.fileName,
    size: input.fileSize,
    type: input.fileType,
  });

  const lineItems = input.lineItems
    ? normalizeLineItems(input.lineItems)
    : base.lineItems;
  const totals = recalculateTotals(lineItems);

  return {
    ...base,
    id: `inv_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
    invoiceNumber: input.invoiceNumber ?? base.invoiceNumber,
    vendorName: input.vendorName ?? base.vendorName,
    vendorEmail: input.vendorEmail ?? base.vendorEmail,
    issueDate: input.issueDate ?? base.issueDate,
    dueDate: input.dueDate ?? base.dueDate,
    currency: input.currency ?? base.currency,
    lineItems,
    ...totals,
  };
}
