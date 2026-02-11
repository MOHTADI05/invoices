import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { companies } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function getCurrentUserId(): Promise<string | null> {
  const session = await getSession();
  const id = (session?.user as { id?: string } | undefined)?.id;
  return id ?? null;
}

export async function getCurrentCompany() {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const [company] = await db
    .select()
    .from(companies)
    .where(eq(companies.userId, userId))
    .limit(1);
  return company ?? null;
}
