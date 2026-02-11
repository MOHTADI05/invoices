import { notFound } from "next/navigation";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { customers } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CustomerForm } from "@/components/customer-form";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const company = await getCurrentCompany();
  if (!company) notFound();
  const { id } = await params;
  const [customer] = await db
    .select()
    .from(customers)
    .where(and(eq(customers.id, id), eq(customers.companyId, company.id)))
    .limit(1);
  if (!customer) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit customer</h1>
      <Card>
        <CardHeader>
          <CardTitle>{customer.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomerForm initial={customer} id={id} />
        </CardContent>
      </Card>
    </div>
  );
}
