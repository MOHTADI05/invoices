"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SignInvoiceButton({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSign() {
    setLoading(true);
    setError("");
    const res = await fetch(`/api/invoices/${invoiceId}/sign`, { method: "POST" });
    setLoading(false);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to sign.");
    }
  }

  return (
    <div>
      <Button onClick={handleSign} disabled={loading}>
        {loading ? "Signing…" : "Sign (XADES-B)"}
      </Button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
