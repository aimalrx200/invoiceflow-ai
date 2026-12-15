import type { ExtractedInvoice } from "@/types/invoice";

export const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Generates deterministic mock extraction output based on an uploaded file
 * so users can inspect a realistic preview immediately in the browser.
 */
export function buildMockExtractedInvoice(file: {
  name: string;
  size: number;
  type: string;
}): ExtractedInvoice {
  const lineItems = [
    {
      id: "li-1",
      description: "Cloud GPU Compute Cluster — Monthly Usage",
      quantity: 2,
      unitPrice: 640.0,
      total: 1280.0,
    },
    {
      id: "li-2",
      description: "OCR & Document Extraction API (50k pages)",
      quantity: 1,
      unitPrice: 420.0,
      total: 420.0,
    },
    {
      id: "li-3",
      description: "Dedicated Webhook & ERP Sync Connector",
      quantity: 1,
      unitPrice: 150.0,
      total: 150.0,
    },
  ];

  const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));

  return {
    id: `ext_${Math.random().toString(36).slice(2, 10)}`,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type || "application/pdf",
    uploadedAt: new Date().toISOString(),
    confidenceScore: 99.4,
    invoiceNumber: "INV-2026-08492",
    vendorName: "Acme Cloud Infrastructure Inc.",
    vendorEmail: "billing@acmecloud.io",
    issueDate: "2026-12-01",
    dueDate: "2026-12-31",
    currency: "USD",
    subtotal,
    tax,
    total,
    lineItems,
  };
}
