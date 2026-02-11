import { getCurrentCompany } from "@/lib/session";
import { CompanyForm } from "@/components/company-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function CompanyPage() {
  const company = await getCurrentCompany();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Company</h1>
      <Card>
        <CardHeader>
          <CardTitle>Company details</CardTitle>
          <p className="text-sm text-slate-500">Tax ID, address, and VAT. Required for legal invoices.</p>
        </CardHeader>
        <CardContent>
          <CompanyForm initial={company} />
        </CardContent>
      </Card>
    </div>
  );
}
