# موعدي — Mawidi

Arabic-first booking platform for clinics, salons, restaurants and service
businesses in Jordan. Customers discover a business, pick a service, a
specialist and a time slot, and book in seconds — no phone calls, no waiting.
Owners manage bookings, staff, services, hours and revenue from one dashboard.

Built by [Rayyan Aljamal](https://github.com/rayanhhhgfy-cyber) as a flagship
portfolio product. It works end to end: real slot computation, server-side
double-booking protection, auth with roles, owner/customer/admin dashboards,
reviews, in-app notifications and reminders, and payments-ready booking states.

## Demo accounts (one-click on the login page)

| Role | Email | Password |
|---|---|---|
| Customer | customer@mawidi.jo | customer123 |
| Business owner | owner@mawidi.jo | owner123 |
| Platform admin | admin@mawidi.jo | admin123 |

Seeded with 6 businesses (dental clinic, barbershop, beauty salon, restaurant,
physiotherapy, car detailing) in Irbid and Amman, with services, staff,
working hours, reviews and bookings across past and coming days.

## Run it

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev        # http://localhost:3000
npm test           # booking-engine unit tests
npm run build      # production build
```

## How it works

- **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Prisma + SQLite.
  Arabic RTL by default with an English toggle.
- **Booking engine** (`src/lib/slots.ts`): pure, unit-tested slot computation
  from working hours, service duration, staff schedules and existing bookings.
  "Any specialist" bookings resolve to a concrete free staff member. Creation
  re-validates inside a database transaction, so the same slot cannot be
  double-booked (verified: second attempt returns HTTP 409).
- **Auth:** scrypt-hashed passwords, HMAC-signed session cookie, roles
  `customer` / `owner` / `admin`. Guests can book with name + phone and
  track/cancel/reschedule via booking reference + phone.
- **Dashboards:** owners confirm/complete/no-show/cancel, see a week calendar,
  manage services/staff/hours and revenue (today/week/month); customers manage
  bookings and review completed visits; admins oversee everything and can
  deactivate businesses.
- **Notifications & reminders:** in-app notification center; reminder-due
  (today/tomorrow) is computed on read. To add SMS/WhatsApp/email, implement a
  provider behind the notification creation points in `src/app/api/bookings`
  and `src/app/api/notifications` — no keys are required for the demo.
- **Payments-ready:** each booking carries `paymentStatus`
  (`pay_at_venue` / `deposit_due` / `paid_online`), totals and an optional
  per-business deposit percentage. Plug a gateway (e.g. Stripe, CliQ, Zain
  Cash) into the booking confirmation step to collect deposits online.

## Going to production

- **Database:** change the Prisma datasource provider to `postgresql` and set
  `DATABASE_URL` to a Supabase/Neon connection string; run
  `npx prisma db push` (or migrations) and re-seed. No code changes needed.
- **Secrets:** set a strong `SESSION_SECRET`.
- **Deploy:** any Node host or Vercel (with Postgres above; SQLite file DB is
  for local/demo use).
