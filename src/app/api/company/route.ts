import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { companies } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const companySchema = z.object({
  name: z.string().min(1),
  taxId: z.string().min(1),
  vatNumber: z.string().optional(),
  address: z.string().min(1),
  contactInfo: z.string().optional(),
});

export async function GET() {
  const session = await getSession();
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [company] = await db
    .select()
    .from(companies)
    .where(eq(companies.userId, userId))
    .limit(1);
  return NextResponse.json(company ?? null);
}

export async function POST(req: Request) {
  const session = await getSession();
  const userId = (session?.user as { id?: string })?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = companySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(parsed.error.flatten(), { status: 400 });
  }
  const [existing] = await db
    .select()
    .from(companies)
    .where(eq(companies.userId, userId))
    .limit(1);
  if (existing) {
    const [updated] = await db
      .update(companies)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(eq(companies.id, existing.id))
      .returning();
    return NextResponse.json(updated);
  }
  const [created] = await db
    .insert(companies)
    .values({ userId, ...parsed.data })
    .returning();
  return NextResponse.json(created);
}
