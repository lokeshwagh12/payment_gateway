# Deployment Guide

## Vercel + Neon (Free Tier)

### Step 1: Database (Neon)

1. Sign up at [neon.tech](https://neon.tech)
2. Create a project named `payflow`
3. Copy the connection string (pooled recommended for serverless)
4. Save as `DATABASE_URL`

### Step 2: Push schema

```bash
DATABASE_URL="your-neon-url" npx prisma db push
```

### Step 3: Stripe

1. Get test keys from [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
2. Add webhook endpoint after deploy:
   - URL: `https://YOUR_APP.vercel.app/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `checkout.session.expired`, `payment_intent.payment_failed`
3. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

### Step 4: Vercel

1. Push repo to GitHub
2. Import in [vercel.com/new](https://vercel.com/new)
3. Add environment variables:

```
DATABASE_URL=
NEXTAUTH_URL=https://YOUR_APP.vercel.app
NEXTAUTH_SECRET=<openssl rand -base64 32>
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

4. Deploy

### Step 5: Verify

1. Register an account on live URL
2. Create a test payment with card `4242 4242 4242 4242`
3. Confirm transaction appears in dashboard

## Local Development with Docker

```bash
docker compose up -d
cp .env.example .env
# Set DATABASE_URL=postgresql://payflow:payflow@localhost:5432/payflow?schema=public
npm run db:push
stripe listen --forward-to localhost:3000/api/webhooks/stripe
npm run dev
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Payments stuck in PROCESSING | Configure webhook or rely on verify endpoint on redirect |
| `Invalid signature` on webhook | Ensure `STRIPE_WEBHOOK_SECRET` matches endpoint |
| Database connection errors | Use Neon pooled connection string for Vercel |
| NextAuth session issues | `NEXTAUTH_URL` must match deployed domain exactly |
