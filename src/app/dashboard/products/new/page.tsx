import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/product-form";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">New product / service</h1>
      <Card>
        <CardHeader>
          <CardTitle>Product details</CardTitle>
          <p className="text-sm text-slate-500">Unit price and VAT rate for invoice lines.</p>
        </CardHeader>
        <CardContent>
          <ProductForm />
        </CardContent>
      </Card>
    </div>
  );
}
