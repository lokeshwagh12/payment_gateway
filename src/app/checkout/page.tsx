import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PaymentForm } from "@/components/payment-form";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/checkout");

  const params = await searchParams;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {params.payment === "cancelled" && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Payment was cancelled. You can try again below.
        </div>
      )}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-2 text-slate-600">
          Secure payment processing via{" "}
          <Link href="https://stripe.com" className="text-brand-600 hover:underline" target="_blank">
            Stripe
          </Link>{" "}
          sandbox
        </p>
      </div>
      <PaymentForm />
    </div>
  );
}
