"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { DollarSign, CheckCircle2, CreditCard } from "lucide-react";
import { TransactionTable } from "@/components/transaction-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const paymentSuccess = searchParams.get("payment") === "success";
  const sessionId = searchParams.get("session_id");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    async function verifyPayment() {
      if (paymentSuccess && sessionId) {
        await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        setRefreshKey((k) => k + 1);
      }
    }
    verifyPayment();
  }, [paymentSuccess, sessionId]);

  useEffect(() => {
    if (paymentSuccess) {
      const url = new URL(window.location.href);
      url.searchParams.delete("payment");
      url.searchParams.delete("session_id");
      window.history.replaceState({}, "", url.pathname);
    }
  }, [paymentSuccess]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {paymentSuccess && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">Payment completed successfully!</p>
        </div>
      )}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-slate-600">Monitor your payments and transaction activity</p>
        </div>
        <Link href="/checkout">
          <Button>
            <CreditCard className="h-4 w-4" />
            New payment
          </Button>
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Revenue (successful)</p>
              <p className="text-2xl font-bold text-slate-900">See transactions below</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Payment provider</p>
              <p className="text-2xl font-bold text-slate-900">Stripe Sandbox</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <TransactionTable refreshKey={refreshKey} />
    </div>
  );
}