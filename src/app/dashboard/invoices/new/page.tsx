import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { customers, products } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NewInvoiceForm } from "@/components/new-invoice-form";

export default async function NewInvoicePage() {
  const company = await getCurrentCompany();
  if (!company) {
    return (
      <div>
        <p className="text-slate-600">Set up your company first.</p>
      </div>
    );
  }
  const [customersList, productsList] = await Promise.all([
    db.select().from(customers).where(eq(customers.companyId, company.id)),
    db.select().from(products).where(eq(products.companyId, company.id)),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">New invoice</h1>
      <Card>
        <CardHeader>
          <CardTitle>Draft invoice</CardTitle>
          <p className="text-sm text-slate-500">Add customer and line items. Confirm to generate TEIF XML.</p>
        </CardHeader>
        <CardContent>
          <NewInvoiceForm customers={customersList} products={productsList} />
        </CardContent>
      </Card>
    </div>
  );
}
