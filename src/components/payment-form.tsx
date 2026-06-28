"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const PRESET_AMOUNTS = [9.99, 29.99, 49.99, 99.99];

export function PaymentForm() {
  const router = useRouter();
  const [amount, setAmount] = useState("29.99");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(amount),
          description: description || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create payment");
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        router.push("/dashboard?payment=success");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <CardTitle>Create payment</CardTitle>
        <CardDescription>
          Process a secure test payment via Stripe sandbox. Use card{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">4242 4242 4242 4242</code>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset.toFixed(2))}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  amount === preset.toFixed(2)
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                ${preset}
              </button>
            ))}
          </div>

          <Input
            id="amount"
            label="Amount (USD)"
            type="number"
            step="0.01"
            min="0.5"
            max="999999"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <Input
            id="description"
            label="Description (optional)"
            placeholder="e.g. Premium subscription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
          />

          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            <Lock className="h-4 w-4" />
            Pay securely with Stripe
          </Button>

          <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Shield className="h-3.5 w-3.5" />
              PCI-compliant via Stripe
            </span>
            <span>256-bit encryption</span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
