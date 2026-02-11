"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import type { Session } from "next-auth";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/company", label: "Company" },
  { href: "/dashboard/customers", label: "Customers" },
  { href: "/dashboard/products", label: "Products" },
  { href: "/dashboard/invoices", label: "Invoices" },
];

export function DashboardNav({ user }: { user: Session["user"] }) {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-2">
      {links.map(({ href, label }) => (
        <Link key={href} href={href}>
          <Button
            variant={pathname === href ? "default" : "ghost"}
            size="sm"
            className="nav-link-glass"
          >
            {label}
          </Button>
        </Link>
      ))}
      <span className="ml-4 text-sm text-slate-400">{user?.email}</span>
      <Button variant="ghost" size="sm" className="nav-link-glass" onClick={() => signOut({ callbackUrl: "/" })}>
        Sign out
      </Button>
    </nav>
  );
}
