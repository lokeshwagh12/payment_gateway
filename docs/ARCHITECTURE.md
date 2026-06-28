# Architecture Overview

## System Design

PayFlow follows a **monolithic full-stack** pattern using Next.js App Router. The frontend and API share one codebase, simplifying deployment and type safety.

## Layers

### Presentation (`src/app`, `src/components`)
- Server Components for SEO pages (landing, checkout gate)
- Client Components for interactive forms (login, payment, dashboard)
- Tailwind CSS v4 for styling

### API (`src/app/api`)
- RESTful JSON endpoints
- Session-based auth via NextAuth
- Zod input validation
- Consistent error responses

### Domain (`src/lib`)
- `prisma.ts` — Database client singleton
- `stripe.ts` — Stripe SDK + amount helpers
- `auth.ts` — NextAuth configuration
- `validations.ts` — Shared Zod schemas

### Data (`prisma/schema.prisma`)
- `User` — Merchant accounts
- `Payment` — Transaction records with Stripe IDs and status enum

## Payment State Machine

```
PENDING → PROCESSING → SUCCEEDED
                    ↘ FAILED
                    ↘ CANCELLED
SUCCEEDED → REFUNDED (future)
```

## Security Model

| Concern | Implementation |
|---------|----------------|
| Authentication | NextAuth JWT + middleware route protection |
| Password storage | bcrypt (12 rounds) |
| Payment data | Never stored — Stripe Checkout handles cards |
| Webhooks | HMAC signature verification |
| Input validation | Zod on all POST bodies |

## Deployment Topology

```
Vercel (Next.js)  ←→  Neon (PostgreSQL)
       ↓
Stripe API + Webhooks
```

## Key Design Decisions

1. **Stripe Checkout over Payment Elements** — Faster to implement, PCI scope minimized
2. **PostgreSQL over SQLite** — Production-realistic, free tier via Neon
3. **Verify endpoint** — Fallback when webhooks unavailable in local dev
4. **Metadata on Checkout Session** — Links Stripe events back to internal `Payment.id`
