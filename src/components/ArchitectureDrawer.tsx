import React from "react";
import { X, Database, Cpu, Braces, ShieldCheck } from "lucide-react";
import {
  BACKEND_SQL_SCHEMA,
  GEMINI_JSON_SCHEMA,
  GO_WORKER_SNIPPET,
} from "../utils/erpPipeline";

interface ArchitectureDrawerProps {
  open: boolean;
  onClose: () => void;
}

const ArchitectureDrawer: React.FC<ArchitectureDrawerProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Backend architecture and SQL inspector"
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-2xl h-full bg-[#141311] text-[#F6F5F1] overflow-y-auto border-l border-white/15">
        <div className="sticky top-0 z-10 bg-[#141311] border-b border-white/10 px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <span className="block text-[10px] font-bold tracking-[0.2em] uppercase text-[#D48C46] mb-1">
              Production Architecture
            </span>
            <h2 className="font-display text-lg font-bold">
              Go Worker, PostgreSQL Row Locks &amp; Gemini Schema
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close architecture drawer"
            className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center hover:bg-white hover:text-[#141311] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                icon: Braces,
                title: "Structured Extraction",
                body: "LLM returns strict JSON matching invoice headers and line items with per-field confidence.",
              },
              {
                icon: ShieldCheck,
                title: "Idempotency Hash",
                body: "UNIQUE constraint on SHA-256 hash stops duplicate PDFs and double payments automatically.",
              },
              {
                icon: Database,
                title: "Atomic Double-Entry",
                body: "PostgreSQL transaction + SELECT FOR UPDATE ensures balanced Debit == Credit under concurrency.",
              },
              {
                icon: Cpu,
                title: "Go + Kafka Worker",
                body: "Decoupled ingestion queue retries OCR failures via dead-letter queue without blocking uploads.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-4 rounded-lg border border-white/10 bg-white/[0.03]"
                >
                  <Icon className="w-4 h-4 text-[#D48C46] mb-2" />
                  <h3 className="font-display text-xs font-bold mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[#F6F5F1]/70 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#D48C46] mb-2">
              1. PostgreSQL Schema &amp; Atomic Posting
            </h3>
            <pre className="p-4 rounded-lg bg-black/50 border border-white/10 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
              {BACKEND_SQL_SCHEMA}
            </pre>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#D48C46] mb-2">
              2. Go Consumer Worker (Kafka + Gemini)
            </h3>
            <pre className="p-4 rounded-lg bg-black/50 border border-white/10 text-[11px] font-mono text-sky-300 overflow-x-auto leading-relaxed">
              {GO_WORKER_SNIPPET}
            </pre>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#D48C46] mb-2">
              3. Gemini ResponseSchema (JSON Output)
            </h3>
            <pre className="p-4 rounded-lg bg-black/50 border border-white/10 text-[11px] font-mono text-amber-200 overflow-x-auto leading-relaxed">
              {GEMINI_JSON_SCHEMA}
            </pre>
          </div>

          <div className="p-4 rounded-lg border border-[#D48C46]/40 bg-[#D48C46]/10">
            <div className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#F1D5B5] mb-1">
              Interview / Client Pitch Script
            </div>
            <p className="text-xs text-[#F6F5F1]/90 leading-relaxed">
              "LedgerFlow combines LLM structured extraction with strict
              deterministic accounting controls. Every invoice gets a SHA-256
              idempotency hash to prevent double payments, runs a 3-way match
              against PO and GRN quantities and prices, and posts balanced
              double-entry journals inside a PostgreSQL transaction using row
              locks. Only low-confidence or mismatched invoices ever reach a
              human finance reviewer."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureDrawer;
