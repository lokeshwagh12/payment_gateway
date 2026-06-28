import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe, formatAmountForStripe, CURRENCY } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { amount, description } = parsed.data;
    const amountInCents = formatAmountForStripe(amount, CURRENCY);

    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        amount: amountInCents,
        currency: CURRENCY,
        description: description || "Payment via PayFlow Gateway",
        customerEmail: session.user.email ?? undefined,
        status: "PENDING",
      },
    });

    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: CURRENCY,
            product_data: {
              name: description || "PayFlow Payment",
              description: "Secure payment processed via Stripe sandbox",
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],
      customer_email: session.user.email ?? undefined,
      metadata: {
        paymentId: payment.id,
        userId: session.user.id,
      },
      success_url: `${baseUrl}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout?payment=cancelled`,
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        stripeSessionId: checkoutSession.id,
        status: "PROCESSING",
      },
    });

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
      paymentId: payment.id,
    });
  } catch (error) {
    console.error("Checkout creation error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
