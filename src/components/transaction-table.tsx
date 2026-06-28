"use client";

import { useEffect, useState } from "react";
import { formatCurrency, formatDate, formatAmountFromStripe } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  stripeSessionId: string | null;
  createdAt: string;
}

interface PaymentsResponse {
  payments: Payment[];
  stats: {
    totalRevenue: number;
    successfulCount: number;
  };
}

export function TransactionTable({ refreshKey = 0 }: { refreshKey?: number }) {
  const [data, setData] = useState<PaymentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPayments() {
      setLoading(true);
      try {
        const res = await fetch("/api/payments");
        if (!res.ok) throw new Error("Failed to load payments");
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading data");
      } finally {
        setLoading(false);
      }
    }
    fetchPayments();
  }, [refreshKey]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-slate-500">
          Loading transactions...
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-red-600">{error}</CardContent>
      </Card>
    );
  }

  const payments = data?.payments ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction history</CardTitle>
        <CardDescription>
          {data?.stats.successfulCount ?? 0} successful payments ·{" "}
          {formatCurrency(
            formatAmountFromStripe(data?.stats.totalRevenue ?? 0, "usd")
          )}{" "}
          total volume
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {payments.length === 0 ? (
          <div className="px-6 py-12 text-center text-slate-500">
            No transactions yet. Create your first payment to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-left text-slate-500">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="hidden px-6 py-3 font-medium md:table-cell">Session ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/50">
                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {formatDate(payment.createdAt)}
                    </td>
                    <td className="max-w-[200px] truncate px-6 py-4 text-slate-900">
                      {payment.description || "—"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                      {formatCurrency(
                        formatAmountFromStripe(payment.amount, payment.currency),
                        payment.currency
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={payment.status} />
                    </td>
                    <td className="hidden max-w-[140px] truncate px-6 py-4 font-mono text-xs text-slate-400 md:table-cell">
                      {payment.stripeSessionId?.slice(0, 20) ?? "—"}…
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
