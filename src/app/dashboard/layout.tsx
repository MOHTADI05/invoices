import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { DashboardNav } from "@/components/dashboard-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="liquid-glass-nav sticky top-4 z-50 mx-4 mt-4 rounded-2xl border border-white/10 md:mx-auto md:max-w-6xl">
        <div className="flex h-14 items-center justify-between px-4 md:px-6">
          <Link href="/dashboard" className="font-elegant text-xl font-semibold text-primary-400">
            Invoices
          </Link>
          <DashboardNav user={session.user} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 text-slate-200">{children}</main>
    </div>
  );
}
