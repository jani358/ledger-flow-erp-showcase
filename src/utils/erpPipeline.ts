import {
  CurrencyCode,
  InvoiceRecord,
  InvoiceWorkflowStatus,
} from "../data/invoiceData";

export interface MatchIssue {
  code:
    | "DUPLICATE_HASH"
    | "LOW_OCR_CONFIDENCE"
    | "MISSING_TAX_ID"
    | "PRICE_VARIANCE"
    | "QTY_GRN_MISMATCH"
    | "PO_QTY_EXCEEDED";
  severity: "critical" | "warning";
  message: string;
}

export interface JournalEntryLine {
  glAccount: string;
  glName: string;
  debit: number;
  credit: number;
}

export interface InvoiceEvaluation {
  invoiceId: string;
  status: InvoiceWorkflowStatus;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  poTotal: number;
  varianceAmount: number;
  variancePercent: number;
  issues: MatchIssue[];
  journalLines: JournalEntryLine[];
  isBalanced: boolean;
  isDuplicate: boolean;
}

const PRICE_TOLERANCE_PERCENT = 2.0; // Allow +/-2% FX/rounding drift
const MIN_OCR_CONFIDENCE = 0.85;

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const symbol = currency === "EUR" ? "EUR " : currency === "LKR" ? "LKR " : "$";
  return `${symbol}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function evaluateInvoice(
  invoice: InvoiceRecord,
  allInvoices: InvoiceRecord[]
): InvoiceEvaluation {
  const issues: MatchIssue[] = [];

  // 1. Idempotency & Duplicate Check (same hash or vendor+invoiceNumber seen earlier)
  const earlierDuplicate = allInvoices.find(
    (other) =>
      other.id !== invoice.id &&
      (other.idempotencyHash === invoice.idempotencyHash ||
        (other.vendorName.toLowerCase() === invoice.vendorName.toLowerCase() &&
          other.invoiceNumber.toLowerCase() ===
            invoice.invoiceNumber.toLowerCase())) &&
      allInvoices.indexOf(other) < allInvoices.indexOf(invoice)
  );
  const isDuplicate = Boolean(earlierDuplicate);
  if (isDuplicate) {
    issues.push({
      code: "DUPLICATE_HASH",
      severity: "critical",
      message: `Duplicate detected: matches ${earlierDuplicate?.invoiceNumber} (idempotency hash collision). Blocked from double-payment.`,
    });
  }

  // 2. OCR Confidence & Mandatory Tax Compliance Gate
  if (invoice.ocrConfidence < MIN_OCR_CONFIDENCE) {
    issues.push({
      code: "LOW_OCR_CONFIDENCE",
      severity: "warning",
      message: `OCR confidence ${(invoice.ocrConfidence * 100).toFixed(0)}% is below 85% auto-post threshold. Human review required.`,
    });
  }
  if (!invoice.vendorTaxId.trim()) {
    issues.push({
      code: "MISSING_TAX_ID",
      severity: "critical",
      message: "Missing Vendor Tax / VAT ID. Required for compliant ERP posting.",
    });
  }

  // 3. Deterministic 3-Way Match (Invoice vs PO vs GRN)
  let subtotal = 0;
  let poTotal = 0;
  const glBuckets = new Map<string, { glName: string; amount: number }>();

  for (const line of invoice.lines) {
    const lineInvoiceAmt = line.invoiceQty * line.invoiceUnitPrice;
    const linePoAmt = line.poQty * line.poUnitPrice;
    subtotal += lineInvoiceAmt;
    poTotal += linePoAmt;

    // Accumulate GL debit bucket
    const existing = glBuckets.get(line.glAccount);
    if (existing) {
      existing.amount += lineInvoiceAmt;
    } else {
      glBuckets.set(line.glAccount, {
        glName: line.glName,
        amount: lineInvoiceAmt,
      });
    }

    // Price variance check
    if (line.poUnitPrice > 0) {
      const diffPct =
        ((line.invoiceUnitPrice - line.poUnitPrice) / line.poUnitPrice) * 100;
      if (Math.abs(diffPct) > PRICE_TOLERANCE_PERCENT) {
        issues.push({
          code: "PRICE_VARIANCE",
          severity: "critical",
          message: `${line.sku}: Unit price ${line.invoiceUnitPrice.toFixed(2)} vs PO ${line.poUnitPrice.toFixed(2)} (${diffPct > 0 ? "+" : ""}${diffPct.toFixed(1)}% variance, max 2.0%).`,
        });
      }
    }

    // GRN received quantity check
    if (line.invoiceQty > line.grnQty) {
      issues.push({
        code: "QTY_GRN_MISMATCH",
        severity: "critical",
        message: `${line.sku}: Billed ${line.invoiceQty} units, but only ${line.grnQty} received on ${invoice.grnNumber}.`,
      });
    }

    // PO authorized quantity check
    if (line.invoiceQty > line.poQty) {
      issues.push({
        code: "PO_QTY_EXCEEDED",
        severity: "warning",
        message: `${line.sku}: Billed ${line.invoiceQty} exceeds PO quantity ${line.poQty}.`,
      });
    }
  }

  const taxAmount = Number((subtotal * invoice.taxRate).toFixed(2));
  const totalAmount = Number((subtotal + taxAmount).toFixed(2));
  const varianceAmount = Number((subtotal - poTotal).toFixed(2));
  const variancePercent = poTotal > 0 ? (varianceAmount / poTotal) * 100 : 0;

  // 4. Balanced Double-Entry Journal Preview
  const journalLines: JournalEntryLine[] = [];
  glBuckets.forEach((bucket, glAccount) => {
    journalLines.push({
      glAccount,
      glName: bucket.glName,
      debit: Number(bucket.amount.toFixed(2)),
      credit: 0,
    });
  });

  if (taxAmount > 0) {
    journalLines.push({
      glAccount: "1450",
      glName: `Input VAT Receivable (${Math.round(invoice.taxRate * 100)}%)`,
      debit: taxAmount,
      credit: 0,
    });
  }

  journalLines.push({
    glAccount: "2000",
    glName: `Accounts Payable - ${invoice.vendorName}`,
    debit: 0,
    credit: totalAmount,
  });

  const totalDebit = Number(
    journalLines.reduce((acc, l) => acc + l.debit, 0).toFixed(2)
  );
  const totalCredit = Number(
    journalLines.reduce((acc, l) => acc + l.credit, 0).toFixed(2)
  );
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  // 5. Determine workflow status
  let status: InvoiceWorkflowStatus = "auto_matched";
  if (invoice.manualDecision === "approved") {
    status = "approved";
  } else if (invoice.manualDecision === "rejected") {
    status = "rejected";
  } else if (isDuplicate) {
    status = "duplicate";
  } else if (issues.length > 0) {
    status = "exception";
  }

  return {
    invoiceId: invoice.id,
    status,
    subtotal: Number(subtotal.toFixed(2)),
    taxAmount,
    totalAmount,
    poTotal: Number(poTotal.toFixed(2)),
    varianceAmount,
    variancePercent,
    issues,
    journalLines,
    isBalanced,
    isDuplicate,
  };
}

export function exportErpJournalCSV(
  invoices: InvoiceRecord[],
  evaluations: Record<string, InvoiceEvaluation>
): string {
  const header = [
    "invoice_number",
    "vendor_name",
    "po_number",
    "currency",
    "status",
    "gl_account",
    "gl_name",
    "debit",
    "credit",
    "idempotency_hash",
  ];
  const rows = [header.join(",")];

  for (const inv of invoices) {
    const ev = evaluations[inv.id];
    if (!ev || ev.status === "duplicate" || ev.status === "rejected") continue;
    for (const jl of ev.journalLines) {
      rows.push(
        [
          inv.invoiceNumber,
          `"${inv.vendorName.replace(/"/g, '""')}"`,
          inv.poNumber,
          inv.currency,
          ev.status,
          jl.glAccount,
          `"${jl.glName.replace(/"/g, '""')}"`,
          jl.debit.toFixed(2),
          jl.credit.toFixed(2),
          inv.idempotencyHash,
        ].join(",")
      );
    }
  }
  return rows.join("\n");
}

