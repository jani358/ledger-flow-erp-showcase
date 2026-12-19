import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CopyX,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { InvoiceRecord, InvoiceWorkflowStatus } from "../data/invoiceData";
import { formatMoney, InvoiceEvaluation } from "../utils/erpPipeline";

export type QueueFilter = "all" | "exception" | "auto_matched" | "approved";

interface InvoiceQueueProps {
  invoices: InvoiceRecord[];
  evaluations: Record<string, InvoiceEvaluation>;
  selectedId: string;
  filter: QueueFilter;
  onSelect: (id: string) => void;
  onFilterChange: (f: QueueFilter) => void;
}

const STATUS_META: Record<
  InvoiceWorkflowStatus,
  { label: string; className: string; icon: React.FC<{ className?: string }> }
> = {
  auto_matched: {
    label: "Auto-Matched",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: CheckCircle2,
  },
  exception: {
    label: "Exception",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    icon: AlertTriangle,
  },
  duplicate: {
    label: "Duplicate",
    className: "bg-rose-50 text-rose-800 border-rose-200",
    icon: CopyX,
  },
  approved: {
    label: "Posted to ERP",
    className: "bg-sky-50 text-sky-800 border-sky-200",
    icon: ShieldCheck,
  },
  rejected: {
    label: "Rejected",
    className: "bg-stone-100 text-stone-700 border-stone-300",
    icon: XCircle,
  },
};

const InvoiceQueue: React.FC<InvoiceQueueProps> = ({
  invoices,
  evaluations,
  selectedId,
  filter,
  onSelect,
  onFilterChange,
}) => {
  const filtered = invoices.filter((inv) => {
    const status = evaluations[inv.id]?.status;
    if (filter === "all") return true;
    if (filter === "exception") {
      return status === "exception" || status === "duplicate";
    }
    return status === filter;
  });

  const tabs: { key: QueueFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "exception", label: "Exceptions" },
    { key: "auto_matched", label: "Matched" },
    { key: "approved", label: "Posted" },
  ];

  return (
    <aside className="bg-white border border-black/10 rounded-xl overflow-hidden flex flex-col">
      <div className="p-4 border-b border-black/10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-sm font-bold text-[#141311]">
            Ingestion Queue
          </h2>
          <span className="text-[11px] font-mono text-[#78716C]">
            {filtered.length} docs
          </span>
        </div>

        <div className="flex items-center gap-1 bg-[#F6F5F1] p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onFilterChange(tab.key)}
              className={`flex-1 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                filter === tab.key
                  ? "bg-[#141311] text-[#F6F5F1]"
                  : "text-[#57534E] hover:text-[#141311]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-black/[0.06] max-h-[680px] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#78716C]">
            No invoices match this filter.
          </div>
        ) : (
          filtered.map((inv) => {
            const ev = evaluations[inv.id];
            const meta = STATUS_META[ev.status];
            const Icon = meta.icon;
            const active = inv.id === selectedId;
            return (
              <button
                key={inv.id}
                type="button"
                onClick={() => onSelect(inv.id)}
                className={`w-full text-left p-4 transition-colors ${
                  active
                    ? "bg-[#FAF6F0] border-l-4 border-l-[#D48C46]"
                    : "hover:bg-[#F6F5F1]/60 border-l-4 border-l-transparent"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="font-mono text-xs font-semibold text-[#141311]">
                    {inv.invoiceNumber}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${meta.className}`}
                  >
                    <Icon className="w-3 h-3" />
                    {meta.label}
                  </span>
                </div>

                <div className="text-xs font-semibold text-[#292524] truncate">
                  {inv.vendorName}
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-[#78716C]">
                  <span>
                    {inv.sourceChannel} | OCR{" "}
                    <strong
                      className={
                        inv.ocrConfidence >= 0.85
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }
                    >
                      {Math.round(inv.ocrConfidence * 100)}%
                    </strong>
                  </span>
                  <span className="font-mono font-semibold text-[#141311]">
                    {formatMoney(ev.totalAmount, inv.currency)}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
};

export default InvoiceQueue;
