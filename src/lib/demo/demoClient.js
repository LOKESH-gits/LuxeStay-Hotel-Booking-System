/**
 * LuxeStay demo backend — a small, Supabase-compatible client that keeps all
 * data in the browser (localStorage). It implements exactly the query-builder,
 * RPC and auth surface this app uses, and mirrors the rules in
 * supabase-schema.sql (RLS policies, create_booking / cancel_booking /
 * is_room_available, rating refresh trigger), so every page runs unchanged
 * against either backend.
 *
 * Demo mode is automatic when VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY
 * are not set, or when VITE_DEMO_MODE=true.
 *
 * NOTE: passwords here are plain text inside the visitor's own browser storage.
 * That is acceptable for a throw-away demo and must never be reused for real auth.
 */
import { buildSeed, SEED_VERSION } from './seed'

const DB_KEY = 'luxestay-demo-db'
const SESSION_KEY = 'luxestay-demo-session'
const LATENCY_MS = 70

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)))
const nowISO = () => new Date().toISOString()
const todayStr = () => new Date().toISOString().slice(0, 10)

function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'id-' + Math.random().toString(16).slice(2) + Date.now().toString(16)
}

// ---------------------------------------------------------------- storage
const memoryStore = {}
const storage = {
  get(key) {
    try {
      const v = window.localStorage.getItem(key)
      return v === null ? memoryStore[key] ?? null : v
    } catch {
      return memoryStore[key] ?? null
    }
  },
  set(key, value) {
    memoryStore[key] = value
    try {
      window.localStorage.setItem(key, value)
    } catch {
      /* private mode / quota — memory copy still works for this tab */
    }
  },
  remove(key) {
    delete memoryStore[key]
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
  },
}

let db = null

function loadDb() {
  if (db) return db
  try {
    const raw = storage.get(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.version === SEED_VERSION && parsed.tables) {
        db = parsed
        return db
      }
    }
  } catch {
    /* corrupted — reseed below */
  }
  db = buildSeed()
  persist()
  return db
}

function persist() {
  storage.set(DB_KEY, JSON.stringify(db))
}

export function resetDemoData() {
  db = buildSeed()
  persist()
  storage.remove(SESSION_KEY)
  emitAuth('SIGNED_OUT', null)
}

// ---------------------------------------------------------------- auth state
const authListeners = new Set()

function getSessionUserId() {
  return storage.get(SESSION_KEY)
}

function sessionObject() {
  const id = getSessionUserId()
  if (!id) return null
  const u = loadDb().users.find((x) => x.id === id)
  if (!u) return null
  const p = loadDb().tables.profiles.find((x) => x.id === id)
  return {
    access_token: 'demo-token',
    user: { id: u.id, email: u.email, user_metadata: { full_name: p?.full_name } },
  }
}

function emitAuth(event, session) {
  authListeners.forEach((cb) => {
    try {
      cb(event, session)
    } catch {
      /* listener errors must not break others */
    }
  })
}

function currentCtx() {
  const uid = getSessionUserId()
  const profile = uid ? loadDb().tables.profiles.find((p) => p.id === uid) : null
  return { uid, isAdmin: !!profile?.is_admin }
}

// ---------------------------------------------------------------- table rules
const RELATION_FK = { hotels: 'hotel_id', rooms: 'room_id', profiles: 'user_id' }

// Row Level Security equivalents of supabase-schema.sql
const POLICIES = {
  profiles: {
    select: (row, c) => c.isAdmin || row.id === c.uid,
    update: (row, c) => row.id === c.uid,
    insert: () => false,
    delete: () => false,
  },
  hotels: { select: () => true, update: (_r, c) => c.isAdmin, insert: (_r, c) => c.isAdmin, delete: (_r, c) => c.isAdmin },
  rooms: { select: () => true, update: (_r, c) => c.isAdmin, insert: (_r, c) => c.isAdmin, delete: (_r, c) => c.isAdmin },
  offers: { select: () => true, update: (_r, c) => c.isAdmin, insert: (_r, c) => c.isAdmin, delete: (_r, c) => c.isAdmin },
  bookings: {
    select: (row, c) => c.isAdmin || row.user_id === c.uid,
    update: (_r, c) => c.isAdmin,
    insert: () => false, // only through create_booking()
    delete: (_r, c) => c.isAdmin,
  },
  booking_guests: {
    select: (_r, c) => c.isAdmin,
    update: () => false,
    insert: () => true,
    delete: (_r, c) => c.isAdmin,
  },
  reviews: {
    select: (row, c) => row.is_approved || c.isAdmin || row.user_id === c.uid,
    update: (_r, c) => c.isAdmin,
    insert: (row, c) => {
      if (!c.uid || row.user_id !== c.uid) return false
      const b = loadDb().tables.bookings.find((x) => x.id === row.booking_id)
      return !!b && b.user_id === c.uid && b.status === 'completed'
    },
    delete: (row, c) => c.isAdmin || row.user_id === c.uid,
  },
  favorites: {
    select: (row, c) => row.user_id === c.uid,
    update: (row, c) => row.user_id === c.uid,
    insert: (row, c) => row.user_id === c.uid,
    delete: (row, c) => row.user_id === c.uid,
  },
}

