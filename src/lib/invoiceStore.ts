import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { UpdateInvoiceInput } from "@/types/api";
import type { ExtractedInvoice } from "@/types/invoice";
import { recalculateTotals } from "@/lib/invoiceValidation";

/**
 * Storage path resolution:
 * - On Vercel serverless, only /tmp is writable at runtime.
 * - Locally, store in `.data/invoices.json` inside the project root.
 * - Can be overridden via `INVOICE_STORE_PATH`.
 */
function resolveStoreFilePath(): string {
  if (process.env.INVOICE_STORE_PATH) {
    return process.env.INVOICE_STORE_PATH;
  }
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "invoiceflow-invoices.json");
  }
  return path.join(process.cwd(), ".data", "invoices.json");
}

// Module-level cache keeps warm serverless invocations consistent and fast.
let memoryCache: ExtractedInvoice[] | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function readStore(): Promise<ExtractedInvoice[]> {
  if (memoryCache !== null) {
    return memoryCache;
  }

  const filePath = resolveStoreFilePath();
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    memoryCache = Array.isArray(parsed) ? (parsed as ExtractedInvoice[]) : [];
    return memoryCache;
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code === "ENOENT") {
      memoryCache = [];
      return memoryCache;
    }
    throw err;
  }
}

async function writeStore(invoices: ExtractedInvoice[]): Promise<void> {
  const filePath = resolveStoreFilePath();
  memoryCache = invoices;

  // Serialize writes to prevent concurrent requests from corrupting the JSON file.
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(invoices, null, 2), "utf-8");
  });

  await writeQueue;
}

export async function listInvoices(): Promise<ExtractedInvoice[]> {
  const invoices = await readStore();
  return [...invoices].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  );
}

export async function getInvoiceById(
  id: string
): Promise<ExtractedInvoice | null> {
  const invoices = await readStore();
  return invoices.find((inv) => inv.id === id) ?? null;
}

export async function createInvoice(
  invoice: ExtractedInvoice
): Promise<ExtractedInvoice> {
  const invoices = await readStore();
  const next = [invoice, ...invoices];
  await writeStore(next);
  return invoice;
}

export async function updateInvoice(
  id: string,
  updates: UpdateInvoiceInput
): Promise<ExtractedInvoice | null> {
  const invoices = await readStore();
  const index = invoices.findIndex((inv) => inv.id === id);
  if (index === -1) {
    return null;
  }

  const existing = invoices[index];
  const nextLineItems = updates.lineItems ?? existing.lineItems;
  const totals = updates.lineItems
    ? recalculateTotals(nextLineItems)
    : {
        subtotal: existing.subtotal,
        tax: existing.tax,
        total: existing.total,
      };

  const updated: ExtractedInvoice = {
    ...existing,
    ...updates,
    lineItems: nextLineItems,
    ...totals,
  };

  const next = [...invoices];
  next[index] = updated;
  await writeStore(next);
  return updated;
}

export async function deleteInvoice(id: string): Promise<boolean> {
  const invoices = await readStore();
  const next = invoices.filter((inv) => inv.id !== id);
  if (next.length === invoices.length) {
    return false;
  }
  await writeStore(next);
  return true;
}