export function exportErpWebhookJSON(
  invoices: InvoiceRecord[],
  evaluations: Record<string, InvoiceEvaluation>
): string {
  const payload = {
    source: "LedgerFlow ERP Agent v1.0",
    exported_at: new Date().toISOString(),
    target_erp: "Xero / QuickBooks / Odoo Compatible",
    records: invoices.map((inv) => {
      const ev = evaluations[inv.id];
      return {
        invoice_number: inv.invoiceNumber,
        vendor_name: inv.vendorName,
        vendor_tax_id: inv.vendorTaxId || null,
        po_number: inv.poNumber,
        grn_number: inv.grnNumber,
        currency: inv.currency,
        idempotency_hash: inv.idempotencyHash,
        workflow_status: ev.status,
        ocr_confidence: inv.ocrConfidence,
        subtotal: ev.subtotal,
        tax_amount: ev.taxAmount,
        total_amount: ev.totalAmount,
        balanced: ev.isBalanced,
        issues: ev.issues.map((i) => ({ code: i.code, severity: i.severity })),
        journal_entries: ev.journalLines,
      };
    }),
  };
  return JSON.stringify(payload, null, 2);
}

export const BACKEND_SQL_SCHEMA = `-- Idempotent invoice ingestion with PostgreSQL row locks
CREATE TABLE erp_invoices (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_hash  TEXT NOT NULL UNIQUE, -- blocks duplicate PDFs / retries
  vendor_tax_id     TEXT,
  invoice_number    TEXT NOT NULL,
  po_number         TEXT NOT NULL,
  grn_number        TEXT NOT NULL,
  currency          CHAR(3) NOT NULL DEFAULT 'USD',
  subtotal          NUMERIC(14,2) NOT NULL,
  tax_amount        NUMERIC(14,2) NOT NULL,
  total_amount      NUMERIC(14,2) NOT NULL,
  ocr_confidence    NUMERIC(4,3) NOT NULL,
  status            TEXT NOT NULL CHECK (status IN (
    'auto_matched', 'exception', 'duplicate', 'approved', 'rejected'
  )),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Atomic ERP posting inside a transaction
BEGIN;
SELECT id, status FROM erp_invoices WHERE id = $1 FOR UPDATE;
-- Verify debit == credit before inserting journal_entries
INSERT INTO journal_entries (invoice_id, gl_account, debit, credit) VALUES ...;
UPDATE erp_invoices SET status = 'approved' WHERE id = $1;
COMMIT;`;

