import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices, customers } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const createInvoiceSchema = z.object({
  customerId: z.string().uuid(),
  invoiceNumber: z.string().min(1),
  issueDate: z.string(),
  lineItems: z.array(
    z.object({
      productId: z.string().uuid().optional(),
      description: z.string().min(1),
      quantity: z.string().or(z.number()),
      unitPrice: z.string().or(z.number()),
      taxRate: z.string().or(z.number()).optional(),
    })
  ),
});

export async function GET() {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });
  const list = await db
    .select()
    .from(invoices)
    .where(eq(invoices.companyId, company.id))
    .orderBy(desc(invoices.createdAt));
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });
  const body = await req.json();
  const parsed = createInvoiceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.flatten(), { status: 400 });
  const { customerId, invoiceNumber, issueDate, lineItems } = parsed.data;
  const [customer] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);
  if (!customer || customer.companyId !== company.id) {
    return NextResponse.json({ error: "Invalid customer" }, { status: 400 });
  }
  const quantities = lineItems.map((l) => (typeof l.quantity === "number" ? l.quantity : parseFloat(String(l.quantity))));
  const unitPrices = lineItems.map((l) => (typeof l.unitPrice === "number" ? l.unitPrice : parseFloat(String(l.unitPrice))));
  const taxRates = lineItems.map((l) => (l.taxRate != null ? (typeof l.taxRate === "number" ? l.taxRate : parseFloat(String(l.taxRate))) : 0));
  const lineTotals = quantities.map((q, i) => {
    const sub = q * unitPrices[i];
    return sub * (1 + taxRates[i] / 100);
  });
  const totalAmount = lineTotals.reduce((a, b) => a + b, 0).toFixed(2);
  const [inv] = await db
    .insert(invoices)
    .values({
      companyId: company.id,
      customerId,
      invoiceNumber,
      issueDate: new Date(issueDate),
      totalAmount,
      status: "draft",
    })
    .returning();
  const { invoiceLineItems } = await import("@/lib/db/schema");
  for (let i = 0; i < lineItems.length; i++) {
    const l = lineItems[i];
    const q = quantities[i];
    const up = unitPrices[i];
    const tr = taxRates[i];
    const lt = lineTotals[i].toFixed(2);
    await db.insert(invoiceLineItems).values({
      invoiceId: inv!.id,
      productId: l.productId ?? null,
      description: l.description,
      quantity: String(q),
      unitPrice: String(up),
      taxRate: String(tr),
      lineTotal: lt,
    });
  }
  return NextResponse.json(inv);
}
