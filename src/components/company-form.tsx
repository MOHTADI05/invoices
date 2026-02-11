"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SignaturePad } from "@/components/signature-pad";
import type { companies } from "@/lib/db/schema";

type Company = typeof companies.$inferSelect | null;

export function CompanyForm({ initial }: { initial: Company }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [taxId, setTaxId] = useState(initial?.taxId ?? "");
  const [vatNumber, setVatNumber] = useState(initial?.vatNumber ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [contactInfo, setContactInfo] = useState(initial?.contactInfo ?? "");
  const [logoUrl, setLogoUrl] = useState<string | null>(initial?.logoUrl ?? null);
  const [signatureImageUrl, setSignatureImageUrl] = useState<string | null>(initial?.signatureImageUrl ?? null);
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [signatureSaving, setSignatureSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setTaxId(initial.taxId);
      setVatNumber(initial.vatNumber ?? "");
      setAddress(initial.address);
      setContactInfo(initial.contactInfo ?? "");
      setLogoUrl(initial.logoUrl ?? null);
      setSignatureImageUrl(initial.signatureImageUrl ?? null);
    }
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        taxId,
        vatNumber: vatNumber || undefined,
        address,
        contactInfo: contactInfo || undefined,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setMessage({ type: "ok", text: "Saved." });
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage({ type: "err", text: data.message ?? "Failed to save." });
    }
  }

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    setMessage(null);
    const formData = new FormData();
    formData.append("logo", file);
    try {
      const res = await fetch("/api/company/logo", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setLogoUrl(data.logoUrl);
        setMessage({ type: "ok", text: "Logo updated." });
        router.refresh();
      } else {
        setMessage({ type: "err", text: data.error ?? "Failed to upload logo." });
      }
    } finally {
      setLogoUploading(false);
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  }

  async function handleSaveSignature(dataUrl: string) {
    setSignatureSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/company/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSignatureImageUrl(data.signatureImageUrl);
        setMessage({ type: "ok", text: "Signature saved." });
        router.refresh();
      } else {
        setMessage({ type: "err", text: data.error ?? "Failed to save signature." });
      }
    } finally {
      setSignatureSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      {message && (
        <p className={message.type === "ok" ? "text-green-600" : "text-red-600"}>
          {message.text}
        </p>
      )}
      <div>
        <label htmlFor="company-logo" className="mb-1 block text-sm font-medium">Company logo</label>
        {logoUrl && (
          <div className="mb-2">
            <img
              src={logoUrl}
              alt="Company logo"
              className="h-20 w-auto object-contain border border-slate-200 rounded"
            />
          </div>
        )}
        <input
          id="company-logo"
          ref={logoInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          onChange={handleLogoChange}
          disabled={logoUploading}
          aria-describedby="company-logo-hint"
          className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
        />
        <p id="company-logo-hint" className="mt-1 text-xs text-slate-500">PNG, JPEG or WebP. Max 2MB. Shown on invoices.</p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Company signature</label>
        <p className="mb-2 text-xs text-slate-500">Draw with mouse or touch. Shown on invoice PDFs.</p>
        {signatureImageUrl && (
          <div className="mb-2">
            <img
              src={signatureImageUrl}
              alt="Company signature"
              className="h-14 w-auto max-w-[200px] object-contain border border-slate-200 rounded bg-white"
            />
          </div>
        )}
        <SignaturePad
          onSave={handleSaveSignature}
          disabled={signatureSaving}
          currentImageUrl={signatureImageUrl}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Company name</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Tax ID</label>
        <Input value={taxId} onChange={(e) => setTaxId(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">VAT number (optional)</label>
        <Input value={vatNumber} onChange={(e) => setVatNumber(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Address</label>
        <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Contact info (optional)</label>
        <Input value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} />
      </div>
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
