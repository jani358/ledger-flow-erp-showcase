import React from "react";
import { ScanLine, Fingerprint, GitCompare, BookOpenCheck } from "lucide-react";

const STAGES = [
  {
    step: "01",
    title: "OCR & Structured Extract",
    desc: "Gemini / Vision API returns strict JSON lines, tax ID, and field confidence scores.",
    icon: ScanLine,
  },
  {
    step: "02",
    title: "Idempotency & Duplicate Gate",
    desc: "SHA-256 content hash blocks duplicate PDFs and webhook retries before posting.",
    icon: Fingerprint,
  },
  {
    step: "03",
    title: "3-Way PO / GRN Match",
    desc: "Code checks unit price tolerance (2%), billed qty vs received GRN, and tax rules.",
    icon: GitCompare,
  },
  {
    step: "04",
    title: "Double-Entry GL & HITL",
    desc: "Clean invoices auto-generate balanced journals. Exceptions route to finance review.",
    icon: BookOpenCheck,
  },
];

const PipelineStrip: React.FC = () => {
  return (
    <section
      className="bg-white border-b border-black/10"
      aria-label="Invoice automation pipeline stages"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.step}
                className="flex items-start gap-3 p-3 rounded-lg bg-[#F6F5F1]/70 border border-black/[0.06]"
              >
                <div className="w-8 h-8 rounded-md bg-[#141311] text-[#F6F5F1] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#D48C46]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#8A5A2B]">
                    Stage {stage.step}
                  </div>
                  <div className="font-display text-xs font-bold text-[#141311]">
                    {stage.title}
                  </div>
                  <p className="text-[11px] text-[#57534E] leading-snug mt-0.5">
                    {stage.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PipelineStrip;
