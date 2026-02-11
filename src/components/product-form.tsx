"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { products } from "@/lib/db/schema";

type Product = typeof products.$inferSelect;

export function ProductForm({
  initial,
  id,
}: {
  initial?: Product | null;
  id?: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [unitPrice, setUnitPrice] = useState(initial?.unitPrice ?? "");
  const [taxRate, setTaxRate] = useState(initial?.taxRate ?? "0");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setDescription(initial.description ?? "");
      setUnitPrice(initial.unitPrice);
      setTaxRate(initial.taxRate);
    }
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const url = id ? `/api/products/${id}` : "/api/products";
    const method = id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description: description || undefined,
        unitPrice,
        taxRate: taxRate || "0",
      }),
    });
    setSaving(false);
    if (res.ok) {
      router.push("/dashboard/products");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message ?? "Failed to save.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      {error && <p className="text-red-600">{error}</p>}
      <div>
        <label className="mb-1 block text-sm font-medium">Name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Description (optional)</label>
        <Input value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Unit price (TND)</label>
        <Input type="number" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">VAT rate (%)</label>
        <Input type="number" step="0.01" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        <Link href="/dashboard/products"><Button type="button" variant="outline">Cancel</Button></Link>
      </div>
    </form>
  );
}
