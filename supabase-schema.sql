-- =====================================================================
-- LUXESTAY — Supabase / PostgreSQL Schema
-- Run this in: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Safe to re-run: uses IF NOT EXISTS / DROP ... IF EXISTS guards.
-- =====================================================================

create extension if not exists "pgcrypto";

-- =====================================================================
-- 1. PROFILES  (extends auth.users)
-- =====================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per authenticated user, extends auth.users with app-level profile data.';

-- Auto-create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
-- 2. HOTELS
-- =====================================================================
create table if not exists public.hotels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  city text not null,
  location text not null,
  address text not null,
  description text not null default '',
  hotel_type text not null default 'Hotel' check (hotel_type in ('Hotel','Resort','Villa','Homestay','Business Hotel')),
  rating numeric(2,1) not null default 4.0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0,
  amenities text[] not null default '{}',
  image_url text not null,
  images text[] not null default '{}',
  check_in_time time not null default '13:00',
  check_out_time time not null default '11:00',
  cancellation_policy text not null default 'Free cancellation up to 24 hours before check-in.',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hotels_city on public.hotels (city);
create index if not exists idx_hotels_active on public.hotels (is_active);

-- =====================================================================
-- 3. ROOMS
-- =====================================================================
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  hotel_id uuid not null references public.hotels(id) on delete cascade,
  room_number text not null,
  room_type text not null check (room_type in ('Standard','Deluxe','Suite','Family')),
  price_per_night numeric(10,2) not null check (price_per_night > 0),
  capacity integer not null check (capacity > 0),
  bed_type text not null default 'Queen Bed',
  amenities text[] not null default '{}',
  image_url text not null,
  total_units integer not null default 1 check (total_units > 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (hotel_id, room_number)
);

create index if not exists idx_rooms_hotel on public.rooms (hotel_id);

-- =====================================================================
-- 4. OFFERS / COUPONS
-- =====================================================================
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null default '',
  discount_percent numeric(5,2) not null check (discount_percent > 0 and discount_percent <= 100),
  min_amount numeric(10,2) not null default 0,
  expiry_date date not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 5. BOOKINGS
-- =====================================================================
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  hotel_id uuid not null references public.hotels(id) on delete restrict,
  room_id uuid not null references public.rooms(id) on delete restrict,
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests > 0),
  nights integer not null check (nights > 0),
  room_price numeric(10,2) not null,
  tax numeric(10,2) not null default 0,
  service_fee numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total_price numeric(10,2) not null,
  coupon_code text,
  guest_name text not null,
  guest_email text not null,
  guest_phone text not null,
  status text not null default 'confirmed' check (status in ('pending','confirmed','completed','cancelled')),
  payment_status text not null default 'pay_at_hotel' check (payment_status in ('pending','pay_at_hotel')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_dates check (check_out > check_in)
);

create index if not exists idx_bookings_user on public.bookings (user_id);
create index if not exists idx_bookings_room on public.bookings (room_id);
create index if not exists idx_bookings_hotel on public.bookings (hotel_id);
create index if not exists idx_bookings_status on public.bookings (status);
create index if not exists idx_bookings_dates on public.bookings (check_in, check_out);

-- =====================================================================
-- 6. BOOKING GUESTS (additional guests beyond the primary contact)
-- =====================================================================
create table if not exists public.booking_guests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  full_name text not null,
  age integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_booking_guests_booking on public.booking_guests (booking_id);

-- =====================================================================
-- 7. REVIEWS
-- =====================================================================
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  hotel_id uuid not null references public.hotels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text not null,
  comment text not null,
  is_approved boolean not null default true,
  created_at timestamptz not null default now(),
  unique (booking_id)
);

create index if not exists idx_reviews_hotel on public.reviews (hotel_id);

-- =====================================================================
-- 8. FAVORITES
-- =====================================================================
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  hotel_id uuid not null references public.hotels(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, hotel_id)
);

-- =====================================================================
-- 9. updated_at TRIGGER HELPER
-- =====================================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_hotels_updated_at on public.hotels;
create trigger trg_hotels_updated_at before update on public.hotels
  for each row execute function public.set_updated_at();

drop trigger if exists trg_rooms_updated_at on public.rooms;
create trigger trg_rooms_updated_at before update on public.rooms
  for each row execute function public.set_updated_at();

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at before update on public.bookings
  for each row execute function public.set_updated_at();

