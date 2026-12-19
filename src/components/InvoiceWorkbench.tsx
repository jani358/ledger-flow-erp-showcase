import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  Fingerprint,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { InvoiceRecord } from "../data/invoiceData";
import { formatMoney, InvoiceEvaluation } from "../utils/erpPipeline";

interface InvoiceWorkbenchProps {
  invoice: InvoiceRecord;
  evaluation: InvoiceEvaluation;
  onUpdateTaxId: (id: string, taxId: string) => void;
  onUpdateLine: (
    invoiceId: string,
    lineId: string,
    field: "invoiceQty" | "invoiceUnitPrice",
    value: number
  ) => void;
  onDecision: (id: string, decision: "approved" | "rejected" | null) => void;
}

const InvoiceWorkbench: React.FC<InvoiceWorkbenchProps> = ({
  invoice,
  evaluation,
  onUpdateTaxId,
  onUpdateLine,
  onDecision,
}) => {
  const totalDebit = evaluation.journalLines.reduce(
    (sum, l) => sum + l.debit,
    0
  );
  const totalCredit = evaluation.journalLines.reduce(
    (sum, l) => sum + l.credit,
    0
  );

  const canAutoPost =
    evaluation.issues.length === 0 &&
    evaluation.isBalanced &&
    !evaluation.isDuplicate;

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white border border-black/10 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-sm font-bold text-[#141311]">
                {invoice.invoiceNumber}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F6F5F1] text-[#57534E]">
                {invoice.poNumber}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F6F5F1] text-[#57534E]">
                {invoice.grnNumber}
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-[#141311]">
              {invoice.vendorName}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#78716C]">
              <span>Issued: {invoice.issueDate}</span>
              <span>Due: {invoice.dueDate}</span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                <Fingerprint className="w-3.5 h-3.5 text-[#8A5A2B]" />
                {invoice.idempotencyHash}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {invoice.manualDecision === "approved" ||
            invoice.manualDecision === "rejected" ? (
              <button
                type="button"
                onClick={() => onDecision(invoice.id, null)}
                className="px-4 py-2 rounded-lg border border-black/15 text-xs font-semibold text-[#141311] hover:bg-[#F6F5F1] transition-colors"
              >
                Re-open Review
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onDecision(invoice.id, "rejected")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold hover:bg-rose-100 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => onDecision(invoice.id, "approved")}
                  disabled={evaluation.isDuplicate}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    evaluation.isDuplicate
                      ? "bg-stone-200 text-stone-500 cursor-not-allowed"
                      : "bg-[#141311] text-[#F6F5F1] hover:bg-[#292524]"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-[#D48C46]" />
                  {canAutoPost ? "Approve & Post to ERP" : "Override & Post"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Editable Extraction Fields (Live QA Demo) */}
        <div className="mt-5 pt-4 border-t border-black/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-[#F6F5F1]/70 border border-black/[0.06]">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-semibold text-[#57534E]">
                Vendor Tax / VAT ID
              </span>
              <span
                className={`font-mono font-semibold ${
                  invoice.fieldConfidence.vendorTaxId >= 0.85
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                {Math.round(invoice.fieldConfidence.vendorTaxId * 100)}% conf
              </span>
            </div>
            <input
              type="text"
              value={invoice.vendorTaxId}
              placeholder="Enter Tax ID to clear gate..."
              onChange={(e) => onUpdateTaxId(invoice.id, e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-black/15 rounded-md focus:outline-none focus:border-[#D48C46]"
            />
          </div>

          <div className="p-3 rounded-lg bg-[#F6F5F1]/70 border border-black/[0.06]">
            <div className="text-[11px] font-semibold text-[#57534E] mb-1">
              Overall OCR Confidence
            </div>
            <div className="flex items-baseline justify-between">
              <span
                className={`font-display text-lg font-bold ${
                  invoice.ocrConfidence >= 0.85
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                {Math.round(invoice.ocrConfidence * 100)}%
              </span>
              <span className="text-[10px] text-[#78716C]">
                Gate threshold: 85%
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#F6F5F1]/70 border border-black/[0.06]">
            <div className="text-[11px] font-semibold text-[#57534E] mb-1">
              Invoice Total ({invoice.currency})
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-lg font-bold text-[#141311]">
                {formatMoney(evaluation.totalAmount, invoice.currency)}
              </span>
              <span
                className={`text-[10px] font-mono font-semibold ${
                  Math.abs(evaluation.varianceAmount) < 0.01
                    ? "text-emerald-700"
                    : "text-rose-700"
                }`}
              >
                {evaluation.varianceAmount === 0
                  ? "Exact PO match"
                  : `Var ${evaluation.varianceAmount > 0 ? "+" : ""}${evaluation.varianceAmount.toFixed(2)}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Exception / Match Banner */}
      {evaluation.issues.length > 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-amber-900 font-display text-xs font-bold mb-2">
            <ShieldAlert className="w-4 h-4 text-amber-700" />
            {evaluation.issues.length} Deterministic Validation Issue(s)
            Detected
          </div>
          <ul className="space-y-1.5">
            {evaluation.issues.map((issue, idx) => (
              <li
                key={`${issue.code}-${idx}`}
                className="flex items-start gap-2 text-xs text-amber-900"
              >
                <AlertTriangle
                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                    issue.severity === "critical"
                      ? "text-rose-600"
                      : "text-amber-600"
                  }`}
                />
                <span>
                  <strong className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/80 border border-amber-300 mr-1.5">
                    {issue.code}
                  </strong>
                  {issue.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-2.5 text-emerald-900 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          All deterministic checks passed: unique idempotency hash, Tax ID
          verified, OCR confidence above 85%, and exact 3-Way PO/GRN match.
        </div>
      )}

      {/* 3-Way Match Table */}
      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-black/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-[#141311]">
              3-Way Match Matrix (Invoice vs PO vs GRN)
            </h2>
            <p className="text-[11px] text-[#78716C]">
              Edit billed qty or unit price below to test live deterministic
              variance checks.
            </p>
          </div>
          <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-[#F6F5F1] text-[#57534E]">
            Max Price Drift: 2.0%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F6F5F1]/80 text-[#57534E] text-[10px] uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-2.5">SKU / Item</th>
                <th className="text-right px-3 py-2.5">PO Qty</th>
                <th className="text-right px-3 py-2.5">GRN Rcvd</th>
                <th className="text-right px-3 py-2.5">Inv Qty</th>
                <th className="text-right px-3 py-2.5">PO Price</th>
                <th className="text-right px-3 py-2.5">Inv Price</th>
                <th className="text-right px-4 py-2.5">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {invoice.lines.map((line) => {
                const qtyMismatch = line.invoiceQty > line.grnQty;
                const priceDiffPct =
                  line.poUnitPrice > 0
                    ? ((line.invoiceUnitPrice - line.poUnitPrice) /
                        line.poUnitPrice) *
                      100
                    : 0;
                const priceMismatch = Math.abs(priceDiffPct) > 2;
                return (
                  <tr key={line.id}>
                    <td className="px-4 py-3">
                      <div className="font-mono text-[11px] font-semibold text-[#141311]">
                        {line.sku}
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        {line.description}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[#57534E]">
                      {line.poQty}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[#57534E]">
                      {line.grnQty}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <input
                        type="number"
                        min={0}
                        value={line.invoiceQty}
                        onChange={(e) =>
                          onUpdateLine(
                            invoice.id,
                            line.id,
                            "invoiceQty",
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className={`w-20 text-right font-mono px-2 py-1 rounded border text-xs focus:outline-none ${
                          qtyMismatch
                            ? "bg-rose-50 border-rose-400 text-rose-800 font-semibold"
                            : "bg-white border-black/15"
                        }`}
                      />
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[#57534E]">
                      {line.poUnitPrice.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={line.invoiceUnitPrice}
                        onChange={(e) =>
                          onUpdateLine(
                            invoice.id,
                            line.id,
                            "invoiceUnitPrice",
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className={`w-24 text-right font-mono px-2 py-1 rounded border text-xs focus:outline-none ${
                          priceMismatch
                            ? "bg-amber-50 border-amber-400 text-amber-900 font-semibold"
                            : "bg-white border-black/15"
                        }`}
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-[#141311]">
                      {formatMoney(
                        line.invoiceQty * line.invoiceUnitPrice,
                        invoice.currency
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Double-Entry Journal Preview */}
      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-black/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#8A5A2B]" />
            <h2 className="font-display text-sm font-bold text-[#141311]">
              Double-Entry GL Journal Preview
            </h2>
          </div>
          <span
            className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
              evaluation.isBalanced
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {evaluation.isBalanced ? "Balanced (Dr == Cr)" : "Out of Balance"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F6F5F1]/80 text-[#57534E] text-[10px] uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-2">GL Account</th>
                <th className="text-left px-3 py-2">Account Name</th>
                <th className="text-right px-3 py-2">Debit</th>
                <th className="text-right px-4 py-2">Credit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {evaluation.journalLines.map((jl, idx) => (
                <tr key={`${jl.glAccount}-${idx}`}>
                  <td className="px-4 py-2.5 font-mono font-semibold text-[#141311]">
                    {jl.glAccount}
                  </td>
                  <td className="px-3 py-2.5 text-[#292524]">{jl.glName}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-[#141311]">
                    {jl.debit > 0 ? formatMoney(jl.debit, invoice.currency) : "-"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[#141311]">
                    {jl.credit > 0
                      ? formatMoney(jl.credit, invoice.currency)
                      : "-"}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#F6F5F1]/60 font-semibold">
                <td className="px-4 py-2.5" colSpan={2}>
                  Total Posting
                </td>
                <td className="px-3 py-2.5 text-right font-mono">
                  {formatMoney(totalDebit, invoice.currency)}
                </td>
                <td className="px-4 py-2.5 text-right font-mono">
                  {formatMoney(totalCredit, invoice.currency)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InvoiceWorkbench;
