import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { customers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(1),
  taxId: z.string().min(1),
  address: z.string().optional(),
  contactInfo: z.string().optional(),
});

export async function GET() {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });
  const list = await db.select().from(customers).where(eq(customers.companyId, company.id));
  return NextResponse.json(list);
}

export async function POST(req: Request) {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });
  const body = await req.json();
  const parsed = customerSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json(parsed.error.flatten(), { status: 400 });
  const [created] = await db
    .insert(customers)
    .values({ companyId: company.id, ...parsed.data })
    .returning();
  return NextResponse.json(created);
}