const DEFAULTS = {
  hotels: () => ({ is_active: true, rating: 4.0, review_count: 0, amenities: [], images: [], description: '', hotel_type: 'Hotel' }),
  rooms: () => ({ is_available: true, total_units: 1, amenities: [], bed_type: 'Queen Bed' }),
  offers: () => ({ is_active: true, min_amount: 0, description: '' }),
  reviews: () => ({ is_approved: true }),
}

const UNIQUE = {
  hotels: ['slug'],
  offers: ['code'],
  reviews: ['booking_id'],
  favorites: [['user_id', 'hotel_id']],
}

function validateRow(table, row) {
  if (table === 'rooms') {
    if (!(Number(row.price_per_night) > 0)) return 'Price per night must be greater than 0.'
    if (!(Number(row.capacity) > 0)) return 'Capacity must be greater than 0.'
    const dup = loadDb().tables.rooms.find((r) => r.hotel_id === row.hotel_id && r.room_number === row.room_number && r.id !== row.id)
    if (dup) return `Room number ${row.room_number} already exists for this hotel.`
  }
  if (table === 'offers') {
    const d = Number(row.discount_percent)
    if (!(d > 0 && d <= 100)) return 'Discount must be between 0 and 100.'
  }
  if (table === 'reviews' && !(row.rating >= 1 && row.rating <= 5)) return 'Rating must be between 1 and 5.'
  if (table === 'hotels' && row.name !== undefined && !String(row.name).trim()) return 'Hotel name is required.'
  return null
}

function uniqueViolation(table, row) {
  for (const spec of UNIQUE[table] || []) {
    const cols = Array.isArray(spec) ? spec : [spec]
    const clash = loadDb().tables[table].find(
      (r) => r.id !== row.id && cols.every((c) => r[c] !== undefined && r[c] === row[c])
    )
    if (clash) return `duplicate key value violates unique constraint (${cols.join(', ')})`
  }
  return null
}

// ------------------------------------------------------------ triggers / fn
function refreshHotelRating(hotelId) {
  const t = loadDb().tables
  const hotel = t.hotels.find((h) => h.id === hotelId)
  if (!hotel) return
  const live = t.reviews.filter((r) => r.hotel_id === hotelId && r.is_approved && !r.is_seed)
  const baseCount = hotel.base_review_count ?? 0
  const baseRating = hotel.base_rating ?? 4
  const count = baseCount + live.length
  const sum = baseRating * baseCount + live.reduce((s, r) => s + r.rating, 0)
  hotel.review_count = count
  hotel.rating = count ? Math.round((sum / count) * 10) / 10 : 0
}

function unitsBooked(roomId, checkIn, checkOut, excludeId = null) {
  return loadDb().tables.bookings.filter(
    (b) =>
      b.room_id === roomId &&
      (b.status === 'pending' || b.status === 'confirmed') &&
      b.id !== excludeId &&
      b.check_in < checkOut &&
      b.check_out > checkIn
  ).length
}

function nightsBetween(a, b) {
  return Math.round((new Date(b) - new Date(a)) / 86400000)
}

const round2 = (n) => Math.round(n * 100) / 100

