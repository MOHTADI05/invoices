"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { customers, products } from "@/lib/db/schema";

type Customer = typeof customers.$inferSelect;
type Product = typeof products.$inferSelect;

type LineRow = {
  productId: string;
  description: string;
  quantity: string;
  unitPrice: string;
  taxRate: string;
};

export function NewInvoiceForm({
  customers,
  products,
}: {
  customers: Customer[];
  products: Product[];
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [lines, setLines] = useState<LineRow[]>([
    { productId: "", description: "", quantity: "1", unitPrice: "", taxRate: "0" },
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function addLine() {
    setLines((prev) => [...prev, { productId: "", description: "", quantity: "1", unitPrice: "", taxRate: "0" }]);
  }
  function updateLine(i: number, field: keyof LineRow, value: string) {
    setLines((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: value };
      if (field === "productId" && value) {
        const p = products.find((x) => x.id === value);
        if (p) {
          next[i].description = p.name;
          next[i].unitPrice = p.unitPrice;
          next[i].taxRate = p.taxRate;
        }
      }
      return next;
    });
  }
  function removeLine(i: number) {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((_, j) => j !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId,
        invoiceNumber,
        issueDate,
        lineItems: lines.map((l) => ({
          productId: l.productId || undefined,
          description: l.description,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          taxRate: l.taxRate || "0",
        })),
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to create invoice.");
      return;
    }
    const inv = await res.json();
    router.push(`/dashboard/invoices/${inv.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <p className="text-red-600">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="invoice-customer" className="mb-1 block text-sm font-medium">Customer</label>
          <select
            id="invoice-customer"
            className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            required
          >
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Invoice number</label>
          <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Issue date</label>
          <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} required />
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Line items</label>
          <Button type="button" variant="outline" size="sm" onClick={addLine}>Add line</Button>
        </div>
        <div className="mt-2 space-y-2">
          {lines.map((line, i) => (
            <div key={i} className="flex flex-wrap items-end gap-2 rounded border border-slate-200 p-2">
              <select
                className="h-10 w-40 rounded-md border border-slate-300 px-2 text-sm"
                value={line.productId}
                onChange={(e) => updateLine(i, "productId", e.target.value)}
                aria-label={`Line ${i + 1} product`}
              >
                <option value="">Custom</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <Input
                placeholder="Description"
                className="flex-1 min-w-32"
                value={line.description}
                onChange={(e) => updateLine(i, "description", e.target.value)}
                required
              />
              <Input
                type="number"
                step="0.01"
                placeholder="Qty"
                className="w-20"
                value={line.quantity}
                onChange={(e) => updateLine(i, "quantity", e.target.value)}
                required
              />
              <Input
                type="number"
                step="0.01"
                placeholder="Unit price"
                className="w-24"
                value={line.unitPrice}
                onChange={(e) => updateLine(i, "unitPrice", e.target.value)}
                required
              />
              <Input
                type="number"
                step="0.01"
                placeholder="VAT %"
                className="w-16"
                value={line.taxRate}
                onChange={(e) => updateLine(i, "taxRate", e.target.value)}
              />
              <Button type="button" variant="ghost" size="icon" onClick={() => removeLine(i)} disabled={lines.length <= 1}>
                ×
              </Button>
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create draft"}</Button>
        <Link href="/dashboard/invoices"><Button type="button" variant="outline">Cancel</Button></Link>
      </div>
    </form>
  );
}
