import Link from "next/link";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { invoices, customers, products } from "@/lib/db/schema";
import { eq, count, desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getIncomeAndTaxByMonth } from "@/lib/dashboard-stats";
import { DashboardCharts } from "@/components/dashboard-charts";

export default async function DashboardPage() {
  const company = await getCurrentCompany();
  if (!company) {
  return (
    <div>
      <p className="text-slate-400">Set up your company first.</p>
      <Link href="/dashboard/company">
        <Button className="mt-4">Company setup</Button>
      </Link>
    </div>
  );
  }

  const [invCount] = await db
    .select({ count: count() })
    .from(invoices)
    .where(eq(invoices.companyId, company.id));
  const [custCount] = await db
    .select({ count: count() })
    .from(customers)
    .where(eq(customers.companyId, company.id));
  const [prodCount] = await db
    .select({ count: count() })
    .from(products)
    .where(eq(products.companyId, company.id));

  const recentInvoices = await db
    .select()
    .from(invoices)
    .where(eq(invoices.companyId, company.id))
    .orderBy(desc(invoices.createdAt))
    .limit(5);

  const chartData = await getIncomeAndTaxByMonth(company.id);
  const totalIncome = chartData.reduce((s, m) => s + m.income, 0);
  const totalTax = chartData.reduce((s, m) => s + m.tax, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-elegant text-2xl font-bold text-slate-100">Dashboard</h1>
        <p className="text-slate-400">{company.name}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{invCount?.count ?? 0}</p>
            <Link href="/dashboard/invoices">
              <Button variant="link" className="p-0 h-auto">View all</Button>
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{custCount?.count ?? 0}</p>
            <Link href="/dashboard/customers">
              <Button variant="link" className="p-0 h-auto">View all</Button>
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Products</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{prodCount?.count ?? 0}</p>
            <Link href="/dashboard/products">
              <Button variant="link" className="p-0 h-auto">View all</Button>
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Income (12 mo)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary-400">{totalIncome.toFixed(2)} TND</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">VAT (12 mo)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-400">{totalTax.toFixed(2)} TND</p>
          </CardContent>
        </Card>
      </div>
      <DashboardCharts data={chartData} />
      <Card>
        <CardHeader>
          <CardTitle>Recent invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {recentInvoices.length === 0 ? (
            <p className="text-slate-400">No invoices yet.</p>
          ) : (
            <ul className="space-y-2">
              {recentInvoices.map((inv) => (
                <li key={inv.id} className="flex justify-between border-b border-white/10 py-2">
                  <span>{inv.invoiceNumber}</span>
                  <span className="text-slate-400">{inv.status}</span>
                  <span>{inv.totalAmount} TND</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/dashboard/invoices/new">
            <Button className="mt-4">New invoice</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
