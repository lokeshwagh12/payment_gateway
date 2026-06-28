# PayFlow — Payment Gateway Web Application

A portfolio-grade, full-stack payment gateway demo built with **Next.js 15**, **TypeScript**, **Stripe Checkout**, **NextAuth**, **Prisma**, and **PostgreSQL**. Demonstrates secure payment workflows, merchant authentication, transaction tracking, and production deployment patterns.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Stripe](https://img.shields.io/badge/Stripe-Sandbox-635BFF)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-336791)

## Live Demo

> Deploy to Vercel + Neon and add your URL here.

## Features

- **Stripe Checkout** — Hosted, PCI-compliant payment flow (sandbox)
- **User authentication** — Register/login with bcrypt + JWT sessions (NextAuth)
- **Merchant dashboard** — Transaction history, status badges, revenue stats
- **Webhook handling** — `checkout.session.completed` with signature verification
- **Payment verification fallback** — Syncs status on redirect when webhooks aren't configured locally
- **Input validation** — Zod schemas on all API endpoints
- **Professional UI** — Tailwind CSS, responsive layout, accessible forms

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 App Router, React 19, Tailwind CSS v4 |
| Backend | Next.js API Routes, NextAuth v4 |
| Database | PostgreSQL + Prisma ORM |
| Payments | Stripe Checkout (test mode) |
| Auth | Credentials provider, bcrypt, JWT |
| Deployment | Vercel + Neon (free tier) |

## Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│   Browser   │────▶│  Next.js App     │────▶│  PostgreSQL │
│  (React UI) │     │  API Routes      │     │  (Neon)     │
└─────────────┘     └────────┬─────────┘     └─────────────┘
                             │
                    ┌────────▼─────────┐
                    │  Stripe Checkout │
                    │  + Webhooks      │
                    └──────────────────┘
```

### Payment Flow

1. Merchant logs in and opens **Checkout**
2. App creates a `Payment` record (status: `PENDING`) and Stripe Checkout Session
3. User completes payment on Stripe-hosted page
4. Stripe sends webhook → app updates status to `SUCCEEDED`
5. User redirected to dashboard; verify endpoint syncs status as fallback

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL (local Docker or [Neon](https://neon.tech) free tier)
- [Stripe](https://stripe.com) test account

### 1. Clone & install

```bash
git clone <your-repo-url>
cd Payment_gateway
npm install
```

### 2. Environment variables

```bash
cp .env.example .env
```

Fill in:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `STRIPE_SECRET_KEY` | Stripe test secret key |
| `STRIPE_WEBHOOK_SECRET` | From Stripe CLI or dashboard |

### 3. Database

**Option A — Docker:**

```bash
docker compose up -d
# DATABASE_URL="postgresql://payflow:payflow@localhost:5432/payflow?schema=public"
```

**Option B — Neon:** Create a project at [neon.tech](https://neon.tech) and paste the connection string.

```bash
npm run db:push
```

### 4. Stripe webhook (local)

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the `whsec_...` secret to `.env`.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Test card

| Field | Value |
|-------|-------|
| Number | `4242 4242 4242 4242` |
| Expiry | Any future date |
| CVC | Any 3 digits |

## API Reference

### `POST /api/auth/register`

Register a new merchant account.

```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "securepass" }
```

### `POST /api/payments/create-checkout`

Create a Stripe Checkout session (requires auth).

```json
{ "amount": 29.99, "description": "Premium plan" }
```

**Response:** `{ "url": "https://checkout.stripe.com/...", "paymentId": "..." }`

### `GET /api/payments`

List payments and stats for the authenticated user.

### `POST /api/payments/verify`

Verify payment status after Stripe redirect.

```json
{ "sessionId": "cs_test_..." }
```

### `POST /api/webhooks/stripe`

Stripe webhook endpoint (signature verified).

## Deployment

### Vercel + Neon (recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Create a Neon PostgreSQL database and add `DATABASE_URL`
4. Add all env vars from `.env.example`
5. Run `npx prisma db push` against production DB
6. In Stripe Dashboard → Webhooks → add endpoint:
   `https://your-app.vercel.app/api/webhooks/stripe`
   Events: `checkout.session.completed`, `checkout.session.expired`, `payment_intent.payment_failed`

## Project Structure

```
src/
├── app/
│   ├── api/           # REST API routes
│   ├── dashboard/     # Merchant dashboard
│   ├── checkout/      # Payment form
│   ├── login/         # Auth pages
│   └── register/
├── components/        # UI components
└── lib/               # Prisma, Stripe, auth, utils
prisma/
└── schema.prisma      # Database schema
```

## Security Notes

- Passwords hashed with bcrypt (cost factor 12)
- Stripe webhook signatures verified
- API routes protected with NextAuth session checks
- Zod validation on all user inputs
- No card data touches our servers (Stripe Checkout)

> This is a **demo application** integrating Stripe's sandbox — not an independent payment processor.

## Resume Bullet Points

- Built a full-stack payment gateway with Next.js, TypeScript, Stripe Checkout, and PostgreSQL, featuring JWT auth, webhook-driven status updates, and a merchant transaction dashboard
- Designed RESTful APIs with Zod validation, bcrypt password hashing, and Stripe webhook signature verification for secure payment processing
- Deployed to Vercel with Neon PostgreSQL, implementing CI-friendly Prisma migrations and environment-based configuration

## Interview Talking Points

1. **Why Stripe Checkout vs Elements?** Checkout is faster to ship, PCI scope is minimal, and it's ideal for portfolio demos.
2. **Webhook vs redirect verification** — Webhooks are the source of truth; redirect verification is a UX fallback for local dev.
3. **Idempotency** — Payment records are created before checkout; webhooks update by `paymentId` metadata.
4. **Auth choice** — NextAuth credentials provider keeps the demo self-contained without OAuth setup.

## License

MIT
