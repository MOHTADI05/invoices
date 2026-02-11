import { db } from "@/lib/db";
import { invoices, invoiceLineItems } from "@/lib/db/schema";
import { eq, and, gte, inArray } from "drizzle-orm";

export type MonthData = {
  month: string; // YYYY-MM
  label: string; // e.g. "Jan 2025"
  income: number; // TND, total amount (TTC)
  tax: number; // TND, Tunisian VAT (TVA) collected
  incomeHT: number; // TND, income excluding tax (HT)
};

/**
 * Tunisian VAT (TVA) per line: lineTotal is TTC (tax-inclusive).
 * Tax = lineTotal * taxRate / (100 + taxRate)
 */
function taxFromLine(lineTotal: number, taxRate: number): number {
  if (taxRate <= 0) return 0;
  return (lineTotal * taxRate) / (100 + taxRate);
}

/**
 * Aggregate income and tax by month for the last 12 months.
 * Uses Tunisian law: 19% standard, 13%, 7%, 0% rates per line item.
 */
export async function getIncomeAndTaxByMonth(
  companyId: string
): Promise<MonthData[]> {
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  oneYearAgo.setMonth(0, 1);
  oneYearAgo.setHours(0, 0, 0, 0);

  const allInvoices = await db
    .select({
      id: invoices.id,
      issueDate: invoices.issueDate,
      totalAmount: invoices.totalAmount,
    })
    .from(invoices)
    .where(
      and(
        eq(invoices.companyId, companyId),
        gte(invoices.issueDate, oneYearAgo)
      )
    );

  const invIds = allInvoices.map((i) => i.id);
  if (invIds.length === 0) {
    return buildEmptyMonths();
  }

  const allLines = await db
    .select({
      invoiceId: invoiceLineItems.invoiceId,
      lineTotal: invoiceLineItems.lineTotal,
      taxRate: invoiceLineItems.taxRate,
    })
    .from(invoiceLineItems)
    .where(inArray(invoiceLineItems.invoiceId, invIds));

  const invMap = new Map(
    allInvoices.map((i) => [i.id, { issueDate: i.issueDate, totalAmount: i.totalAmount }])
  );

  const byMonth = new Map<
    string,
    { income: number; tax: number }
  >();

  for (const inv of allInvoices) {
    const date = new Date(inv.issueDate);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const total = parseFloat(String(inv.totalAmount)) || 0;
    const existing = byMonth.get(monthKey) ?? { income: 0, tax: 0 };
    existing.income += total;
    byMonth.set(monthKey, existing);
  }

  for (const line of allLines) {
    const inv = invMap.get(line.invoiceId);
    if (!inv) continue;
    const date = new Date(inv.issueDate);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const lineTotal = parseFloat(String(line.lineTotal)) || 0;
    const taxRate = parseFloat(String(line.taxRate)) || 0;
    const tax = taxFromLine(lineTotal, taxRate);
    const existing = byMonth.get(monthKey) ?? { income: 0, tax: 0 };
    existing.tax += tax;
    byMonth.set(monthKey, existing);
  }

  return buildMonthData(byMonth);
}

function buildEmptyMonths(): MonthData[] {
  const months: MonthData[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      month: key,
      label: d.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      income: 0,
      tax: 0,
      incomeHT: 0,
    });
  }
  return months;
}

function buildMonthData(
  byMonth: Map<string, { income: number; tax: number }>
): MonthData[] {
  const now = new Date();
  const months: MonthData[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const data = byMonth.get(key) ?? { income: 0, tax: 0 };
    const incomeHT = data.income - data.tax;
    months.push({
      month: key,
      label: d.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      income: Math.round(data.income * 100) / 100,
      tax: Math.round(data.tax * 100) / 100,
      incomeHT: Math.round(incomeHT * 100) / 100,
    });
  }
  return months;
}
