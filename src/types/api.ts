import type { ExtractedInvoice, LineItem } from "@/types/invoice";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";

export interface ApiErrorResponse {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface InvoiceListResponse {
  ok: true;
  invoices: ExtractedInvoice[];
  count: number;
}

export interface InvoiceDetailResponse {
  ok: true;
  invoice: ExtractedInvoice;
}

export interface InvoiceDeleteResponse {
  ok: true;
  deleted: true;
  id: string;
}

export type CreateInvoiceInput = {
  fileName: string;
  fileSize: number;
  fileType: string;
  invoiceNumber?: string;
  vendorName?: string;
  vendorEmail?: string;
  issueDate?: string;
  dueDate?: string;
  currency?: string;
  lineItems?: Omit<LineItem, "id" | "total">[];
};

export type UpdateInvoiceInput = Partial<
  Pick<
    ExtractedInvoice,
    | "invoiceNumber"
    | "vendorName"
    | "vendorEmail"
    | "issueDate"
    | "dueDate"
    | "currency"
    | "lineItems"
  >
>;
