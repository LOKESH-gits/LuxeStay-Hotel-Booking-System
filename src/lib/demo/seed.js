import { hotelPhotos, roomPhoto } from '../images'
import { DEMO_ACCOUNTS } from './accounts'

// Bump to force every browser to rebuild its demo database from this seed.
export const SEED_VERSION = 4

const DAY = 86400000

function isoDate(offsetDays, base = new Date()) {
  const d = new Date(base)
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

function isoStamp(daysAgo, minuteOfDay, base = new Date()) {
  const d = new Date(base)
  d.setHours(0, 0, 0, 0)
  return new Date(d.getTime() - daysAgo * DAY + minuteOfDay * 60000).toISOString()
}

const HOTELS = [
  {
    name: 'The Alcove Residency', slug: 'the-alcove-residency', city: 'Bengaluru', location: 'Indiranagar, Bengaluru',
    address: '100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
    description: "A boutique residency tucked into Bengaluru's liveliest neighbourhood, blending mid-century interiors with a rooftop that looks out over the city's jacaranda-lined streets.",
    hotel_type: 'Hotel', rating: 4.5, review_count: 128,
    amenities: ['WiFi', 'Breakfast', 'Parking', 'Gym', 'AC', 'Restaurant', 'Room Service'],
    check_in_time: '13:00', check_out_time: '11:00', cancellation_policy: 'Free cancellation up to 48 hours before check-in.',
  },
  {
    name: 'Marina Bluewater Suites', slug: 'marina-bluewater-suites', city: 'Chennai', location: 'Besant Nagar, Chennai',
    address: "22 Elliot's Beach Road, Besant Nagar, Chennai, Tamil Nadu 600090",
    description: "Sea-facing suites a short walk from Elliot's Beach, designed around big windows, breezy verandahs and an all-day filter-coffee counter.",
    hotel_type: 'Hotel', rating: 4.3, review_count: 96,
    amenities: ['WiFi', 'Breakfast', 'Pool', 'AC', 'Restaurant', 'Parking'],
    check_in_time: '14:00', check_out_time: '11:00', cancellation_policy: 'Free cancellation up to 24 hours before check-in.',
  },
  {
    name: 'Golconda Grand', slug: 'golconda-grand', city: 'Hyderabad', location: 'Banjara Hills, Hyderabad',
    address: 'Road No. 12, Banjara Hills, Hyderabad, Telangana 500034',
    description: "A grand business hotel near Hyderabad's embassy district, with a domed lobby inspired by the city's Qutb Shahi arches and a rooftop biryani grill.",
    hotel_type: 'Business Hotel', rating: 4.6, review_count: 214,
    amenities: ['WiFi', 'Breakfast', 'Gym', 'Pool', 'AC', 'Restaurant', 'Parking', 'Room Service'],
    check_in_time: '13:00', check_out_time: '12:00', cancellation_policy: 'Free cancellation up to 72 hours before check-in.',
  },
  {
    name: 'Sea Link Grand Bandra', slug: 'sea-link-grand-bandra', city: 'Mumbai', location: 'Bandra West, Mumbai',
    address: 'Carter Road, Bandra West, Mumbai, Maharashtra 400050',
    description: 'A vertical hotel overlooking the Bandra-Worli Sea Link, favoured by touring musicians and film crews for its soundproofed rooms and 2 a.m. kitchen.',
    hotel_type: 'Hotel', rating: 4.4, review_count: 301,
    amenities: ['WiFi', 'Breakfast', 'Gym', 'AC', 'Restaurant', 'Room Service'],
    check_in_time: '14:00', check_out_time: '11:00', cancellation_policy: 'Free cancellation up to 24 hours before check-in.',
  },
  {
    name: 'Lodhi Court Residency', slug: 'lodhi-court-residency', city: 'Delhi', location: 'Lodhi Road, New Delhi',
    address: 'Lodhi Road, near Safdarjung Enclave, New Delhi 110003',
    description: 'A colonial-era bungalow converted into a quiet residency, wrapped around a courtyard of neem trees, minutes from the Lodhi Gardens.',
    hotel_type: 'Hotel', rating: 4.2, review_count: 87,
    amenities: ['WiFi', 'Breakfast', 'Parking', 'AC', 'Restaurant'],
    check_in_time: '12:00', check_out_time: '10:00', cancellation_policy: 'Free cancellation up to 48 hours before check-in.',
  },
  {
    name: 'Palm Cove Resort', slug: 'palm-cove-resort', city: 'Goa', location: 'Candolim, North Goa',
    address: 'Fort Aguada Road, Candolim, North Goa, Goa 403515',
    description: "A palm-shaded beach resort five minutes from Candolim's shoreline, built around a free-form pool and an open-air seafood shack.",
    hotel_type: 'Resort', rating: 4.7, review_count: 412,
    amenities: ['WiFi', 'Pool', 'Breakfast', 'Parking', 'Restaurant', 'Room Service', 'AC'],
    check_in_time: '14:00', check_out_time: '11:00', cancellation_policy: 'Free cancellation up to 7 days before check-in.',
  },
  {
    name: 'Backwater Palm Villa', slug: 'backwater-palm-villa', city: 'Kochi', location: 'Kumarakom, Kochi',
    address: 'Kumarakom Lake Road, Kochi, Kerala 686563',
    description: "Private villas on stilts over Kerala's backwaters, each with its own jetty, reachable only by a short canoe ride from the mainland dock.",
    hotel_type: 'Villa', rating: 4.8, review_count: 156,
    amenities: ['WiFi', 'Breakfast', 'Restaurant', 'Room Service', 'AC'],
    check_in_time: '15:00', check_out_time: '11:00', cancellation_policy: 'Free cancellation up to 5 days before check-in.',
  },
  {
    name: 'Nilgiri Mist Cottages', slug: 'nilgiri-mist-cottages', city: 'Ooty', location: 'Fernhill, Ooty',
    address: 'Fernhill Post, Ooty, Tamil Nadu 643004',
    description: 'Stone cottages set among tea gardens on the slopes above Ooty, each with a working fireplace and a private deck that disappears into the morning mist.',
    hotel_type: 'Homestay', rating: 4.6, review_count: 73,
    amenities: ['WiFi', 'Breakfast', 'Parking', 'Restaurant'],
    check_in_time: '12:00', check_out_time: '10:00', cancellation_policy: 'Free cancellation up to 48 hours before check-in.',
  },
  {
    name: 'Cubbon Edge Business Hotel', slug: 'cubbon-edge-business-hotel', city: 'Bengaluru', location: 'MG Road, Bengaluru',
    address: 'Kasturba Road, opposite Cubbon Park, Bengaluru, Karnataka 560001',
    description: 'A no-fuss business hotel across from Cubbon Park, with a co-working lounge, express laundry and a breakfast buffet that starts at 5 a.m. for early flights.',
    hotel_type: 'Business Hotel', rating: 4.1, review_count: 189,
    amenities: ['WiFi', 'Breakfast', 'Gym', 'AC', 'Room Service', 'Parking'],
    check_in_time: '12:00', check_out_time: '12:00', cancellation_policy: 'Free cancellation up to 24 hours before check-in.',
  },
  {
    name: 'Charminar Heritage Inn', slug: 'charminar-heritage-inn', city: 'Hyderabad', location: 'Old City, Hyderabad',
    address: 'Pathergatti Road, near Charminar, Hyderabad, Telangana 500002',
    description: 'A restored haveli two lanes from the Charminar, with jaali-screened windows, a courtyard fountain and a terrace view of the old city skyline.',
    hotel_type: 'Hotel', rating: 4.4, review_count: 142,
    amenities: ['WiFi', 'Breakfast', 'Restaurant', 'AC'],
    check_in_time: '13:00', check_out_time: '11:00', cancellation_policy: 'Free cancellation up to 48 hours before check-in.',
  },
]

const ROOM_PRICES = {
  'palm-cove-resort': { Standard: 4200, Deluxe: 6200, Suite: 11000, Family: 9000 },
  'backwater-palm-villa': { Standard: 6500, Deluxe: 9500, Suite: 16000, Family: 14000 },
  default: { Standard: 2400, Deluxe: 3600, Suite: 6200, Family: 5200 },
}

const ROOM_SPECS = [
  { type: 'Standard', number: '101', capacity: 2, bed: 'Queen Bed', units: 6, amenities: ['WiFi', 'AC', 'TV'] },
  { type: 'Deluxe', number: '201', capacity: 2, bed: 'King Bed', units: 5, amenities: ['WiFi', 'AC', 'TV', 'Mini Fridge', 'Balcony'] },
  { type: 'Suite', number: '301', capacity: 3, bed: 'King Bed', units: 3, amenities: ['WiFi', 'AC', 'TV', 'Mini Fridge', 'Balcony', 'Bathtub', 'Living Area'] },
  { type: 'Family', number: '401', capacity: 4, bed: 'Two Queen Beds', units: 4, amenities: ['WiFi', 'AC', 'TV', 'Mini Fridge', 'Sofa Bed'] },
]

const OFFERS = [
  { code: 'SUMMER20', description: 'Flat 20% off on stays booked this summer.', discount_percent: 20, min_amount: 3000, days: 90, is_active: true },
  { code: 'FIRSTBOOKING', description: '15% off for your very first LuxeStay booking.', discount_percent: 15, min_amount: 0, days: 180, is_active: true },
  { code: 'WEEKEND15', description: '15% off weekend getaways, minimum 2 nights.', discount_percent: 15, min_amount: 4000, days: 60, is_active: true },
  { code: 'LOKESH10', description: "Developer's pick — 10% off any stay, no minimum.", discount_percent: 10, min_amount: 0, days: 365, is_active: true },
  { code: 'MONSOON25', description: 'Monsoon special (paused).', discount_percent: 25, min_amount: 5000, days: 30, is_active: false },
]

const EXTRA_GUESTS = [
  { key: 'ananya', name: 'Ananya R.', email: 'ananya.r@luxestay.demo', joinedAgo: 120 },
  { key: 'vikram', name: 'Vikram S.', email: 'vikram.s@luxestay.demo', joinedAgo: 95 },
  { key: 'meera', name: 'Meera P.', email: 'meera.p@luxestay.demo', joinedAgo: 70 },
]

// [ref, user, hotelSlug, roomType, checkInOffsetDays, nights, guests, status, createdDaysAgo, coupon, review]
const BOOKINGS = [
  ['LX-LOKESH01', 'guest', 'palm-cove-resort', 'Deluxe', -40, 3, 2, 'completed', 52, null, { rating: 5, title: 'The best beach stay we have had', comment: 'Room matched the photos exactly, the pool was spotless and the seafood shack at night was unreal. Staff remembered our names by day two.' }],
  ['LX-LOKESH02', 'guest', 'marina-bluewater-suites', 'Suite', 12, 2, 2, 'confirmed', 3, 'SUMMER20', null],
  ['LX-LOKESH03', 'guest', 'charminar-heritage-inn', 'Standard', 30, 2, 2, 'confirmed', 1, null, null],
  ['LX-LOKESH04', 'guest', 'lodhi-court-residency', 'Deluxe', 8, 2, 2, 'cancelled', 20, null, null],
  ['LX-LOKESH05', 'guest', 'nilgiri-mist-cottages', 'Family', -75, 4, 4, 'completed', 90, null, null],
  ['LX-LOKI0001', 'vip', 'golconda-grand', 'Suite', -20, 2, 2, 'completed', 28, 'LOKESH10', { rating: 5, title: 'Business trip, upgraded by the view', comment: 'Domed lobby, quiet suite and a rooftop biryani grill that justified the whole trip. Check-in took under two minutes.' }],
  ['LX-LOKI0002', 'vip', 'backwater-palm-villa', 'Deluxe', 20, 3, 2, 'confirmed', 2, null, null],
  ['LX-LOKI0003', 'vip', 'sea-link-grand-bandra', 'Standard', 6, 1, 2, 'confirmed', 0, null, null],
  ['LX-LOKI0004', 'vip', 'palm-cove-resort', 'Suite', -55, 5, 3, 'completed', 70, null, { rating: 5, title: 'Five nights that felt like a week off', comment: 'Suite with a bathtub and a balcony facing the palms. Breakfast was generous and the cancellation policy was clear upfront.' }],
  ['LX-LOKI0005', 'vip', 'marina-bluewater-suites', 'Deluxe', -18, 2, 2, 'completed', 26, null, null],
  ['LX-ANANYA01', 'ananya', 'palm-cove-resort', 'Standard', -14, 3, 2, 'completed', 24, null, { rating: 5, title: 'Booked in two minutes, zero surprises', comment: 'Booking took two minutes and the room matched the photos exactly. No surprises at check-in.' }],
  ['LX-ANANYA02', 'ananya', 'lodhi-court-residency', 'Standard', 25, 2, 2, 'confirmed', 7, null, null],
  ['LX-ANANYA03', 'ananya', 'sea-link-grand-bandra', 'Deluxe', 40, 2, 2, 'confirmed', 12, 'WEEKEND15', null],
  ['LX-ANANYA04', 'ananya', 'nilgiri-mist-cottages', 'Suite', 60, 2, 2, 'confirmed', 4, null, null],
  ['LX-VIKRAM01', 'vikram', 'golconda-grand', 'Deluxe', -30, 2, 1, 'completed', 38, null, { rating: 4, title: 'Clear policies, solid work-trip hotel', comment: 'Used it for a work trip — the cancellation policy was clear upfront, which is rare. Wi-Fi was fast enough for video calls.' }],
  ['LX-VIKRAM02', 'vikram', 'cubbon-edge-business-hotel', 'Standard', 4, 2, 1, 'confirmed', 5, null, null],
  ['LX-VIKRAM03', 'vikram', 'charminar-heritage-inn', 'Deluxe', -3, 1, 2, 'cancelled', 10, null, null],
  ['LX-VIKRAM04', 'vikram', 'palm-cove-resort', 'Family', 50, 3, 4, 'confirmed', 9, null, null],
  ['LX-MEERA001', 'meera', 'backwater-palm-villa', 'Suite', -8, 2, 2, 'completed', 15, null, { rating: 5, title: 'A villa that disappears into the water', comment: 'The villa was exactly as described. Loved that I could see real availability before paying anything.' }],
  ['LX-MEERA002', 'meera', 'the-alcove-residency', 'Deluxe', 15, 2, 2, 'pending', 0, null, null],
  ['LX-MEERA003', 'meera', 'golconda-grand', 'Standard', -5, 2, 2, 'completed', 18, null, { rating: 3, title: 'Good stay, slow lift', comment: 'Room was comfortable but the lifts were slow at peak hours.', approved: false }],
  ['LX-MEERA004', 'meera', 'cubbon-edge-business-hotel', 'Deluxe', -12, 1, 2, 'completed', 21, null, null],
]

const round2 = (n) => Math.round(n * 100) / 100

export function buildSeed(now = new Date()) {
  const profiles = []
  const users = []

  DEMO_ACCOUNTS.forEach((acct, i) => {
    const id = `u-${acct.key}`
    profiles.push({
      id,
      full_name: acct.name,
      email: acct.email,
      phone: acct.key === 'new' ? null : `+91 98765 4${String(3210 + i).padStart(4, '0')}`,
      is_admin: acct.key === 'admin',
      demo_role: acct.role,
      created_at: isoStamp(130 - i * 5, 600, now),
      updated_at: isoStamp(130 - i * 5, 600, now),
    })
    users.push({ id, email: acct.email, password: acct.password })
  })

  EXTRA_GUESTS.forEach((g, i) => {
    const id = `u-${g.key}`
    profiles.push({
      id, full_name: g.name, email: g.email, phone: `+91 91234 5${String(6780 + i).padStart(4, '0')}`,
      is_admin: false, demo_role: 'Guest', created_at: isoStamp(g.joinedAgo, 540, now), updated_at: isoStamp(g.joinedAgo, 540, now),
    })
    users.push({ id, email: g.email, password: 'Demo@1234' })
  })

  const hotels = []
  const rooms = []
  HOTELS.forEach((h, hi) => {
    const photos = hotelPhotos(h.slug)
    const id = `h-${h.slug}`
    hotels.push({
      id, ...h,
      base_rating: h.rating, base_review_count: h.review_count,
      image_url: photos.cover, images: photos.gallery,
      is_active: true,
      created_at: isoStamp(200 - hi, 480, now), updated_at: isoStamp(200 - hi, 480, now),
    })
    const prices = ROOM_PRICES[h.slug] || ROOM_PRICES.default
    ROOM_SPECS.forEach((spec) => {
      rooms.push({
        id: `r-${h.slug}-${spec.type.toLowerCase()}`,
        hotel_id: id,
        room_number: spec.number,
        room_type: spec.type,
        price_per_night: prices[spec.type],
        capacity: spec.capacity,
        bed_type: spec.bed,
        amenities: spec.amenities,
        image_url: roomPhoto(h.slug, spec.type),
        total_units: spec.units,
        is_available: true,
        created_at: isoStamp(199 - hi, 500, now), updated_at: isoStamp(199 - hi, 500, now),
      })
    })
  })

  const offers = OFFERS.map((o, i) => ({
    id: `o-${o.code.toLowerCase()}`,
    code: o.code,
    description: o.description,
    discount_percent: o.discount_percent,
    min_amount: o.min_amount,
    expiry_date: isoDate(o.days, now),
    is_active: o.is_active,
    created_at: isoStamp(60 - i, 500, now),
  }))

  const bookings = []
  const reviews = []
  BOOKINGS.forEach(([ref, userKey, slug, roomType, inOffset, nights, guests, status, createdAgo, coupon, review], i) => {
    const hotel = hotels.find((h) => h.slug === slug)
    const room = rooms.find((r) => r.hotel_id === hotel.id && r.room_type === roomType)
    const profile = profiles.find((p) => p.id === `u-${userKey}`)
    const roomPrice = round2(room.price_per_night * nights)
    const tax = round2(roomPrice * 0.12)
    const serviceFee = round2(roomPrice * 0.03)
    const offer = coupon ? offers.find((o) => o.code === coupon) : null
    const discount = offer && roomPrice >= offer.min_amount ? round2(roomPrice * (offer.discount_percent / 100)) : 0
    const created = isoStamp(createdAgo, 420 + ((i * 97) % 600), now)
    const id = `b-${ref.toLowerCase()}`
    bookings.push({
      id,
      booking_reference: ref,
      user_id: profile.id,
      hotel_id: hotel.id,
      room_id: room.id,
      check_in: isoDate(inOffset, now),
      check_out: isoDate(inOffset + nights, now),
      guests,
      nights,
      room_price: roomPrice,
      tax,
      service_fee: serviceFee,
      discount,
      total_price: round2(roomPrice + tax + serviceFee - discount),
      coupon_code: discount > 0 ? coupon : null,
      guest_name: profile.full_name,
      guest_email: profile.email,
      guest_phone: profile.phone || '+91 90000 00000',
      status,
      payment_status: 'pay_at_hotel',
      created_at: created,
      updated_at: created,
    })
    if (review) {
      reviews.push({
        id: `rv-${ref.toLowerCase()}`,
        hotel_id: hotel.id,
        user_id: profile.id,
        booking_id: id,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        is_approved: review.approved !== false,
        is_seed: true,
        created_at: isoStamp(Math.max(createdAgo - 6, 0), 900, now),
      })
    }
  })

  return {
    version: SEED_VERSION,
    seededOn: isoDate(0, now),
    users,
    tables: { profiles, hotels, rooms, offers, bookings, booking_guests: [], reviews, favorites: [] },
  }
}
