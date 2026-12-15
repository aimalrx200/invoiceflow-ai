"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  FileText,
  ImageIcon,
  Loader2,
  RefreshCw,
  Sparkles,
  TableProperties,
  UploadCloud,
  X,
} from "lucide-react";
import {
  ACCEPTED_FILE_TYPES,
  MAX_FILE_SIZE_BYTES,
  formatCurrency,
  formatFileSize,
} from "@/data/mockInvoices";
import type { ApiErrorResponse, InvoiceDetailResponse } from "@/types/api";
import type { ExtractedInvoice, UploadStatus } from "@/types/invoice";

type PreviewTab = "structured" | "json";

interface FilePreviewMeta {
  name: string;
  size: number;
  type: string;
  objectUrl: string | null;
}

export function InvoiceUploadZone() {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<FilePreviewMeta | null>(null);
  const [extracted, setExtracted] = useState<ExtractedInvoice | null>(null);
  const [activeTab, setActiveTab] = useState<PreviewTab>("structured");
  const [copied, setCopied] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    timersRef.current = [];
  }, []);

  const abortInFlightRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  // Clear active extraction timers and abort in-flight requests on unmount
  useEffect(() => {
    return () => {
      clearTimers();
      abortInFlightRequest();
    };
  }, [clearTimers, abortInFlightRequest]);

  // Revoke any created object URL when the active file changes or on unmount
  useEffect(() => {
    const objectUrl = fileMeta?.objectUrl;
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [fileMeta?.objectUrl]);

  const resetUpload = useCallback(() => {
    clearTimers();
    abortInFlightRequest();
    setStatus("idle");
    setProgress(0);
    setErrorMessage(null);
    setFileMeta(null);
    setExtracted(null);
    setCopied(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, [clearTimers, abortInFlightRequest]);

  const extractInvoice = useCallback(
    async (meta: FilePreviewMeta, file?: File) => {
      clearTimers();
      abortInFlightRequest();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setErrorMessage(null);
      setExtracted(null);
      setFileMeta(meta);
      setStatus("uploading");
      setProgress(22);

      const t1 = window.setTimeout(() => {
        setProgress(55);
        setStatus("extracting");
      }, 350);

      const t2 = window.setTimeout(() => {
        setProgress(86);
      }, 800);

      timersRef.current.push(t1, t2);

      try {
        let response: Response;
        if (file) {
          const formData = new FormData();
          formData.append("file", file);
          response = await fetch("/api/invoices", {
            method: "POST",
            body: formData,
            signal: controller.signal,
          });
        } else {
          response = await fetch("/api/invoices", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileName: meta.name,
              fileSize: meta.size,
              fileType: meta.type,
            }),
            signal: controller.signal,
          });
        }

        clearTimers();

        const payload = (await response.json().catch(() => null)) as
          | InvoiceDetailResponse
          | ApiErrorResponse
          | null;

        if (!response.ok || !payload || !payload.ok) {
          const apiError =
            payload && !payload.ok ? payload.error : undefined;
          const detailMessages = apiError?.details
            ? Object.values(apiError.details).flat()
            : [];
          const message =
            detailMessages[0] ??
            apiError?.message ??
            `Upload failed with status ${response.status}.`;

          setProgress(0);
          setStatus("error");
          setErrorMessage(message);
          return;
        }

        setProgress(100);
        setExtracted(payload.invoice);
        setStatus("completed");
      } catch (err) {
        clearTimers();
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setProgress(0);
        setStatus("error");
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred while processing the invoice."
        );
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [clearTimers, abortInFlightRequest]
  );

  const validateAndProcessFile = useCallback(
    (file: File) => {
      const isValidType = ACCEPTED_FILE_TYPES.includes(
        file.type as (typeof ACCEPTED_FILE_TYPES)[number]
      );
      const isValidExtension = /\.(pdf|png|jpe?g|webp)$/i.test(file.name);

      if (!isValidType && !isValidExtension) {
        setStatus("error");
        setErrorMessage(
          "Unsupported file format. Please upload a PDF, PNG, JPG, or WEBP invoice."
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setStatus("error");
        setErrorMessage(
          `File is too large (${formatFileSize(file.size)}). Maximum allowed size is 10 MB.`
        );
        return;
      }

      const isImage = file.type.startsWith("image/");
      const objectUrl = isImage ? URL.createObjectURL(file) : null;

      void extractInvoice(
        {
          name: file.name,
          size: file.size,
          type: file.type || "application/pdf",
          objectUrl,
        },
        file
      );
    },
    [extractInvoice]
  );

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (status === "idle" || status === "error" || status === "completed") {
      setStatus("dragging");
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (status === "dragging") {
      setStatus(extracted ? "completed" : "idle");
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      validateAndProcessFile(droppedFile);
    } else {
      setStatus(extracted ? "completed" : "idle");
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndProcessFile(selectedFile);
    }
  };

  const handleLoadSample = () => {
    void extractInvoice({
      name: "acme_cloud_invoice_dec2026.pdf",
      size: 248_640,
      type: "application/pdf",
      objectUrl: null,
    });
  };

  const handleCopyJson = async () => {
    if (!extracted) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(extracted, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const isProcessing = status === "uploading" || status === "extracting";

  return (
    <section id="demo" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-brand-600" />
            Interactive Demo
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Drop an invoice. Watch the AI work.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Drag and drop any PDF or image invoice below to preview instant
            structured extraction and JSON output—processed locally in this mock
            sandbox.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left Panel: Drag-and-Drop Dropzone + File Preview */}
          <div className="lg:col-span-5">
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload invoice file via drag and drop or file picker"
              onClick={() => {
                if (!isProcessing) inputRef.current?.click();
              }}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !isProcessing) {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={[
                "group relative flex min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all",
                status === "dragging"
                  ? "border-brand-600 bg-brand-50/70 ring-4 ring-brand-100"
                  : status === "error"
                    ? "border-rose-300 bg-rose-50/40 hover:border-rose-400"
                    : "border-slate-300 bg-slate-50/60 hover:border-brand-500 hover:bg-brand-50/30",
              ].join(" ")}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
                className="sr-only"
                onChange={handleFileInputChange}
              />

              {status === "error" && errorMessage ? (
                <div className="space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-rose-800">
                    Upload failed
                  </p>
                  <p className="mx-auto max-w-xs text-xs text-rose-600">
                    {errorMessage}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetUpload();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try again
                  </button>
                </div>
              ) : isProcessing && fileMeta ? (
                <div className="w-full max-w-xs space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                  <div>
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {fileMeta.name}
                    </p>
                    <p className="mt-1 text-xs font-medium text-brand-700">
                      {status === "uploading"
                        ? "Uploading document securely..."
                        : "Running AI layout & line-item OCR..."}
                    </p>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand-600 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{progress}%</p>
                </div>
              ) : fileMeta && status === "completed" ? (
                <div
                  className="w-full space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                        {fileMeta.objectUrl ? (
                          <ImageIcon className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {fileMeta.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatFileSize(fileMeta.size)} • Ready
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={resetUpload}
                      aria-label="Remove uploaded file"
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Mock File Preview */}
                  {fileMeta.objectUrl ? (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={fileMeta.objectUrl}
                        alt={`Preview of ${fileMeta.name}`}
                        className="mx-auto max-h-44 rounded-lg object-contain"
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-4 text-left">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>PDF Document Preview</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Parsed
                        </span>
                      </div>
                      <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
                        <div className="h-2.5 w-2/3 rounded bg-slate-200" />
                        <div className="h-2 w-1/2 rounded bg-slate-200" />
                        <div className="mt-3 grid grid-cols-3 gap-2 pt-2">
                          <div className="h-2 rounded bg-slate-200" />
                          <div className="h-2 rounded bg-slate-200" />
                          <div className="h-2 rounded bg-brand-200" />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="h-2 rounded bg-slate-200" />
                          <div className="h-2 rounded bg-slate-200" />
                          <div className="h-2 rounded bg-brand-200" />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700"
                    >
                      Upload another
                    </button>
                    <button
                      type="button"
                      onClick={resetUpload}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200 transition-transform group-hover:scale-105">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {status === "dragging"
                        ? "Release to extract invoice"
                        : "Drag & drop your invoice here"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      or{" "}
                      <span className="font-semibold text-brand-600 underline decoration-brand-200 underline-offset-2">
                        browse files
                      </span>{" "}
                      (PDF, PNG, JPG, WEBP up to 10 MB)
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLoadSample();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-700"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                      Try Sample Invoice
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Extracted Data Preview */}
          <div className="lg:col-span-7">
            <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("structured")}
                    className={[
                      "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all",
                      activeTab === "structured"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900",
                    ].join(" ")}
                  >
                    <TableProperties className="h-3.5 w-3.5" />
                    Structured Fields
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("json")}
                    className={[
                      "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all",
                      activeTab === "json"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900",
                    ].join(" ")}
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    JSON Output
                  </button>
                </div>

                {extracted && (
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      {extracted.confidenceScore}% confidence
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy JSON
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 p-5">
                {!extracted ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                    <TableProperties className="h-8 w-8 text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      {isProcessing
                        ? "Extracting invoice fields..."
                        : "No invoice parsed yet"}
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-slate-500">
                      Upload a document on the left or click{" "}
                      <span className="font-semibold text-slate-700">
                        Try Sample Invoice
                      </span>{" "}
                      to inspect extracted vendor details, line items, and JSON.
                    </p>
                  </div>
                ) : activeTab === "json" ? (
                  <pre className="max-h-[360px] overflow-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
                    <code>{JSON.stringify(extracted, null, 2)}</code>
                  </pre>
                ) : (
                  <div className="space-y-5">
                    {/* Header Metadata Grid */}
                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-4">
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          Vendor
                        </span>
                        <span className="mt-0.5 block text-xs font-semibold text-slate-900">
                          {extracted.vendorName}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          Invoice Number
                        </span>
                        <span className="mt-0.5 block font-mono text-xs font-semibold text-slate-900">
                          {extracted.invoiceNumber}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          Issue Date
                        </span>
                        <span className="mt-0.5 block text-xs font-medium text-slate-800">
                          {extracted.issueDate}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          Due Date
                        </span>
                        <span className="mt-0.5 block text-xs font-medium text-slate-800">
                          {extracted.dueDate}
                        </span>
                      </div>
                    </div>

                    {/* Line Items Table */}
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-4 py-2.5">Description</th>
                            <th className="px-3 py-2.5 text-right">Qty</th>
                            <th className="px-3 py-2.5 text-right">Unit</th>
                            <th className="px-4 py-2.5 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {extracted.lineItems.map((item) => (
                            <tr key={item.id}>
                              <td className="px-4 py-2.5 font-medium text-slate-800">
                                {item.description}
                              </td>
                              <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                                {item.quantity}
                              </td>
                              <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                                {formatCurrency(
                                  item.unitPrice,
                                  extracted.currency
                                )}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">
                                {formatCurrency(item.total, extracted.currency)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Totals Summary */}
                    <div className="flex flex-col items-end space-y-1 text-xs">
                      <div className="flex w-52 justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span className="font-mono">
                          {formatCurrency(
                            extracted.subtotal,
                            extracted.currency
                          )}
                        </span>
                      </div>
                      <div className="flex w-52 justify-between text-slate-600">
                        <span>Tax (8%)</span>
                        <span className="font-mono">
                          {formatCurrency(extracted.tax, extracted.currency)}
                        </span>
                      </div>
                      <div className="flex w-52 justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-slate-900">
                        <span>Total</span>
                        <span className="font-mono text-brand-700">
                          {formatCurrency(extracted.total, extracted.currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
