import { supabase } from '../lib/supabaseClient'

// ---------- Dashboard stats ----------
export async function getDashboardStats() {
  const [hotels, rooms, bookings, revenue] = await Promise.all([
    supabase.from('hotels').select('id', { count: 'exact', head: true }),
    supabase.from('rooms').select('id', { count: 'exact', head: true }),
    supabase.from('bookings').select('status'),
    supabase.from('bookings').select('total_price, status'),
  ])

  const statusCounts = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 }
  for (const b of bookings.data ?? []) {
    if (statusCounts[b.status] !== undefined) statusCounts[b.status] += 1
  }

  const totalRevenue = (revenue.data ?? [])
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + Number(b.total_price), 0)

  return {
    totalHotels: hotels.count ?? 0,
    totalRooms: rooms.count ?? 0,
    totalBookings: bookings.data?.length ?? 0,
    ...statusCounts,
    totalRevenue,
  }
}

export async function getBookingsOverTime(days = 30) {
  const since = new Date()
  since.setDate(since.getDate() - days)
  const { data, error } = await supabase
    .from('bookings')
    .select('created_at, total_price, status')
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: true })
  return { data: data ?? [], error }
}

export async function getPopularHotels(limit = 5) {
  const { data, error } = await supabase
    .from('bookings')
    .select('hotel_id, hotels(name, city)')
    .neq('status', 'cancelled')

  if (error) return { data: [], error }

  const counts = {}
  for (const row of data) {
    const key = row.hotel_id
    if (!counts[key]) counts[key] = { name: row.hotels?.name, city: row.hotels?.city, count: 0 }
    counts[key].count += 1
  }
  const ranked = Object.values(counts)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
  return { data: ranked, error: null }
}

// ---------- Hotels CRUD ----------
export async function adminListHotels() {
  const { data, error } = await supabase.from('hotels').select('*').order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

export async function adminCreateHotel(hotel) {
  const { data, error } = await supabase.from('hotels').insert(hotel).select().single()
  return { data, error }
}

export async function adminUpdateHotel(id, updates) {
  const { data, error } = await supabase.from('hotels').update(updates).eq('id', id).select().single()
  return { data, error }
}

export async function adminDeleteHotel(id) {
  const { error } = await supabase.from('hotels').delete().eq('id', id)
  return { error }
}

// ---------- Rooms CRUD ----------
export async function adminListRooms(hotelId) {
  let query = supabase.from('rooms').select('*, hotels(name)').order('created_at', { ascending: false })
  if (hotelId) query = query.eq('hotel_id', hotelId)
  const { data, error } = await query
  return { data: data ?? [], error }
}

export async function adminCreateRoom(room) {
  const { data, error } = await supabase.from('rooms').insert(room).select().single()
  return { data, error }
}

export async function adminUpdateRoom(id, updates) {
  const { data, error } = await supabase.from('rooms').update(updates).eq('id', id).select().single()
  return { data, error }
}

export async function adminDeleteRoom(id) {
  const { error } = await supabase.from('rooms').delete().eq('id', id)
  return { error }
}

// ---------- Bookings ----------
export async function adminListBookings() {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, hotels(name), rooms(room_type, room_number), profiles(full_name, email)')
    .order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

export async function adminUpdateBookingStatus(id, status) {
  const { data, error } = await supabase.from('bookings').update({ status }).eq('id', id).select().single()
  return { data, error }
}

// ---------- Users ----------
export async function adminListUsers() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, created_at, is_admin')
    .order('created_at', { ascending: false })
  if (error) return { data: [], error }

  const { data: bookings } = await supabase.from('bookings').select('user_id')
  const counts = {}
  for (const b of bookings ?? []) counts[b.user_id] = (counts[b.user_id] || 0) + 1

  return { data: data.map((u) => ({ ...u, bookingCount: counts[u.id] || 0 })), error: null }
}

// ---------- Offers CRUD ----------
export async function adminListOffers() {
  const { data, error } = await supabase.from('offers').select('*').order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

export async function adminCreateOffer(offer) {
  const { data, error } = await supabase.from('offers').insert(offer).select().single()
  return { data, error }
}

export async function adminUpdateOffer(id, updates) {
  const { data, error } = await supabase.from('offers').update(updates).eq('id', id).select().single()
  return { data, error }
}

export async function adminDeleteOffer(id) {
  const { error } = await supabase.from('offers').delete().eq('id', id)
  return { error }
}

// ---------- Reviews moderation ----------
export async function adminListReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, hotels(name), profiles(full_name)')
    .order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

export async function adminSetReviewApproval(id, isApproved) {
  const { data, error } = await supabase
    .from('reviews')
    .update({ is_approved: isApproved })
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

export async function adminDeleteReview(id) {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  return { error }
}