const RPC = {
  is_room_available({ p_room_id, p_check_in, p_check_out }) {
    const room = loadDb().tables.rooms.find((r) => r.id === p_room_id && r.is_available)
    if (!room) return false
    return unitsBooked(p_room_id, p_check_in, p_check_out) < room.total_units
  },

  create_booking(args, ctx) {
    const { p_room_id, p_check_in, p_check_out, p_guests, p_guest_name, p_guest_email, p_guest_phone, p_coupon_code } = args
    if (!ctx.uid) throw new Error('You must be logged in to book a room')
    if (!p_check_in || !p_check_out) throw new Error('Check-in and check-out dates are required')
    if (p_check_in < todayStr()) throw new Error('Check-in date cannot be in the past')
    if (p_check_out <= p_check_in) throw new Error('Check-out date must be after check-in date')

    const t = loadDb().tables
    const room = t.rooms.find((r) => r.id === p_room_id)
    if (!room) throw new Error('Room not found')
    if (!room.is_available) throw new Error('Room is not currently available for booking')
    if (p_guests > room.capacity) throw new Error(`Room capacity is ${room.capacity} guests, but ${p_guests} were requested`)
    if (unitsBooked(p_room_id, p_check_in, p_check_out) >= room.total_units) {
      throw new Error('Room is fully booked for the selected dates')
    }

    const nights = nightsBetween(p_check_in, p_check_out)
    const roomPrice = round2(room.price_per_night * nights)
    const tax = round2(roomPrice * 0.12)
    const serviceFee = round2(roomPrice * 0.03)
    let discount = 0
    if (p_coupon_code) {
      const offer = t.offers.find((o) => o.code === String(p_coupon_code).toUpperCase() && o.is_active && o.expiry_date >= todayStr())
      if (offer && roomPrice >= offer.min_amount) discount = round2(roomPrice * (offer.discount_percent / 100))
    }

    let reference
    do {
      reference = 'LX-' + uuid().replace(/-/g, '').slice(0, 8).toUpperCase()
    } while (t.bookings.some((b) => b.booking_reference === reference))

    const stamp = nowISO()
    const booking = {
      id: uuid(),
      booking_reference: reference,
      user_id: ctx.uid,
      hotel_id: room.hotel_id,
      room_id: room.id,
      check_in: p_check_in,
      check_out: p_check_out,
      guests: p_guests,
      nights,
      room_price: roomPrice,
      tax,
      service_fee: serviceFee,
      discount,
      total_price: round2(roomPrice + tax + serviceFee - discount),
      coupon_code: discount > 0 ? String(p_coupon_code).toUpperCase() : null,
      guest_name: p_guest_name,
      guest_email: p_guest_email,
      guest_phone: p_guest_phone,
      status: 'confirmed',
      payment_status: 'pay_at_hotel',
      created_at: stamp,
      updated_at: stamp,
    }
    t.bookings.push(booking)
    return booking
  },

  cancel_booking({ p_booking_id }, ctx) {
    const b = loadDb().tables.bookings.find((x) => x.id === p_booking_id)
    if (!b) throw new Error('Booking not found')
    if (b.user_id !== ctx.uid && !ctx.isAdmin) throw new Error('Not authorized to cancel this booking')
    if (b.status === 'cancelled' || b.status === 'completed') {
      throw new Error(`Booking is already ${b.status} and cannot be cancelled`)
    }
    b.status = 'cancelled'
    b.updated_at = nowISO()
    return b
  },
}

