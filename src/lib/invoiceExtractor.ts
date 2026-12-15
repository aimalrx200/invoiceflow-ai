import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import { normalizeLineItems } from "@/lib/invoiceValidation";
import type { ExtractedInvoice } from "@/types/invoice";

const invoiceExtractionSchema = z.object({
  isInvoice: z
    .boolean()
    .describe(
      "True ONLY if the uploaded document is a genuine invoice, bill, or purchase receipt. False for photos of people, animals, landscapes, memes, or unrelated documents."
    ),
  confidenceScore: z
    .number()
    .min(0)
    .max(100)
    .describe("Extraction confidence score from 0 to 100."),
  invoiceNumber: z
    .string()
    .describe("Invoice or receipt number, or 'N/A' if not visible."),
  vendorName: z
    .string()
    .describe("Name of the issuing vendor or merchant."),
  vendorEmail: z
    .string()
    .describe("Vendor billing email if shown, otherwise empty string."),
  issueDate: z
    .string()
    .describe("Invoice issue date in YYYY-MM-DD format if visible, otherwise empty string."),
  dueDate: z
    .string()
    .describe("Invoice due date in YYYY-MM-DD format if visible, otherwise empty string."),
  currency: z
    .string()
    .describe("3-letter ISO currency code such as USD, EUR, GBP. Default to USD if unclear."),
  subtotal: z.number().describe("Subtotal before tax, or 0 if not shown."),
  tax: z.number().describe("Tax amount, or 0 if not shown."),
  total: z.number().describe("Total amount due or paid."),
  lineItems: z
    .array(
      z.object({
        description: z.string(),
        quantity: z.number(),
        unitPrice: z.number(),
        total: z.number(),
      })
    )
    .describe("Extracted line items from the invoice or receipt."),
});

export class InvalidInvoiceDocumentError extends Error {
  constructor(
    message = "The uploaded file does not appear to be a valid invoice."
  ) {
    super(message);
    this.name = "InvalidInvoiceDocumentError";
  }
}

export class MissingAiConfigurationError extends Error {
  constructor(
    message = "GOOGLE_GENERATIVE_AI_API_KEY is not configured on the server."
  ) {
    super(message);
    this.name = "MissingAiConfigurationError";
  }
}

export async function extractInvoiceWithVision(
  file: File
): Promise<ExtractedInvoice> {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new MissingAiConfigurationError();
  }

  const fileBytes = new Uint8Array(await file.arrayBuffer());
  const mediaType = file.type || "application/pdf";

  const modelId = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const { output } = await generateText({
    model: google(modelId),
    output: Output.object({
      schema: invoiceExtractionSchema,
    }),
    instructions: [
      "You are an expert invoice and receipt OCR extraction engine.",
      "First, classify whether the uploaded file is genuinely an invoice, bill, or purchase receipt.",
      "If the image or PDF is a photo of a person, animal, landscape, selfie, or any unrelated non-financial document, set isInvoice to false.",
      "If isInvoice is true, extract all visible fields accurately without inventing line items or vendor details.",
    ].join(" "),
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Analyze this uploaded file (${file.name}) and extract structured invoice data if it is a valid invoice or receipt.`,
          },
          {
            type: "file",
            mediaType,
            data: fileBytes,
          },
        ],
      },
    ],
  });

  if (!output.isInvoice) {
    throw new InvalidInvoiceDocumentError();
  }

  const lineItems = normalizeLineItems(
    output.lineItems.map((item) => ({
      description: item.description || "Item",
      quantity: item.quantity > 0 ? item.quantity : 1,
      unitPrice: item.unitPrice >= 0 ? item.unitPrice : 0,
    }))
  );

  const computedSubtotal = Number(
    lineItems.reduce((sum, item) => sum + item.total, 0).toFixed(2)
  );
  const subtotal = output.subtotal > 0 ? output.subtotal : computedSubtotal;
  const tax = output.tax >= 0 ? output.tax : 0;
  const total =
    output.total > 0 ? output.total : Number((subtotal + tax).toFixed(2));

  return {
    id: `inv_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
    fileName: file.name.trim(),
    fileSize: file.size,
    fileType: mediaType,
    uploadedAt: new Date().toISOString(),
    confidenceScore: Number(output.confidenceScore.toFixed(1)),
    invoiceNumber: output.invoiceNumber || "N/A",
    vendorName: output.vendorName || "Unknown Vendor",
    vendorEmail: output.vendorEmail || "",
    issueDate: output.issueDate || "",
    dueDate: output.dueDate || "",
    currency: /^[A-Z]{3}$/.test(output.currency) ? output.currency : "USD",
    subtotal,
    tax,
    total,
    lineItems,
  };
}
