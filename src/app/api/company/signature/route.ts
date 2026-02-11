import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { companies } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });

  let body: { image?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const dataUrl = body.image;
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/png;base64,")) {
    return NextResponse.json(
      { error: "Provide a PNG image as data URL: { image: 'data:image/png;base64,...' }" },
      { status: 400 }
    );
  }

  const base64 = dataUrl.replace(/^data:image\/png;base64,/, "");
  let buffer: Buffer;
  try {
    buffer = Buffer.from(base64, "base64");
  } catch {
    return NextResponse.json({ error: "Invalid base64 image" }, { status: 400 });
  }

  if (buffer.length > 500 * 1024) {
    return NextResponse.json({ error: "Signature image too large. Max 500KB." }, { status: 400 });
  }

  const filename = `${company.id}.png`;
  const dir = path.join(process.cwd(), "public", "company-signatures");
  const filepath = path.join(dir, filename);

  try {
    await mkdir(dir, { recursive: true });
    await writeFile(filepath, buffer);
  } catch (e) {
    console.error("[company/signature]", e);
    return NextResponse.json({ error: "Failed to save signature" }, { status: 500 });
  }

  const signatureImageUrl = `/company-signatures/${filename}`;
  await db
    .update(companies)
    .set({ signatureImageUrl, updatedAt: new Date() })
    .where(eq(companies.id, company.id));

  return NextResponse.json({ signatureImageUrl });
}
