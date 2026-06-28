import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CreditCard,
  Lock,
  Shield,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: CreditCard,
    title: "Stripe Checkout",
    description:
      "Hosted, PCI-compliant payment flow powered by Stripe's sandbox environment.",
  },
  {
    icon: Shield,
    title: "Secure by design",
    description:
      "JWT sessions, bcrypt password hashing, webhook signature verification.",
  },
  {
    icon: BarChart3,
    title: "Live dashboard",
    description:
      "Track payment status, revenue, and transaction history in real time.",
  },
  {
    icon: Zap,
    title: "Production-ready stack",
    description:
      "Next.js 15, TypeScript, Prisma, PostgreSQL — deployable to Vercel + Neon.",
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50/80 via-white to-slate-50" />
        <div className="absolute -top-24 right-0 -z-10 h-96 w-96 rounded-full bg-brand-200/30 blur-3xl" />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700">
              <Lock className="h-3.5 w-3.5" />
              Portfolio payment gateway demo
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Accept payments with{" "}
              <span className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
                confidence
              </span>
            </h1>
            <p className="mt-6 text-lg text-slate-600 sm:text-xl">
              PayFlow is a full-stack payment gateway web app integrating Stripe
              sandbox, user authentication, and a merchant dashboard — built to
              showcase modern fintech engineering.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg">
                  Start free demo
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">
                  Sign in
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="transition-shadow hover:shadow-md">
              <CardContent className="pt-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">Try a test payment</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Use Stripe test card <code className="rounded bg-slate-100 px-2 py-1 text-sm">4242 4242 4242 4242</code> with any future expiry and CVC.
          </p>
          <Link href="/checkout" className="mt-8 inline-block">
            <Button size="lg">Go to checkout</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
