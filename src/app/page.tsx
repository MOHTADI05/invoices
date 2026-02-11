import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="liquid-glass-nav sticky top-4 z-50 mx-4 mt-4 rounded-2xl border border-white/10 md:mx-auto md:max-w-6xl">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <span className="font-elegant text-2xl font-semibold text-primary-400">Invoices</span>
          <nav className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost" className="nav-link-glass">Sign in</Button>
            </Link>
            <Link href="/register">
              <Button className="nav-link-glass">Get started</Button>
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="font-elegant text-4xl font-bold tracking-tight text-slate-100 sm:text-5xl">
          Tunisian E-Invoicing
          <br />
          <span className="text-primary-400">Compliant & Simple</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          Issue TEIF-compliant invoices, sign them with your certificate, and submit to TTN.
          One platform for SMEs, enterprises, and accountants.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="/register">
            <Button size="lg">Create account</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              Sign in
            </Button>
          </Link>
        </div>
        <ul className="mt-16 grid gap-4 text-left sm:grid-cols-3">
          <li className="card">
            <div className="card__content flex flex-col p-6">
              <strong className="font-elegant text-primary-400">TEIF XML</strong>
              <p className="mt-2 text-sm text-slate-400">Generate and validate Tunisian e-invoice format.</p>
            </div>
          </li>
          <li className="card">
            <div className="card__content flex flex-col p-6">
              <strong className="font-elegant text-primary-400">TTN</strong>
              <p className="mt-2 text-sm text-slate-400">Submit and track validation with the government platform.</p>
            </div>
          </li>
          <li className="card">
            <div className="card__content flex flex-col p-6">
              <strong className="font-elegant text-primary-400">PDF & QR</strong>
              <p className="mt-2 text-sm text-slate-400">Customer-ready PDFs with official reference QR codes.</p>
            </div>
          </li>
        </ul>
      </main>
    </div>
  );
}
