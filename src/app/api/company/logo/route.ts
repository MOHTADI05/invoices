import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { companies } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2MB

export async function POST(req: Request) {
  const company = await getCurrentCompany();
  if (!company) return NextResponse.json({ error: "No company" }, { status: 400 });

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("logo");
  // In Node.js API routes, formData entries are Blob-like (not the browser File class)
  const blob = file && typeof file === "object" && "arrayBuffer" in file ? (file as Blob) : null;
  if (!blob) {
    return NextResponse.json({ error: "No logo file provided" }, { status: 400 });
  }

  const type = blob.type ?? "";
  const size = "size" in blob ? Number(blob.size) : 0;
  if (!ALLOWED_TYPES.includes(type)) {
    return NextResponse.json(
      { error: "Invalid file type. Use PNG, JPEG, or WebP." },
      { status: 400 }
    );
  }
  if (size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "File too large. Maximum 2MB." },
      { status: 400 }
    );
  }

  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg";
  const filename = `${company.id}.${ext}`;
  const dir = path.join(process.cwd(), "public", "company-logos");
  const filepath = path.join(dir, filename);

  try {
    await mkdir(dir, { recursive: true });
    const buffer = Buffer.from(await blob.arrayBuffer());
    await writeFile(filepath, buffer);
  } catch (e) {
    console.error("[company/logo]", e);
    return NextResponse.json({ error: "Failed to save logo" }, { status: 500 });
  }

  const logoUrl = `/company-logos/${filename}`;
  await db
    .update(companies)
    .set({ logoUrl, updatedAt: new Date() })
    .where(eq(companies.id, company.id));

  return NextResponse.json({ logoUrl });
}
