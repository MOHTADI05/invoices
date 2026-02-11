import Link from "next/link";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function InvoicesPage() {
  const company = await getCurrentCompany();
  if (!company) {
    return (
      <div>
        <p className="text-slate-600">Set up your company first.</p>
        <Link href="/dashboard/company"><Button className="mt-4">Company setup</Button></Link>
      </div>
    );
  }
  const list = await db
    .select()
    .from(invoices)
    .where(eq(invoices.companyId, company.id))
    .orderBy(desc(invoices.createdAt));
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Invoices</h1>
        <Link href="/dashboard/invoices/new"><Button>New invoice</Button></Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {list.length === 0 ? (
            <p className="text-slate-500">No invoices yet.</p>
          ) : (
            <ul className="space-y-2">
              {list.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between border-b border-slate-100 py-3">
                  <div>
                    <span className="font-medium">{inv.invoiceNumber}</span>
                    <span className="ml-2 text-slate-500">{inv.totalAmount} TND · {inv.status}</span>
                    {inv.ttnReferenceId && (
                      <span className="ml-2 text-xs text-primary-600">TTN: {inv.ttnReferenceId}</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/invoices/${inv.id}`}><Button variant="outline" size="sm">View</Button></Link>
                    <Link href={`/dashboard/invoices/${inv.id}/pdf`}><Button variant="ghost" size="sm">PDF</Button></Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
