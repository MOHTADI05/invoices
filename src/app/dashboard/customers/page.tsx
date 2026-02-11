import Link from "next/link";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { customers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CustomersPage() {
  const company = await getCurrentCompany();
  if (!company) {
    return (
      <div>
        <p className="text-slate-600">Set up your company first.</p>
        <Link href="/dashboard/company"><Button className="mt-4">Company setup</Button></Link>
      </div>
    );
  }
  const list = await db.select().from(customers).where(eq(customers.companyId, company.id));
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Customers</h1>
        <Link href="/dashboard/customers/new"><Button>Add customer</Button></Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All customers</CardTitle>
        </CardHeader>
        <CardContent>
          {list.length === 0 ? (
            <p className="text-slate-500">No customers yet.</p>
          ) : (
            <ul className="space-y-2">
              {list.map((c) => (
                <li key={c.id} className="flex items-center justify-between border-b border-slate-100 py-3">
                  <div>
                    <span className="font-medium">{c.name}</span>
                    <span className="ml-2 text-slate-500">Tax ID: {c.taxId}</span>
                  </div>
                  <Link href={`/dashboard/customers/${c.id}`}><Button variant="outline" size="sm">Edit</Button></Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
