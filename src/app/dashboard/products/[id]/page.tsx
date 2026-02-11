import { notFound } from "next/navigation";
import { getCurrentCompany } from "@/lib/session";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const company = await getCurrentCompany();
  if (!company) notFound();
  const { id } = await params;
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, id), eq(products.companyId, company.id)))
    .limit(1);
  if (!product) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Edit product</h1>
      <Card>
        <CardHeader>
          <CardTitle>{product.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductForm initial={product} id={id} />
        </CardContent>
      </Card>
    </div>
  );
}
