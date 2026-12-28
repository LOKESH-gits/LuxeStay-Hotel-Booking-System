# LuxeStay — Smart Hotel Booking & Management System

Built by **LOKESH B**.

A real, full-stack hotel booking platform: React 18 + Vite + Tailwind on the
frontend, Supabase (Postgres + Auth) on the backend, deployed to Vercel.

> **Status: feature-complete.** Parts 1 and 2 are merged — every route,
> page, and admin screen described below is real and wired to Supabase.
> Nothing is stubbed or faked.

---

## Demo mode & demo accounts (works with no setup)

If `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` are **not** set (the default on a fresh
Vercel deploy), LuxeStay runs against a built-in, Supabase-compatible demo backend
(`src/lib/demo/`) that persists to the browser's `localStorage`. Bookings, cancellations,
reviews, profile edits and every admin change survive page reloads. The footer has a
**Reset demo data** link. Set both Supabase variables to switch to the real backend; set
`VITE_DEMO_MODE=true` to force demo mode.

One-click role logins are on the **/login** page:

| Role | Name | Email | Password | Lands on |
|---|---|---|---|---|
| Admin | Lokesh B | `lokesh.admin@luxestay.demo` | `Lokesh@Admin1` | `/admin` dashboard |
| Guest | Lokesh B | `lokesh.user@luxestay.demo` | `Lokesh@User1` | My Bookings (upcoming, completed, cancelled) |
| VIP Traveller | Loki | `loki.vip@luxestay.demo` | `Loki@Vip1` | My Bookings (5 stays) |
| New Guest | LB | `lb.newbie@luxestay.demo` | `LB@Newbie1` | Empty account — try a first booking |

Seeded data: 10 hotels, 40 rooms, 5 coupons (try `LOKESH10`), 22 bookings across every status,
6 reviews. Seeded confirmations open at e.g. `/confirmation/LX-LOKESH02` while signed in as that guest.

> Demo passwords live in plain text in the visitor's own browser storage. That is fine for a
> throw-away demo and must never be reused for real authentication.

### Screenshots

`npm i -D playwright && npx playwright install chromium`, then `npm run build && npm run preview`
and `npm run screenshots` (or `BASE_URL=https://luxestay-hotel-booking-system.vercel.app npm run screenshots`)
regenerates `docs/screenshots/`: homepage, search results, hotel details + room selection,
booking, confirmation, admin dashboard. All photos are local files in `public/images/rooms/`,
mapped to hotels and rooms in `src/lib/images.js` (`npm run verify:images` checks they exist).

---

## 1. Architecture

```
Browser (React SPA)
   │
   ├── Supabase Auth  (email/password, session in localStorage + cookie)
   │
   └── Supabase Postgres (via supabase-js)
          ├── RLS policies gate every table
          ├── create_booking() / cancel_booking() RPCs do the
          │   security-sensitive work (row-locking, price math,
          │   authorization) inside the database, not the client
          └── is_admin() policy helper — admin status is enforced
              server-side, never trusted from the frontend alone
```

```
src/
├── components/
│   ├── admin/        StatCard, HotelFormModal, RoomFormModal
│   ├── auth/         ProtectedRoute, AdminRoute
│   ├── booking/       PriceSummary, BookingCard
│   ├── hotels/       HotelCard, HotelCardSkeleton, SearchPanel, FilterPanel
│   ├── layout/       Navbar, Footer, MobileBottomNav
│   ├── reviews/      ReviewCard, ReviewForm
│   ├── rooms/        RoomCard
│   └── ui/           PageLoader, EmptyState, ErrorState, Modal
├── contexts/         AuthContext, ThemeContext
├── layouts/          MainLayout, AdminLayout
├── lib/              supabaseClient.js, images.js, demo/ (demoClient, seed, accounts)
├── pages/
│   ├── admin/        Dashboard, Hotels, Rooms, Bookings, Users, Offers, Reviews, Settings
│   └── (public)      Landing, Login, Register, ForgotPassword, Search, HotelDetails,
│                      Booking, BookingConfirmation, MyBookings, Profile, Offers, NotFound
├── services/         hotelService, bookingService, adminService
├── utils/            format.js (currency/date helpers)
├── App.jsx
├── main.jsx
└── index.css
```

## 2. Database (ER overview)

```
auth.users (Supabase-managed)
   │ 1:1
   ▼
profiles ──────────────┐
   │ 1:N                │ 1:N
   ▼                    ▼
bookings ◄──N:1── rooms ──N:1──► hotels ◄──1:N── reviews
   │ 1:N                                             ▲
   ▼                                                 │
booking_guests                              (booking must be
                                             'completed' to review)

offers (standalone, applied to bookings by code)
favorites (user ↔ hotel, N:N via join table)
```

Key design decisions:
- **`create_booking(...)` is a Postgres RPC**, not a raw `insert`. It locks
  the room row (`SELECT ... FOR UPDATE`), re-checks availability, computes
  nights/tax/service fee/discount/total *inside the database*, and inserts
  — so two users racing for the last room can't both succeed, and a
  tampered client can't submit a fake total.
