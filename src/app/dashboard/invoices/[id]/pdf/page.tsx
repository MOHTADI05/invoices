import { notFound } from "next/navigation";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices, invoiceLineItems, customers, companies } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export default async function InvoicePdfPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const company = await getCurrentCompany();
  if (!company) notFound();
  const { id } = await params;
  const [inv] = await db
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.companyId, company.id)))
    .limit(1);
  if (!inv) notFound();
  const [customer] = await db.select().from(customers).where(eq(customers.id, inv.customerId)).limit(1);
  const [companyRow] = await db.select().from(companies).where(eq(companies.id, company.id)).limit(1);
  const lines = await db.select().from(invoiceLineItems).where(eq(invoiceLineItems.invoiceId, id));
  const issueDate = new Date(inv.issueDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-white p-8 text-slate-900 print:p-4">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8 flex justify-between border-b pb-4">
          <div className="flex items-start gap-4">
            {companyRow?.logoUrl && (
              <img
                src={companyRow.logoUrl}
                alt=""
                className="h-20 w-auto max-w-[120px] object-contain shrink-0"
              />
            )}
            <div>
              <h1 className="text-2xl font-bold text-primary-700">INVOICE</h1>
              {companyRow && (
                <p className="mt-1 text-sm">
                  {companyRow.name}<br />
                  Tax ID: {companyRow.taxId}<br />
                  {companyRow.address}
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold">#{inv.invoiceNumber}</p>
            <p className="text-sm">Date: {issueDate}</p>
            {inv.ttnReferenceId && (
              <p className="mt-2 text-xs text-primary-600">TTN Ref: {inv.ttnReferenceId}</p>
            )}
          </div>
        </header>
        <div className="mb-6">
          <p className="text-xs uppercase text-slate-500">Bill to</p>
          {customer && (
            <p className="font-medium">
              {customer.name}<br />
              Tax ID: {customer.taxId}<br />
              {customer.address}
            </p>
          )}
        </div>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-slate-300">
              <th className="py-2 text-left">Description</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Unit price</th>
              <th className="py-2 text-right">VAT %</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className="border-b">
                <td className="py-2">{l.description}</td>
                <td className="text-right">{l.quantity}</td>
                <td className="text-right">{l.unitPrice}</td>
                <td className="text-right">{l.taxRate}%</td>
                <td className="text-right">{l.lineTotal} TND</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-right text-lg font-semibold">Total: {inv.totalAmount} TND</p>
        {companyRow?.signatureImageUrl && (
          <div className="mt-8 flex justify-end">
            <img
              src={companyRow.signatureImageUrl}
              alt="Signature"
              className="h-14 w-auto max-w-[180px] object-contain"
            />
          </div>
        )}
        <footer className="mt-12 border-t pt-4 text-center text-xs text-slate-500">
          Tunisian E-Invoicing · TEIF compliant · Invoices
          {inv.ttnReferenceId && <span> · TTN Ref: {inv.ttnReferenceId}</span>}
        </footer>
      </div>
    </div>
  );
}
