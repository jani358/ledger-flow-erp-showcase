# LedgerFlow - AI Invoice OCR-to-ERP & Exception Agent (Showcase)

Interactive frontend showcase demonstrating an automated Accounts Payable (AP) ingestion workbench that pairs structured LLM extraction with deterministic accounting controls before ERP posting.

> **Note:** This is the public frontend showcase repository using sample invoices and an architecture inspector. Any production backend (Go/Kafka workers, PostgreSQL storage, private Gemini API keys, and live ERP webhooks) is maintained in a separate private repository.

## Key Capabilities
- **Idempotency & Duplicate Blocking:** Content-hash deduplication blocks duplicate PDFs and webhook retries before double-payment risk occurs.
- **OCR Confidence & Compliance Gates:** Routes invoices below the `85%` confidence threshold or missing a Vendor Tax / VAT ID into human review.
- **Live 3-Way PO / GRN Match:** Compares Invoice vs Purchase Order vs Goods Receipt Note line-by-line with a `2.0%` price variance tolerance.
- **Balanced Double-Entry GL Preview:** Auto-generates Debit/Credit journal lines and verifies `Debit == Credit` live as fields are edited.
- **Go + SQL & Schema Inspector:** Slide-over drawer showing the PostgreSQL `SELECT ... FOR UPDATE` atomic posting transaction, Go Kafka consumer worker, and Gemini `ResponseSchema`.
- **ERP Exports:** One-click balanced GL Journal CSV and Xero/QuickBooks/Odoo-compatible JSON webhook payload export.

## Tech Stack
- **Frontend:** React 18, TypeScript (strict), Tailwind CSS, Vite, Lucide Icons
- **Production Architecture Design:** Go (Golang), Kafka, PostgreSQL (idempotency unique hash + row-level locks), Gemini Structured Output

## Local Development
```bash
npm install
npm run dev
```

## Build for Production
```bash
npm run build
npm run preview
```

## Author
**Janindu Gayanga** - Software Engineer (Full-Stack, Backend, Cloud & AI)
- Portfolio: https://iamjanindu.com/
- GitHub: https://github.com/jani358
- LinkedIn: https://www.linkedin.com/in/janindu-gayanga
