import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  unitPrice: z.string().or(z.number()),
  taxRate: z.string().or(z.number()).optional(),
});

export async function GET() {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });
  const list = await db.select().from(products).where(eq(products.companyId, company.id));
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });
  const body = await req.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.flatten(), { status: 400 });
  const p = parsed.data;
  const unitPrice = typeof p.unitPrice === "number" ? String(p.unitPrice) : p.unitPrice;
  const taxRate = p.taxRate != null ? String(p.taxRate) : "0";
  const [created] = await db
    .insert(products)
    .values({ companyId: company.id, name: p.name, description: p.description ?? null, unitPrice, taxRate })
    .returning();
  return NextResponse.json(created);
}