// ---------------------------------------------------------- query builder
function splitTopLevel(str) {
  const out = []
  let depth = 0
  let cur = ''
  for (const ch of str) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      out.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

function project(row, selectStr, table) {
  const items = splitTopLevel(selectStr || '*')
  const out = {}
  for (const item of items) {
    if (item === '*') {
      Object.assign(out, clone(row))
      continue
    }
    const rel = item.match(/^([a-z_]+)\s*\(([\s\S]*)\)$/)
    if (rel) {
      const [, relName, inner] = rel
      const fk = RELATION_FK[relName]
      const target = fk ? loadDb().tables[relName].find((r) => r.id === row[fk]) : null
      out[relName] = target ? project(target, inner, relName) : null
      continue
    }
    out[item] = clone(row[item])
  }
  return out
}

function like(value, pattern) {
  const re = new RegExp('^' + String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i')
  return re.test(String(value ?? ''))
}

class Query {
  constructor(table) {
    this.table = table
    this.op = 'select'
    this.selectStr = '*'
    this.selectOpts = {}
    this.returning = null
    this.payload = null
    this.filters = []
    this.orders = []
    this.limitN = null
    this.mode = 'many' // many | single | maybeSingle
  }

  select(cols = '*', opts = {}) {
    if (this.op === 'select') {
      this.selectStr = cols
      this.selectOpts = opts || {}
    } else {
      this.returning = cols
    }
    return this
  }
  insert(payload) { this.op = 'insert'; this.payload = payload; return this }
  update(payload) { this.op = 'update'; this.payload = payload; return this }
  delete() { this.op = 'delete'; return this }

  eq(c, v) { this.filters.push((r) => r[c] === v); return this }
  neq(c, v) { this.filters.push((r) => r[c] !== v); return this }
  gt(c, v) { this.filters.push((r) => r[c] > v); return this }
  gte(c, v) { this.filters.push((r) => r[c] >= v); return this }
  lt(c, v) { this.filters.push((r) => r[c] < v); return this }
  lte(c, v) { this.filters.push((r) => r[c] <= v); return this }
  ilike(c, p) { this.filters.push((r) => like(r[c], p)); return this }
  in(c, arr) { this.filters.push((r) => arr.includes(r[c])); return this }
  is(c, v) { this.filters.push((r) => (v === null ? r[c] == null : r[c] === v)); return this }
  contains(c, arr) { this.filters.push((r) => Array.isArray(r[c]) && arr.every((x) => r[c].includes(x))); return this }
  order(c, { ascending = true } = {}) { this.orders.push({ c, ascending }); return this }
  limit(n) { this.limitN = n; return this }
  single() { this.mode = 'single'; return this }
  maybeSingle() { this.mode = 'maybeSingle'; return this }

  then(resolve, reject) {
    return this.run().then(resolve, reject)
  }

  async run() {
    await sleep(LATENCY_MS)
    try {
      return this.execute()
    } catch (e) {
      return { data: null, error: { message: e.message || 'Unexpected error' }, count: null }
    }
  }

  matching(rows) {
    return rows.filter((r) => this.filters.every((f) => f(r)))
  }

  finish(rows, count = null) {
    const proj = (r) => project(r, this.returning || this.selectStr, this.table)
    if (this.mode === 'single') {
      if (rows.length !== 1) {
        return { data: null, error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' }, count }
      }
      return { data: proj(rows[0]), error: null, count }
    }
    if (this.mode === 'maybeSingle') {
      if (rows.length > 1) return { data: null, error: { code: 'PGRST116', message: 'Multiple rows returned' }, count }
      return { data: rows[0] ? proj(rows[0]) : null, error: null, count }
    }
    return { data: rows.map(proj), error: null, count }
  }

  execute() {
    const tables = loadDb().tables
    const rows = tables[this.table]
    if (!rows) return { data: null, error: { message: `relation "${this.table}" does not exist` }, count: null }
    const policy = POLICIES[this.table]
    const ctx = currentCtx()

    if (this.op === 'select') {
      let list = this.matching(rows.filter((r) => policy.select(r, ctx)))
      const count = this.selectOpts.count ? list.length : null
      if (this.selectOpts.head) return { data: null, error: null, count }
      for (const { c, ascending } of [...this.orders].reverse()) {
        list = [...list].sort((a, b) => {
          if (a[c] === b[c]) return 0
          if (a[c] == null) return 1
          if (b[c] == null) return -1
          return (a[c] > b[c] ? 1 : -1) * (ascending ? 1 : -1)
        })
      }
      if (this.limitN != null) list = list.slice(0, this.limitN)
      return this.finish(list, count)
    }

    if (this.op === 'insert') {
      const incoming = Array.isArray(this.payload) ? this.payload : [this.payload]
      const created = []
      for (const item of incoming) {
        const row = { ...(DEFAULTS[this.table]?.() || {}), ...clone(item) }
        row.id = row.id || uuid()
        row.created_at = row.created_at || nowISO()
        if (this.table !== 'offers' && this.table !== 'reviews' && this.table !== 'favorites') row.updated_at = nowISO()
        if (!policy.insert(row, ctx)) {
          return { data: null, error: { code: '42501', message: 'new row violates row-level security policy for table "' + this.table + '"' }, count: null }
        }
        const bad = validateRow(this.table, row)
        if (bad) return { data: null, error: { code: '23514', message: bad }, count: null }
        const dup = uniqueViolation(this.table, row)
        if (dup) return { data: null, error: { code: '23505', message: dup }, count: null }
        created.push(row)
      }
      created.forEach((r) => rows.push(r))
      if (this.table === 'reviews') created.forEach((r) => refreshHotelRating(r.hotel_id))
      persist()
      return this.finish(created)
    }

    if (this.op === 'update') {
      const targets = this.matching(rows.filter((r) => policy.select(r, ctx) && policy.update(r, ctx)))
      const patch = clone(this.payload)
      delete patch.id
      for (const row of targets) {
        const next = { ...row, ...patch, updated_at: nowISO() }
        const bad = validateRow(this.table, next)
        if (bad) return { data: null, error: { code: '23514', message: bad }, count: null }
        const dup = uniqueViolation(this.table, next)
        if (dup) return { data: null, error: { code: '23505', message: dup }, count: null }
      }
      targets.forEach((row) => Object.assign(row, patch, { updated_at: nowISO() }))
      if (this.table === 'reviews') targets.forEach((r) => refreshHotelRating(r.hotel_id))
      if (this.table === 'hotels' && patch.rating !== undefined) targets.forEach((h) => (h.base_rating = h.rating))
      persist()
      return this.finish(targets)
    }

    if (this.op === 'delete') {
      const targets = this.matching(rows.filter((r) => policy.select(r, ctx) && policy.delete(r, ctx)))
      for (const row of targets) {
        if (this.table === 'hotels' && tables.bookings.some((b) => b.hotel_id === row.id)) {
          return { data: null, error: { code: '23503', message: 'This hotel has existing bookings and cannot be deleted. Mark it inactive instead.' }, count: null }
        }
        if (this.table === 'rooms' && tables.bookings.some((b) => b.room_id === row.id)) {
          return { data: null, error: { code: '23503', message: 'This room has existing bookings and cannot be deleted. Mark it unavailable instead.' }, count: null }
        }
      }
      const ids = new Set(targets.map((r) => r.id))
      tables[this.table] = rows.filter((r) => !ids.has(r.id))
      // ON DELETE CASCADE equivalents
      if (this.table === 'hotels') {
        tables.rooms = tables.rooms.filter((r) => !ids.has(r.hotel_id))
        tables.reviews = tables.reviews.filter((r) => !ids.has(r.hotel_id))
        tables.favorites = tables.favorites.filter((r) => !ids.has(r.hotel_id))
      }
      persist()
      return this.finish(targets)
    }

    return { data: null, error: { message: 'Unsupported operation' }, count: null }
  }
}

// ------------------------------------------------------------------- client
export function createDemoClient() {
  loadDb()

  // Keep multiple tabs in sync (login/logout + data changes).
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === DB_KEY) db = null
      if (e.key === SESSION_KEY || e.key === DB_KEY) {
        const s = sessionObject()
        emitAuth(s ? 'SIGNED_IN' : 'SIGNED_OUT', s)
      }
    })
  }

  return {
    isDemo: true,

    from(table) {
      return new Query(table)
    },

    async rpc(name, args = {}) {
      await sleep(LATENCY_MS)
      const fn = RPC[name]
      if (!fn) return { data: null, error: { message: `Could not find the function public.${name}` } }
      try {
        const data = fn(args, currentCtx())
        persist()
        return { data: clone(data), error: null }
      } catch (e) {
        return { data: null, error: { message: e.message } }
      }
    },

    auth: {
      async getSession() {
        await sleep(20)
        return { data: { session: sessionObject() }, error: null }
      },

      onAuthStateChange(cb) {
        authListeners.add(cb)
        return { data: { subscription: { unsubscribe: () => authListeners.delete(cb) } } }
      },

      async signUp({ email, password, options }) {
        await sleep(LATENCY_MS)
        const clean = String(email || '').trim().toLowerCase()
        if (!/^\S+@\S+\.\S+$/.test(clean)) return { data: { user: null, session: null }, error: { message: 'Unable to validate email address: invalid format' } }
        if (!password || password.length < 6) return { data: { user: null, session: null }, error: { message: 'Password should be at least 6 characters.' } }
        const d = loadDb()
        if (d.users.some((u) => u.email.toLowerCase() === clean)) {
          return { data: { user: null, session: null }, error: { message: 'User already registered' } }
        }
        const id = uuid()
        const fullName = options?.data?.full_name || clean.split('@')[0]
        d.users.push({ id, email: clean, password })
        d.tables.profiles.push({ id, full_name: fullName, email: clean, phone: null, is_admin: false, demo_role: 'Guest', created_at: nowISO(), updated_at: nowISO() })
        persist()
        return { data: { user: { id, email: clean }, session: null }, error: null }
      },

      async signInWithPassword({ email, password }) {
        await sleep(LATENCY_MS)
        const clean = String(email || '').trim().toLowerCase()
        const u = loadDb().users.find((x) => x.email.toLowerCase() === clean && x.password === password)
        if (!u) return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } }
        storage.set(SESSION_KEY, u.id)
        const session = sessionObject()
        emitAuth('SIGNED_IN', session)
        return { data: { user: session.user, session }, error: null }
      },

      async signOut() {
        storage.remove(SESSION_KEY)
        emitAuth('SIGNED_OUT', null)
        return { error: null }
      },

      async resetPasswordForEmail() {
        await sleep(LATENCY_MS)
        return { data: {}, error: null }
      },

      async updateUser({ password }) {
        await sleep(LATENCY_MS)
        const uid = getSessionUserId()
        if (!uid) return { data: null, error: { message: 'Auth session missing!' } }
        if (password && password.length < 6) return { data: null, error: { message: 'Password should be at least 6 characters.' } }
        const u = loadDb().users.find((x) => x.id === uid)
        if (u && password) u.password = password
        persist()
        return { data: { user: { id: uid } }, error: null }
      },
    },
  }
}
