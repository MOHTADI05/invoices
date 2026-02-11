"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { customers } from "@/lib/db/schema";

type Customer = typeof customers.$inferSelect;

export function CustomerForm({
  initial,
  id,
}: {
  initial?: Customer | null;
  id?: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [taxId, setTaxId] = useState(initial?.taxId ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [contactInfo, setContactInfo] = useState(initial?.contactInfo ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setTaxId(initial.taxId);
      setAddress(initial.address ?? "");
      setContactInfo(initial.contactInfo ?? "");
    }
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const url = id ? `/api/customers/${id}` : "/api/customers";
    const method = id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, taxId, address: address || undefined, contactInfo: contactInfo || undefined }),
    });
    setSaving(false);
    if (res.ok) {
      router.push("/dashboard/customers");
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
        <label className="mb-1 block text-sm font-medium">Tax ID</label>
        <Input value={taxId} onChange={(e) => setTaxId(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Address (optional)</label>
        <Input value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Contact (optional)</label>
        <Input value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        <Link href="/dashboard/customers"><Button type="button" variant="outline">Cancel</Button></Link>
      </div>
    </form>
  );
}
