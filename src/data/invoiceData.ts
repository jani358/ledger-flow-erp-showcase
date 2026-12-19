export type InvoiceWorkflowStatus =
  | "auto_matched"
  | "exception"
  | "duplicate"
  | "approved"
  | "rejected";

export type CurrencyCode = "USD" | "EUR" | "LKR";

export interface LineItem {
  id: string;
  sku: string;
  description: string;
  glAccount: string;
  glName: string;
  invoiceQty: number;
  invoiceUnitPrice: number;
  poQty: number;
  poUnitPrice: number;
  grnQty: number;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  vendorName: string;
  vendorTaxId: string;
  poNumber: string;
  grnNumber: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  taxRate: number; // e.g. 0.18 for 18% VAT
  ocrConfidence: number; // 0 to 1
  fieldConfidence: {
    vendorName: number;
    vendorTaxId: number;
    invoiceNumber: number;
    poNumber: number;
    totals: number;
  };
  sourceChannel: "Email PDF" | "Supplier Portal" | "WhatsApp Scan";
  idempotencyHash: string;
  lines: LineItem[];
  reviewerNote?: string;
  manualDecision?: "approved" | "rejected" | null;
}

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: "inv-001",
    invoiceNumber: "INV-2026-0412",
    vendorName: "Apex Cloud Infrastructure Ltd",
    vendorTaxId: "VAT-SG-8841209",
    poNumber: "PO-2026-1104",
    grnNumber: "GRN-2026-0891",
    issueDate: "2026-12-10",
    dueDate: "2027-01-09",
    currency: "USD",
    taxRate: 0.09,
    ocrConfidence: 0.98,
    fieldConfidence: {
      vendorName: 0.99,
      vendorTaxId: 0.98,
      invoiceNumber: 0.99,
      poNumber: 0.97,
      totals: 0.99,
    },
    sourceChannel: "Email PDF",
    idempotencyHash: "sha256:9f82a1c4...e012b4",
    lines: [
      {
        id: "l1",
        sku: "CLD-K3S-NODE",
        description: "Managed Kubernetes Worker Nodes (Monthly)",
        glAccount: "5100",
        glName: "Cloud & Hosting Expense",
        invoiceQty: 4,
        invoiceUnitPrice: 280,
        poQty: 4,
        poUnitPrice: 280,
        grnQty: 4,
      },
      {
        id: "l2",
        sku: "DB-PG-HA",
        description: "PostgreSQL HA Primary + Read Replica",
        glAccount: "5100",
        glName: "Cloud & Hosting Expense",
        invoiceQty: 1,
        invoiceUnitPrice: 460,
        poQty: 1,
        poUnitPrice: 460,
        grnQty: 1,
      },
    ],
    manualDecision: null,
  },
  {
    id: "inv-002",
    invoiceNumber: "INV-2026-0415",
    vendorName: "Serendib Packaging Solutions",
    vendorTaxId: "VAT-LK-40911283",
    poNumber: "PO-2026-1109",
    grnNumber: "GRN-2026-0898",
    issueDate: "2026-12-12",
    dueDate: "2027-01-11",
    currency: "USD",
    taxRate: 0.18,
    ocrConfidence: 0.94,
    fieldConfidence: {
      vendorName: 0.97,
      vendorTaxId: 0.95,
      invoiceNumber: 0.96,
      poNumber: 0.94,
      totals: 0.91,
    },
    sourceChannel: "Email PDF",
    idempotencyHash: "sha256:3b14d9f2...77a8c1",
    lines: [
      {
        id: "l3",
        sku: "PKG-BOX-500",
        description: "Export Grade Corrugated Cartons (Pack of 50)",
        glAccount: "5210",
        glName: "Packaging Materials COGS",
        invoiceQty: 100,
        invoiceUnitPrice: 14.5, // +11.5% over PO price 13.0
        poQty: 100,
        poUnitPrice: 13.0,
        grnQty: 100,
      },
      {
        id: "l4",
        sku: "PKG-TAPE-IND",
        description: "Reinforced Branded Sealing Tape",
        glAccount: "5210",
        glName: "Packaging Materials COGS",
        invoiceQty: 40,
        invoiceUnitPrice: 6.25,
        poQty: 40,
        poUnitPrice: 6.25,
        grnQty: 40,
      },
    ],
    manualDecision: null,
  },
  {
    id: "inv-003",
    invoiceNumber: "INV-2026-0412",
    vendorName: "Apex Cloud Infrastructure Ltd",
    vendorTaxId: "VAT-SG-8841209",
    poNumber: "PO-2026-1104",
    grnNumber: "GRN-2026-0891",
    issueDate: "2026-12-10",
    dueDate: "2027-01-09",
    currency: "USD",
    taxRate: 0.09,
    ocrConfidence: 0.97,
    fieldConfidence: {
      vendorName: 0.98,
      vendorTaxId: 0.97,
      invoiceNumber: 0.99,
      poNumber: 0.96,
      totals: 0.98,
    },
    sourceChannel: "Supplier Portal",
    idempotencyHash: "sha256:9f82a1c4...e012b4", // Exact duplicate hash of inv-001
    lines: [
      {
        id: "l5",
        sku: "CLD-K3S-NODE",
        description: "Managed Kubernetes Worker Nodes (Monthly)",
        glAccount: "5100",
        glName: "Cloud & Hosting Expense",
        invoiceQty: 4,
        invoiceUnitPrice: 280,
        poQty: 4,
        poUnitPrice: 280,
        grnQty: 4,
      },
      {
        id: "l6",
        sku: "DB-PG-HA",
        description: "PostgreSQL HA Primary + Read Replica",
        glAccount: "5100",
        glName: "Cloud & Hosting Expense",
        invoiceQty: 1,
        invoiceUnitPrice: 460,
        poQty: 1,
        poUnitPrice: 460,
        grnQty: 1,
      },
    ],
    manualDecision: null,
  },
  {
    id: "inv-004",
    invoiceNumber: "INV-2026-0421",
    vendorName: "Nordic Logistics GmbH",
    vendorTaxId: "", // Missing tax ID triggers exception
    poNumber: "PO-2026-1120",
    grnNumber: "GRN-2026-0912",
    issueDate: "2026-12-15",
    dueDate: "2027-01-14",
    currency: "EUR",
    taxRate: 0.19,
    ocrConfidence: 0.78, // Below 0.85 threshold
    fieldConfidence: {
      vendorName: 0.91,
      vendorTaxId: 0.24,
      invoiceNumber: 0.88,
      poNumber: 0.86,
      totals: 0.82,
    },
    sourceChannel: "WhatsApp Scan",
    idempotencyHash: "sha256:6c41e8a0...19f3d2",
    lines: [
      {
        id: "l7",
        sku: "FRT-EU-AIR",
        description: "Air Freight Clearance & Handling",
        glAccount: "5300",
        glName: "Inbound Freight Expense",
        invoiceQty: 1,
        invoiceUnitPrice: 1240,
        poQty: 1,
        poUnitPrice: 1240,
        grnQty: 1,
      },
    ],
    manualDecision: null,
  },
  {
    id: "inv-005",
    invoiceNumber: "INV-2026-0424",
    vendorName: "Kandy Roasters Wholesale",
    vendorTaxId: "VAT-LK-77201944",
    poNumber: "PO-2026-1128",
    grnNumber: "GRN-2026-0920",
    issueDate: "2026-12-16",
    dueDate: "2027-01-15",
    currency: "USD",
    taxRate: 0.18,
    ocrConfidence: 0.96,
    fieldConfidence: {
      vendorName: 0.98,
      vendorTaxId: 0.96,
      invoiceNumber: 0.98,
      poNumber: 0.95,
      totals: 0.97,
    },
    sourceChannel: "Email PDF",
    idempotencyHash: "sha256:a77c20b9...55e4a9",
    lines: [
      {
        id: "l8",
        sku: "COF-ARAB-1KG",
        description: "Single-Origin Arabica Beans (1kg Bag)",
        glAccount: "1300",
        glName: "Raw Materials Inventory",
        invoiceQty: 60, // Billed 60, only 48 received on GRN
        invoiceUnitPrice: 18,
        poQty: 60,
        poUnitPrice: 18,
        grnQty: 48,
      },
    ],
    manualDecision: null,
  },
];
