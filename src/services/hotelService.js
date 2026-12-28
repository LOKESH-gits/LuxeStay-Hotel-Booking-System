import { supabase } from '../lib/supabaseClient'

/**
 * Search hotels with optional filters. Returns { data, error }.
 * filters: { city, guests, minPrice, maxPrice, minRating, hotelType, amenities, sort }
 */
export async function searchHotels(filters = {}) {
  let query = supabase.from('hotels').select('*').eq('is_active', true)

  if (filters.city) {
    query = query.ilike('city', `%${filters.city}%`)
  }
  if (filters.minRating) {
    query = query.gte('rating', filters.minRating)
  }
  if (filters.hotelType) {
    query = query.eq('hotel_type', filters.hotelType)
  }
  if (filters.amenities?.length) {
    query = query.contains('amenities', filters.amenities)
  }

  switch (filters.sort) {
    case 'rating':
      query = query.order('rating', { ascending: false })
      break
    default:
      query = query.order('rating', { ascending: false })
  }

  const { data, error } = await query
  return { data: data ?? [], error }
}

export async function getRoomById(roomId) {
  const { data, error } = await supabase
    .from('rooms')
    .select('*, hotels(id, name, slug, city, location, image_url, check_in_time, check_out_time, cancellation_policy)')
    .eq('id', roomId)
    .single()
  return { data, error }
}

export async function getHotelBySlug(slug) {
  const { data, error } = await supabase
    .from('hotels')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()
  return { data, error }
}

export async function getHotelById(id) {
  const { data, error } = await supabase.from('hotels').select('*').eq('id', id).single()
  return { data, error }
}

export async function getRoomsForHotel(hotelId) {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('hotel_id', hotelId)
    .eq('is_available', true)
    .order('price_per_night', { ascending: true })
  return { data: data ?? [], error }
}

export async function getFeaturedHotels(limit = 6) {
  const { data, error } = await supabase
    .from('hotels')
    .select('*')
    .eq('is_active', true)
    .order('rating', { ascending: false })
    .limit(limit)
  return { data: data ?? [], error }
}

export async function getHotelReviews(hotelId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, profiles(full_name)')
    .eq('hotel_id', hotelId)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

// Lowest room price per hotel, used on search cards ("starting from")
export async function getStartingPrices(hotelIds) {
  if (!hotelIds?.length) return { data: {}, error: null }
  const { data, error } = await supabase
    .from('rooms')
    .select('hotel_id, price_per_night')
    .in('hotel_id', hotelIds)
    .eq('is_available', true)

  if (error) return { data: {}, error }

  const lowest = {}
  for (const room of data) {
    if (!lowest[room.hotel_id] || room.price_per_night < lowest[room.hotel_id]) {
      lowest[room.hotel_id] = room.price_per_night
    }
  }
  return { data: lowest, error: null }
}

// Combined summary used by the search page's client-side price/room-type
// filters: { [hotel_id]: { minPrice, roomTypes: Set<string> } }
export async function getRoomsSummary(hotelIds) {
  if (!hotelIds?.length) return { data: {}, error: null }
  const { data, error } = await supabase
    .from('rooms')
    .select('hotel_id, price_per_night, room_type, capacity')
    .in('hotel_id', hotelIds)
    .eq('is_available', true)

  if (error) return { data: {}, error }

  const summary = {}
  for (const room of data) {
    if (!summary[room.hotel_id]) {
      summary[room.hotel_id] = { minPrice: room.price_per_night, roomTypes: new Set(), maxCapacity: 0 }
    }
    const entry = summary[room.hotel_id]
    if (room.price_per_night < entry.minPrice) entry.minPrice = room.price_per_night
    entry.roomTypes.add(room.room_type)
    entry.maxCapacity = Math.max(entry.maxCapacity, room.capacity || 0)
  }
  return { data: summary, error: null }
}
