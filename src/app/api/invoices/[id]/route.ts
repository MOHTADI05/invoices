import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices, invoiceLineItems, customers, products } from "@/lib/db/schema";
import { eq, and, inArray } from "drizzle-orm";

export async function GET(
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
  const lines = await db.select().from(invoiceLineItems).where(eq(invoiceLineItems.invoiceId, id));
  const [customer] = await db.select().from(customers).where(eq(customers.id, inv.customerId)).limit(1);
  const productIds = Array.from(new Set(lines.map((l) => l.productId).filter(Boolean))) as string[];
  const productList = productIds.length
    ? await db.select().from(products).where(inArray(products.id, productIds))
    : [];
  const productMap = Object.fromEntries(productList.map((p) => [p.id, p]));
  return NextResponse.json({
    ...inv,
    customer,
    lineItems: lines.map((l) => ({
      ...l,
      product: l.productId ? productMap[l.productId] : null,
    })),
  });
}
