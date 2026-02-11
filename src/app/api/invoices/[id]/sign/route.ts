import { NextResponse } from "next/server";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices, teifXml } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { signTeifXmlXadesB } from "@/lib/xades";
import { readFile } from "fs/promises";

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
  if (inv.status !== "teif_generated") {
    return NextResponse.json(
      { error: "Invoice must be in teif_generated status. Confirm the invoice first." },
      { status: 400 }
    );
  }

  const [teifRow] = await db
    .select()
    .from(teifXml)
    .where(eq(teifXml.invoiceId, id))
    .limit(1);
  if (!teifRow?.xmlContent) {
    return NextResponse.json({ error: "TEIF XML not found for this invoice" }, { status: 400 });
  }

  let keyPem: string;
  let certPem: string;

  if (process.env.COMPANY_SIGNING_KEY_PEM && process.env.COMPANY_SIGNING_CERT_PEM) {
    keyPem = process.env.COMPANY_SIGNING_KEY_PEM;
    certPem = process.env.COMPANY_SIGNING_CERT_PEM;
  } else if (process.env.COMPANY_SIGNING_KEY_PATH && process.env.COMPANY_SIGNING_CERT_PATH) {
    try {
      keyPem = await readFile(process.env.COMPANY_SIGNING_KEY_PATH, "utf8");
      certPem = await readFile(process.env.COMPANY_SIGNING_CERT_PATH, "utf8");
    } catch (e) {
      console.error("[sign] read cert/key files", e);
      return NextResponse.json(
        { error: "Could not read certificate or key file. Check COMPANY_SIGNING_KEY_PATH and COMPANY_SIGNING_CERT_PATH." },
        { status: 500 }
      );
    }
  } else {
    return NextResponse.json(
      {
        error:
          "Signing not configured. Set COMPANY_SIGNING_KEY_PEM and COMPANY_SIGNING_CERT_PEM (or COMPANY_SIGNING_KEY_PATH and COMPANY_SIGNING_CERT_PATH) in .env.local.",
      },
      { status: 400 }
    );
  }

  try {
    const signedXml = signTeifXmlXadesB(teifRow.xmlContent, keyPem, certPem);
    await db
      .update(teifXml)
      .set({ signedXmlContent: signedXml })
      .where(eq(teifXml.invoiceId, id));
    await db
      .update(invoices)
      .set({ status: "signed", updatedAt: new Date() })
      .where(eq(invoices.id, id));
    return NextResponse.json({ ok: true, message: "Invoice signed with XADES-B (RSA-SHA256)." });
  } catch (e) {
    console.error("[sign]", e);
    const msg = e instanceof Error ? e.message : "Signing failed";
    return NextResponse.json(
      { error: msg.includes("key") || msg.includes("cert") ? "Invalid certificate or key." : "Signing failed." },
      { status: 500 }
    );
  }
}