export const GO_WORKER_SNIPPET = `// Go worker consuming Kafka 'invoice.ingested' events
func (w *Worker) HandleInvoice(ctx context.Context, evt InvoiceEvent) error {
  // 1. Compute SHA-256 content hash for idempotency
  hash := computeInvoiceHash(evt.VendorName, evt.InvoiceNumber, evt.Total)

  // 2. Call Gemini API with strict ResponseSchema JSON
  extracted, err := w.llm.ExtractInvoiceStructured(ctx, evt.PdfBytes)
  if err != nil {
    return err // dead-letter queue retry with backoff
  }

  // 3. Run deterministic 3-way match against PO & GRN rows
  eval := w.matcher.ThreeWayMatch(ctx, extracted, hash)

  // 4. Only auto-post if matched, tax ID valid & confidence >= 0.85
  if eval.Status == "auto_matched" {
    return w.erpRepo.PostBalancedJournalTx(ctx, eval)
  }
  return w.reviewQueue.EnqueueException(ctx, eval)
}`;

export const GEMINI_JSON_SCHEMA = `{
  "type": "object",
  "required": ["vendor_name", "invoice_number", "po_number", "currency", "lines", "ocr_confidence"],
  "properties": {
    "vendor_name": { "type": "string" },
    "vendor_tax_id": { "type": "string" },
    "invoice_number": { "type": "string" },
    "po_number": { "type": "string" },
    "currency": { "type": "string", "enum": ["USD", "EUR", "LKR"] },
    "ocr_confidence": { "type": "number", "minimum": 0, "maximum": 1 },
    "lines": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["sku", "qty", "unit_price", "gl_account"],
        "properties": {
          "sku": { "type": "string" },
          "qty": { "type": "number" },
          "unit_price": { "type": "number" },
          "gl_account": { "type": "string" }
        }
      }
    }
  }
}`;