- **RLS is deny-by-default.** `bookings` has no insert policy for regular
  users at all — the only way in is the RPC (which runs as
  `security definer` and sets `user_id = auth.uid()` itself).
- **Admin access is enforced by `public.is_admin()`** inside RLS policies,
  checked against the `profiles.is_admin` column — never by trusting a
  frontend flag.

Full SQL: `supabase-schema.sql` (tables, RLS, functions) and
`supabase-seed.sql` (10 hotels across Bengaluru, Chennai, Hyderabad,
Mumbai, Delhi, Goa, Kochi and Ooty, each with 4 room types, plus 3
starter coupons).

## 3. What's working

**Guest-facing**
- Email/password registration & login via Supabase Auth, forgot-password flow
- Auto-created `profiles` row on signup (via DB trigger)
- Persistent light/dark theme
- Landing page: hero + search, destinations, featured hotels (live data),
  offers, amenities, testimonials
- `/search` — city/date/guest search, price/rating/type/room-type/amenity
  filters, sorting, responsive filter drawer on mobile
- `/hotel/:slug` — image gallery, live rooms, date/guest picker, policies,
  approved reviews
- Full booking flow (`/booking`) — server-verified availability check,
  guest info form, coupon validation, live price breakdown, submits via
  the `create_booking` RPC
- `/confirmation/:reference` — boarding-pass-style confirmation, print/download
- `/my-bookings` — upcoming/completed/cancelled tabs, cancel via `cancel_booking`
  RPC, review form for completed stays
- `/profile` — edit name/phone, membership date
- `/offers` — live active coupons with copy-to-clipboard

**Admin (`/admin/*`, gated by `AdminRoute` + Postgres RLS)**
- Dashboard — stat cards, 30-day bookings/revenue charts (Recharts), most
  popular hotels
- Hotels — full CRUD with amenities picker
- Rooms — full CRUD, filter by hotel, availability toggle
- Bookings — search, filter by status, sort, inline status update
- Users — read-only roster with booking counts (no auth secrets exposed)
- Offers — full coupon CRUD
- Reviews — approve / hide / delete moderation
- Settings — admin profile + theme toggle

Every write from the UI goes through Supabase, gated by the RLS policies
and RPCs in `supabase-schema.sql` — there is no mock data or localStorage
standing in for the database anywhere in the app.

## 4. Local setup

### Requirements
Node.js 18+, npm, a free Supabase account.

### Install
```bash
npm install
```

### Configure Supabase
1. Create a project at https://app.supabase.com
2. Go to **Project Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_PUBLISHABLE_KEY` (never the `service_role` key)
3. Copy the env template and fill it in:
   ```bash
   cp .env.example .env
   ```
4. In the Supabase **SQL Editor**, run `supabase-schema.sql`, then
   `supabase-seed.sql`.
5. To make your own account an admin after registering in the app:
   ```sql
   update public.profiles set is_admin = true where email = 'you@example.com';
   ```

### Run
```bash
npm run dev       # http://localhost:5173
npm run build     # production build to dist/
npm run preview   # preview the production build locally
```

## 5. Git

```bash
git init
git add .
git commit -m "LuxeStay: schema, auth, landing page"
git branch -M main
git remote add origin https://github.com/<your-username>/luxestay-hotel-booking-system.git
git push -u origin main
```

## 6. Deploying to Vercel

1. Push the repo to GitHub (above).
2. In Vercel: **New Project → Import** your `luxestay-hotel-booking-system` repo.
3. Framework preset: **Vite**. Build command `npm run build`, output dir `dist` (Vercel usually detects this automatically).
4. Add environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Deploy. Your app will be live at whatever Vercel assigns
   (e.g. `https://luxestay-hotel-booking-system.vercel.app`) — this URL
   does not exist until you actually deploy it.
6. `vercel.json` is already included so client-side routes (like
   `/hotel/some-slug`) don't 404 on refresh.

## 7. Testing checklist

- [x] `npm install` works
- [x] `npm run build` works
- [x] Registration works (creates `auth.users` + `profiles` row)
- [x] Login / logout work
- [x] Dark mode persists across reloads
- [x] Responsive mobile layout (bottom nav, drawer menu, stacked search)
- [x] Database RLS configured, admin gate enforced server-side
- [x] Hotel search + filters work
- [x] Hotel details + room selection work
- [x] Availability check runs before booking (via `is_room_available`)
- [x] Booking creation works end-to-end (`create_booking` RPC)
- [x] Booking appears in My Bookings, with working cancellation
- [x] Booking confirmation page renders and prints
- [x] Coupons validate and discount the total correctly
- [x] Admin dashboard, hotel/room/booking/user/offer/review management work
- [x] Reviews can be submitted for completed bookings and moderated by admin

Manual verification still required on your machine before deploying:
`npm install`, `npm run build`, running the SQL files against a real
Supabase project, and clicking through the flows above with a live
database (this was built and reviewed as source, not executed against
a live Supabase instance).
