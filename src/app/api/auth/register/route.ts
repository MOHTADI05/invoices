import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "At least one uppercase").regex(/[a-z]/, "At least one lowercase").regex(/\d/, "At least one number"),
  name: z.string().min(1).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const { email, password, name } = parsed.data;
    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const [user] = await db
      .insert(users)
      .values({ email, passwordHash, name: name ?? null })
      .returning({ id: users.id, email: users.email, name: users.name });
    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (e) {
    console.error("[register]", e);
    const message = e instanceof Error ? e.message : "Registration failed";
    const isDbError = /connection|ECONNREFUSED|password|database|POSTGRES/i.test(message);
    return NextResponse.json(
      { error: isDbError ? "Database unavailable. Check POSTGRES_URL and that the database exists." : "Registration failed" },
      { status: 500 }
    );
  }
}
