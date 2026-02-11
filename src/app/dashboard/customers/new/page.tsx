import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CustomerForm } from "@/components/customer-form";

export default function NewCustomerPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">New customer</h1>
      <Card>
        <CardHeader>
          <CardTitle>Customer details</CardTitle>
          <p className="text-sm text-slate-500">Tax ID is required for legal invoices.</p>
        </CardHeader>
        <CardContent>
          <CustomerForm />
        </CardContent>
      </Card>
    </div>
  );
}
