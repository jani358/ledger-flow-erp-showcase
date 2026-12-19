import React from "react";
import { Code2, Download, FileSpreadsheet, RotateCcw } from "lucide-react";

interface TopBarProps {
  totalInvoices: number;
  exceptionCount: number;
  matchedCount: number;
  approvedCount: number;
  onOpenArch: () => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onReset: () => void;
}

const TopBar: React.FC<TopBarProps> = ({
  totalInvoices,
  exceptionCount,
  matchedCount,
  approvedCount,
  onOpenArch,
  onExportJSON,
  onExportCSV,
  onReset,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm text-[#0F172A] border-b border-[#E2E8F0]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.svg"
            alt="LedgerFlow logo"
            className="w-7 h-7 rounded-md shrink-0"
          />
          <span className="font-semibold text-base tracking-tight text-[#0F172A]">
            LedgerFlow
          </span>
          <span className="hidden md:inline-block h-4 w-[1px] bg-[#E2E8F0]" />
          <span className="hidden md:inline-block text-[11px] font-medium text-[#64748B]">
            Invoice OCR-to-ERP Agent
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-4 text-xs">
          <span className="text-[#64748B]">
            Queue:{" "}
            <strong className="text-[#0F172A] font-semibold">
              {totalInvoices}
            </strong>
          </span>
          <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
            Matched: <strong className="font-semibold">{matchedCount}</strong>
          </span>
          <span className="text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
            Exceptions:{" "}
            <strong className="font-semibold">{exceptionCount}</strong>
          </span>
          <span className="text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md">
            Posted: <strong className="font-semibold">{approvedCount}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReset}
            title="Reset sample queue"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-[#475569] text-xs font-medium hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onOpenArch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-[#0F172A] text-xs font-medium hover:bg-[#F8FAFC] transition-colors"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Go + SQL &amp; Schema</span>
          </button>

          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0F172A] text-white text-xs font-medium hover:bg-[#1E293B] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ERP JSON</span>
          </button>

          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white text-[#475569] text-xs font-medium hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">GL CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
