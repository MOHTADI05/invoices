/**
 * TEIF (Tunisian Electronic Invoicing Format) XML generator.
 * Produces XML structure compliant with Tunisian e-invoicing requirements.
 * Exact schema should be aligned with TTN/El Fatoora documentation.
 */

export type TeifParty = {
  name: string;
  taxId: string;
  address?: string;
  contactInfo?: string;
};

export type TeifLine = {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  lineTotal: number;
};

export type TeifPayload = {
  invoiceNumber: string;
  issueDate: string; // ISO date
  seller: TeifParty;
  buyer: TeifParty;
  lines: TeifLine[];
  totalAmount: number;
  currency?: string;
};

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function partyToXml(prefix: string, p: TeifParty): string {
  return [
    `<${prefix}Name>${escapeXml(p.name)}</${prefix}Name>`,
    `<${prefix}TaxId>${escapeXml(p.taxId)}</${prefix}TaxId>`,
    p.address ? `<${prefix}Address>${escapeXml(p.address)}</${prefix}Address>` : "",
    p.contactInfo ? `<${prefix}Contact>${escapeXml(p.contactInfo)}</${prefix}Contact>` : "",
  ].filter(Boolean).join("\n");
}

/**
 * Generate TEIF-compliant XML (simplified structure; extend per official XSD).
 */
export function generateTeifXml(payload: TeifPayload): string {
  const linesXml = payload.lines
    .map(
      (l) =>
        `<Line>
  <Description>${escapeXml(l.description)}</Description>
  <Quantity>${l.quantity}</Quantity>
  <UnitPrice>${l.unitPrice}</UnitPrice>
  <TaxRate>${l.taxRate}</TaxRate>
  <LineTotal>${l.lineTotal}</LineTotal>
</Line>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:tunisia:teif:invoice:1.0">
  <InvoiceNumber>${escapeXml(payload.invoiceNumber)}</InvoiceNumber>
  <IssueDate>${payload.issueDate}</IssueDate>
  <Currency>${payload.currency ?? "TND"}</Currency>
  <Seller>
${partyToXml("Seller", payload.seller)
  .split("\n")
  .map((l) => "    " + l)
  .join("\n")}
  </Seller>
  <Buyer>
${partyToXml("Buyer", payload.buyer)
  .split("\n")
  .map((l) => "    " + l)
  .join("\n")}
  </Buyer>
  <Lines>
${linesXml
  .split("\n")
  .map((l) => "    " + l)
  .join("\n")}
  </Lines>
  <TotalAmount>${payload.totalAmount}</TotalAmount>
</Invoice>`;
}
