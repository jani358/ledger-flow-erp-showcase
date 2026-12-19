import React, { useMemo, useState } from "react";
import TopBar from "./components/TopBar";
import PipelineStrip from "./components/PipelineStrip";
import InvoiceQueue, { QueueFilter } from "./components/InvoiceQueue";
import InvoiceWorkbench from "./components/InvoiceWorkbench";
import ArchitectureDrawer from "./components/ArchitectureDrawer";
import { INITIAL_INVOICES, InvoiceRecord } from "./data/invoiceData";
import {
  evaluateInvoice,
  exportErpJournalCSV,
  exportErpWebhookJSON,
  InvoiceEvaluation,
} from "./utils/erpPipeline";

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const App: React.FC = () => {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_INVOICES[0].id);
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [archOpen, setArchOpen] = useState(false);

  const evaluations = useMemo(() => {
    const map: Record<string, InvoiceEvaluation> = {};
    for (const inv of invoices) {
      map[inv.id] = evaluateInvoice(inv, invoices);
    }
    return map;
  }, [invoices]);

  const counts = useMemo(() => {
    let matched = 0;
    let exception = 0;
    let approved = 0;
    for (const inv of invoices) {
      const st = evaluations[inv.id]?.status;
      if (st === "auto_matched") matched += 1;
      else if (st === "exception" || st === "duplicate") exception += 1;
      else if (st === "approved") approved += 1;
    }
    return { matched, exception, approved };
  }, [invoices, evaluations]);

  const selectedInvoice =
    invoices.find((i) => i.id === selectedId) || invoices[0];
  const selectedEval = evaluations[selectedInvoice.id];

  const handleUpdateTaxId = (id: string, taxId: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              vendorTaxId: taxId,
              ocrConfidence:
                taxId.trim().length > 4
                  ? Math.max(inv.ocrConfidence, 0.92)
                  : inv.ocrConfidence,
              fieldConfidence: {
                ...inv.fieldConfidence,
                vendorTaxId: taxId.trim().length > 4 ? 0.96 : 0.24,
              },
            }
          : inv
      )
    );
  };

  const handleUpdateLine = (
    invoiceId: string,
    lineId: string,
    field: "invoiceQty" | "invoiceUnitPrice",
    value: number
  ) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              manualDecision: null,
              lines: inv.lines.map((l) =>
                l.id === lineId ? { ...l, [field]: value } : l
              ),
            }
          : inv
      )
    );
  };

  const handleDecision = (
    id: string,
    decision: "approved" | "rejected" | null
  ) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id ? { ...inv, manualDecision: decision } : inv
      )
    );
  };

  const handleReset = () => {
    setInvoices(INITIAL_INVOICES);
    setSelectedId(INITIAL_INVOICES[0].id);
    setFilter("all");
  };

  const handleExportCSV = () => {
    const csv = exportErpJournalCSV(invoices, evaluations);
    downloadFile(csv, "ledgerflow-gl-journals.csv", "text/csv;charset=utf-8;");
  };

  const handleExportJSON = () => {
    const json = exportErpWebhookJSON(invoices, evaluations);
    downloadFile(
      json,
      "ledgerflow-erp-webhook.json",
      "application/json;charset=utf-8;"
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1] text-[#141311]">
      <TopBar
        totalInvoices={invoices.length}
        exceptionCount={counts.exception}
        matchedCount={counts.matched}
        approvedCount={counts.approved}
        onOpenArch={() => setArchOpen(true)}
        onExportJSON={handleExportJSON}
        onExportCSV={handleExportCSV}
        onReset={handleReset}
      />

      <PipelineStrip />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <InvoiceQueue
              invoices={invoices}
              evaluations={evaluations}
              selectedId={selectedInvoice.id}
              filter={filter}
              onSelect={setSelectedId}
              onFilterChange={setFilter}
            />
          </div>

          <div className="lg:col-span-8 xl:col-span-9">
            <InvoiceWorkbench
              invoice={selectedInvoice}
              evaluation={selectedEval}
              onUpdateTaxId={handleUpdateTaxId}
              onUpdateLine={handleUpdateLine}
              onDecision={handleDecision}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-black/10 bg-white py-3.5 px-4 sm:px-6 lg:px-8 text-[11px] text-[#78716C]">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            LedgerFlow - AI Invoice OCR-to-ERP &amp; 3-Way Match Agent
            (Portfolio Showcase)
          </span>
          <span>
            Deterministic validation + idempotency hash + balanced double-entry
            journals
          </span>
        </div>
      </footer>

      <ArchitectureDrawer open={archOpen} onClose={() => setArchOpen(false)} />
    </div>
  );
};

export default App;
