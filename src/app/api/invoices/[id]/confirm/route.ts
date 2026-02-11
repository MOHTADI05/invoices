import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices, invoiceLineItems, customers, companies, teifXml } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { generateTeifXml } from "@/lib/teif";

/**
 * Confirm draft invoice: generate TEIF XML and store it.
 * In production: then sign with certificate and submit to TTN.
 */
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });
  const { id } = await params;
  const [inv] = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.companyId, company.id)))
    .limit(1);
  if (!inv) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (inv.status !== "draft") {
    return NextResponse.json({ error: "Invoice is not a draft" }, { status: 400 });
  }
  const [companyRow] = await db.select().from(companies).where(eq(companies.id, company.id)).limit(1);
  const [customer] = await db.select().from(customers).where(eq(customers.id, inv.customerId)).limit(1);
  const lines = await db.select().from(invoiceLineItems).where(eq(invoiceLineItems.invoiceId, id));
  if (!companyRow || !customer) return NextResponse.json({ error: "Missing company or customer" }, { status: 400 });
  const xmlContent = generateTeifXml({
    invoiceNumber: inv.invoiceNumber,
    issueDate: new Date(inv.issueDate).toISOString().slice(0, 10),
    seller: {
      name: companyRow.name,
      taxId: companyRow.taxId,
      address: companyRow.address,
      contactInfo: companyRow.contactInfo ?? undefined,
    },
    buyer: {
      name: customer.name,
      taxId: customer.taxId,
      address: customer.address ?? undefined,
      contactInfo: customer.contactInfo ?? undefined,
    },
    lines: lines.map((l) => ({
      description: l.description,
      quantity: parseFloat(l.quantity),
      unitPrice: parseFloat(l.unitPrice),
      taxRate: parseFloat(l.taxRate),
      lineTotal: parseFloat(l.lineTotal),
    })),
    totalAmount: parseFloat(inv.totalAmount),
    currency: "TND",
  });
  await db.insert(teifXml).values({
    invoiceId: id,
    xmlContent,
    signedXmlContent: null,
  });
  await db
    .update(invoices)
    .set({ status: "teif_generated", updatedAt: new Date() })
    .where(eq(invoices.id, id));
  return NextResponse.json({ ok: true, message: "TEIF XML generated. Sign and submit to TTN for full validation." });
}
