import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices, invoiceLineItems, customers, companies } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmInvoiceButton } from "@/components/confirm-invoice-button";
import { SignInvoiceButton } from "@/components/sign-invoice-button";

export default async function InvoiceDetailPage({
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
  const lines = await db.select().from(invoiceLineItems).where(eq(invoiceLineItems.invoiceId, id));
  const [companyRow] = await db.select().from(companies).where(eq(companies.id, company.id)).limit(1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Invoice {inv.invoiceNumber}</h1>
        <div className="flex gap-2">
          <Link href={`/dashboard/invoices/${id}/pdf`}><Button variant="outline">PDF</Button></Link>
          {inv.status === "draft" && <ConfirmInvoiceButton invoiceId={id} />}
          {inv.status === "teif_generated" && <SignInvoiceButton invoiceId={id} />}
        </div>
      </div>
      <div className="flex gap-2 text-sm text-slate-500">
        <span>Status: <strong className="text-slate-700">{inv.status}</strong></span>
        {inv.ttnReferenceId && <span>TTN: {inv.ttnReferenceId}</span>}
        {inv.rejectionReason && <span className="text-red-600">{inv.rejectionReason}</span>}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Seller</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {companyRow && (
              <>
                <p className="font-medium">{companyRow.name}</p>
                <p>Tax ID: {companyRow.taxId}</p>
                <p>{companyRow.address}</p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Buyer</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {customer && (
              <>
                <p className="font-medium">{customer.name}</p>
                <p>Tax ID: {customer.taxId}</p>
                {customer.address && <p>{customer.address}</p>}
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Lines</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-2">Description</th>
                <th className="pb-2">Qty</th>
                <th className="pb-2">Unit price</th>
                <th className="pb-2">VAT %</th>
                <th className="pb-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.id} className="border-b">
                  <td className="py-2">{l.description}</td>
                  <td>{l.quantity}</td>
                  <td>{l.unitPrice} TND</td>
                  <td>{l.taxRate}%</td>
                  <td className="text-right">{l.lineTotal} TND</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-right font-semibold">Total: {inv.totalAmount} TND</p>
        </CardContent>
      </Card>
      <Link href="/dashboard/invoices"><Button variant="outline">Back to invoices</Button></Link>
    </div>
  );
}