-- Keep hotels.rating / review_count in sync with approved reviews
create or replace function public.refresh_hotel_rating()
returns trigger language plpgsql as $$
declare
  target_hotel uuid;
begin
  target_hotel := coalesce(new.hotel_id, old.hotel_id);
  update public.hotels h
  set rating = coalesce((
        select round(avg(r.rating)::numeric, 1)
        from public.reviews r
        where r.hotel_id = target_hotel and r.is_approved = true
      ), 4.0),
      review_count = (
        select count(*) from public.reviews r
        where r.hotel_id = target_hotel and r.is_approved = true
      )
  where h.id = target_hotel;
  return null;
end;
$$;

drop trigger if exists trg_reviews_refresh_rating on public.reviews;
create trigger trg_reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_hotel_rating();

-- =====================================================================
-- 10. AVAILABILITY + BOOKING RPCs (concurrency-safe)
-- =====================================================================

-- Returns how many units of a room are already booked for an overlapping range
create or replace function public.room_units_booked(
  p_room_id uuid, p_check_in date, p_check_out date, p_exclude_booking uuid default null
) returns integer
language sql stable as $$
  select coalesce(count(*), 0)::integer
  from public.bookings b
  where b.room_id = p_room_id
    and b.status in ('pending','confirmed')
    and (p_exclude_booking is null or b.id <> p_exclude_booking)
    and b.check_in < p_check_out
    and b.check_out > p_check_in;
$$;

create or replace function public.is_room_available(
  p_room_id uuid, p_check_in date, p_check_out date
) returns boolean
language plpgsql stable as $$
declare
  v_total integer;
  v_booked integer;
begin
  select total_units into v_total from public.rooms where id = p_room_id and is_available = true;
  if v_total is null then
    return false;
  end if;
  v_booked := public.room_units_booked(p_room_id, p_check_in, p_check_out);
  return v_booked < v_total;
end;
$$;

-- Atomically creates a booking after locking the room row, preventing race conditions
-- between two users booking the last available unit at the same time.
create or replace function public.create_booking(
  p_room_id uuid,
  p_check_in date,
  p_check_out date,
  p_guests integer,
  p_guest_name text,
  p_guest_email text,
  p_guest_phone text,
  p_coupon_code text default null
) returns public.bookings
language plpgsql security definer set search_path = public as $$
declare
  v_room public.rooms%rowtype;
  v_total_units integer;
  v_booked_units integer;
  v_nights integer;
  v_room_price numeric(10,2);
  v_tax numeric(10,2);
  v_service_fee numeric(10,2);
  v_discount numeric(10,2) := 0;
  v_total numeric(10,2);
  v_offer public.offers%rowtype;
  v_reference text;
  v_booking public.bookings%rowtype;
begin
  if p_check_in < current_date then
    raise exception 'Check-in date cannot be in the past';
  end if;
  if p_check_out <= p_check_in then
    raise exception 'Check-out date must be after check-in date';
  end if;

  -- Lock the room row so two concurrent bookings can't both pass the availability check
  select * into v_room from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'Room not found';
  end if;
  if not v_room.is_available then
    raise exception 'Room is not currently available for booking';
  end if;
  if p_guests > v_room.capacity then
    raise exception 'Room capacity is % guests, but % were requested', v_room.capacity, p_guests;
  end if;

  v_booked_units := public.room_units_booked(p_room_id, p_check_in, p_check_out);
  if v_booked_units >= v_room.total_units then
    raise exception 'Room is fully booked for the selected dates';
  end if;

  v_nights := p_check_out - p_check_in;
  v_room_price := v_room.price_per_night * v_nights;
  v_tax := round(v_room_price * 0.12, 2);       -- 12% GST-style tax
  v_service_fee := round(v_room_price * 0.03, 2); -- 3% service fee

  if p_coupon_code is not null then
    select * into v_offer from public.offers
      where code = upper(p_coupon_code) and is_active = true and expiry_date >= current_date;
    if found and v_room_price >= v_offer.min_amount then
      v_discount := round(v_room_price * (v_offer.discount_percent / 100.0), 2);
    end if;
  end if;

  v_total := v_room_price + v_tax + v_service_fee - v_discount;
  v_reference := 'LX-' || upper(substr(md5(gen_random_uuid()::text), 1, 8));

  insert into public.bookings (
    booking_reference, user_id, hotel_id, room_id, check_in, check_out, guests, nights,
    room_price, tax, service_fee, discount, total_price, coupon_code,
    guest_name, guest_email, guest_phone, status, payment_status
  ) values (
    v_reference, auth.uid(), v_room.hotel_id, p_room_id, p_check_in, p_check_out, p_guests, v_nights,
    v_room_price, v_tax, v_service_fee, v_discount, v_total,
    case when v_discount > 0 then upper(p_coupon_code) else null end,
    p_guest_name, p_guest_email, p_guest_phone, 'confirmed', 'pay_at_hotel'
  ) returning * into v_booking;

  return v_booking;
