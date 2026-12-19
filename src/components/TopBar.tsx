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
    <header className="sticky top-0 z-30 bg-[#141311] text-[#F6F5F1] border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-display font-bold text-lg tracking-tight">
            LedgerFlow<span className="text-[#D48C46]">.</span>
          </span>
          <span className="hidden md:inline-block h-4 w-[1px] bg-white/15" />
          <span className="hidden md:inline-block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#F6F5F1]/60">
            AI Invoice OCR-to-ERP Agent
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-5 text-xs">
          <span className="text-[#F6F5F1]/65">
            Queue:{" "}
            <strong className="text-[#F6F5F1] font-semibold">
              {totalInvoices}
            </strong>
          </span>
          <span className="text-emerald-400">
            Matched:{" "}
            <strong className="font-semibold">{matchedCount}</strong>
          </span>
          <span className="text-amber-400">
            Exceptions:{" "}
            <strong className="font-semibold">{exceptionCount}</strong>
          </span>
          <span className="text-sky-400">
            Posted: <strong className="font-semibold">{approvedCount}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onReset}
            title="Reset sample queue"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-white/15 text-[#F6F5F1]/75 text-[11px] font-semibold hover:bg-white/10 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onOpenArch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D48C46]/60 text-[#F1D5B5] text-[11px] font-semibold hover:bg-[#D48C46]/15 transition-colors"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Go + SQL &amp; Schema</span>
          </button>

          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F6F5F1] text-[#141311] text-[11px] font-semibold hover:bg-[#E7E3D8] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ERP JSON</span>
          </button>

          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 text-[#F6F5F1]/85 text-[11px] font-semibold hover:bg-white/10 transition-colors"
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
