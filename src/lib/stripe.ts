import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("STRIPE_SECRET_KEY is not set. Payment features will not work.");
}

console.log("Stripe key prefix:", process.env.STRIPE_SECRET_KEY?.substring(0, 15));

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
  typescript: true,
});

export const CURRENCY = "usd";

export function formatAmountForStripe(amount: number, currency: string): number {
  const zeroDecimalCurrencies = ["jpy", "krw", "vnd"];
  if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
    return Math.round(amount);
  }
  return Math.round(amount * 100);
}

export function formatAmountFromStripe(amount: number, currency: string): number {
  const zeroDecimalCurrencies = ["jpy", "krw", "vnd"];
  if (zeroDecimalCurrencies.includes(currency.toLowerCase())) {
    return amount;
  }
  return amount / 100;
}
