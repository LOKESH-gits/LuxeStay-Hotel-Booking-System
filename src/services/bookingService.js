import { supabase } from '../lib/supabaseClient'

/**
 * Checks live availability for a room over a date range by calling the
 * is_room_available() Postgres function — never trust a client-side guess.
 */
export async function checkRoomAvailability(roomId, checkIn, checkOut) {
  const { data, error } = await supabase.rpc('is_room_available', {
    p_room_id: roomId,
    p_check_in: checkIn,
    p_check_out: checkOut,
  })
  return { available: data === true, error }
}

/**
 * Creates a booking through the create_booking() RPC. All price math
 * (nights, tax, service fee, coupon discount, total) happens inside
 * Postgres, inside a row lock, so two users can never double-book the
 * same unit and the total can never be spoofed from the client.
 */
export async function createBooking({
  roomId,
  checkIn,
  checkOut,
  guests,
  guestName,
  guestEmail,
  guestPhone,
  couponCode,
}) {
  const { data, error } = await supabase.rpc('create_booking', {
    p_room_id: roomId,
    p_check_in: checkIn,
    p_check_out: checkOut,
    p_guests: guests,
    p_guest_name: guestName,
    p_guest_email: guestEmail,
    p_guest_phone: guestPhone,
    p_coupon_code: couponCode || null,
  })
  return { data, error }
}

export async function cancelBooking(bookingId) {
  const { data, error } = await supabase.rpc('cancel_booking', { p_booking_id: bookingId })
  return { data, error }
}

export async function getMyBookings(userId) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, hotels(name, city, image_url, slug), rooms(room_type, room_number)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

// Booking ids the user has already reviewed (one review per booking).
export async function getMyReviewedBookingIds(userId) {
  const { data, error } = await supabase.from('reviews').select('booking_id').eq('user_id', userId)
  return { data: new Set((data ?? []).map((r) => r.booking_id)), error }
}

export async function getBookingByReference(reference) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, hotels(name, city, image_url, slug, address), rooms(room_type, room_number, bed_type)')
    .eq('booking_reference', reference)
    .single()
  return { data, error }
}

export async function validateCoupon(code) {
  const { data, error } = await supabase
    .from('offers')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .gte('expiry_date', new Date().toISOString().slice(0, 10))
    .maybeSingle()
  return { data, error }
}
