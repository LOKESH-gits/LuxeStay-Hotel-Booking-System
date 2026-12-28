// Demo accounts shown on the Login page. These only exist in the browser-based
// demo database (see demoClient.js) — they are NOT real credentials anywhere.

export const DEMO_ACCOUNTS = [
  {
    key: 'admin',
    role: 'Admin',
    name: 'Lokesh B',
    tagline: 'Full control: dashboard, hotels, rooms, bookings, offers, reviews',
    email: 'lokesh.admin@luxestay.demo',
    password: 'Lokesh@Admin1',
    redirect: '/admin',
  },
  {
    key: 'guest',
    role: 'Guest',
    name: 'Lokesh B',
    tagline: 'Upcoming, completed and cancelled stays — can review & cancel',
    email: 'lokesh.user@luxestay.demo',
    password: 'Lokesh@User1',
    redirect: '/my-bookings',
  },
  {
    key: 'vip',
    role: 'VIP Traveller',
    name: 'Loki',
    tagline: 'Frequent traveller with bookings across several hotels',
    email: 'loki.vip@luxestay.demo',
    password: 'Loki@Vip1',
    redirect: '/my-bookings',
  },
  {
    key: 'new',
    role: 'New Guest',
    name: 'LB',
    tagline: 'Fresh account with no bookings — try a first booking end to end',
    email: 'lb.newbie@luxestay.demo',
    password: 'LB@Newbie1',
    redirect: '/search',
  },
]
