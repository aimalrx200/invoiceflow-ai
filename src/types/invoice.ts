export type UploadStatus =
  | "idle"
  | "dragging"
  | "uploading"
  | "extracting"
  | "completed"
  | "error";

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface ExtractedInvoice {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
  confidenceScore: number;
  invoiceNumber: string;
  vendorName: string;
  vendorEmail: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  subtotal: number;
  tax: number;
  total: number;
  lineItems: LineItem[];
}

export type BillingInterval = "monthly" | "annual";

export type PricingTierId = "starter" | "pro" | "enterprise";

export interface PricingTier {
  id: PricingTierId;
  name: string;
  tagline: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  customPriceLabel?: string;
  badge?: string;
  highlighted?: boolean;
  ctaLabel: string;
  limits: string;
  features: string[];
}