end;
$$;

-- Cancels a booking. Only the owning user or an admin may call this.
create or replace function public.cancel_booking(p_booking_id uuid)
returns public.bookings
language plpgsql security definer set search_path = public as $$
declare
  v_booking public.bookings%rowtype;
  v_is_admin boolean;
begin
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'Booking not found';
  end if;

  select is_admin into v_is_admin from public.profiles where id = auth.uid();

  if v_booking.user_id <> auth.uid() and coalesce(v_is_admin, false) = false then
    raise exception 'Not authorized to cancel this booking';
  end if;
  if v_booking.status in ('cancelled','completed') then
    raise exception 'Booking is already % and cannot be cancelled', v_booking.status;
  end if;

  update public.bookings set status = 'cancelled' where id = p_booking_id returning * into v_booking;
  return v_booking;
end;
$$;

-- =====================================================================
-- 11. ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.hotels enable row level security;
alter table public.rooms enable row level security;
alter table public.offers enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_guests enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- ---- profiles ----
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ---- hotels (public read, admin write) ----
drop policy if exists "hotels_public_read" on public.hotels;
create policy "hotels_public_read" on public.hotels
  for select using (true);

drop policy if exists "hotels_admin_write" on public.hotels;
create policy "hotels_admin_write" on public.hotels
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- rooms (public read, admin write) ----
drop policy if exists "rooms_public_read" on public.rooms;
create policy "rooms_public_read" on public.rooms
  for select using (true);

drop policy if exists "rooms_admin_write" on public.rooms;
create policy "rooms_admin_write" on public.rooms
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- offers (public read of active offers, admin write) ----
drop policy if exists "offers_public_read_active" on public.offers;
create policy "offers_public_read_active" on public.offers
  for select using (is_active = true or public.is_admin());

drop policy if exists "offers_admin_write" on public.offers;
create policy "offers_admin_write" on public.offers
  for all using (public.is_admin()) with check (public.is_admin());

-- ---- bookings (owner + admin only; writes go through RPCs above) ----
drop policy if exists "bookings_select_own_or_admin" on public.bookings;
create policy "bookings_select_own_or_admin" on public.bookings
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "bookings_admin_update" on public.bookings;
create policy "bookings_admin_update" on public.bookings
  for update using (public.is_admin()) with check (public.is_admin());

-- Direct inserts are blocked by RLS (no insert policy for normal users);
-- all booking creation must go through the create_booking() RPC, which
-- runs as security definer and sets user_id = auth.uid() itself.

-- ---- booking_guests ----
drop policy if exists "booking_guests_select_own_or_admin" on public.booking_guests;
create policy "booking_guests_select_own_or_admin" on public.booking_guests
  for select using (
    public.is_admin() or
    exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid())
  );

drop policy if exists "booking_guests_insert_own" on public.booking_guests;
create policy "booking_guests_insert_own" on public.booking_guests
  for insert with check (
    exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = auth.uid())
  );

-- ---- reviews (public read approved, owner insert for completed bookings, admin moderate) ----
drop policy if exists "reviews_public_read_approved" on public.reviews;
create policy "reviews_public_read_approved" on public.reviews
  for select using (is_approved = true or public.is_admin() or user_id = auth.uid());

drop policy if exists "reviews_insert_own_completed_booking" on public.reviews;
create policy "reviews_insert_own_completed_booking" on public.reviews
  for insert with check (
    user_id = auth.uid() and
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid() and b.status = 'completed'
    )
  );

drop policy if exists "reviews_admin_moderate" on public.reviews;
create policy "reviews_admin_moderate" on public.reviews
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "reviews_admin_delete" on public.reviews;
create policy "reviews_admin_delete" on public.reviews
  for delete using (public.is_admin() or user_id = auth.uid());

-- ---- favorites (fully owner-managed) ----
drop policy if exists "favorites_owner_all" on public.favorites;
create policy "favorites_owner_all" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =====================================================================
-- END OF SCHEMA
-- =====================================================================
