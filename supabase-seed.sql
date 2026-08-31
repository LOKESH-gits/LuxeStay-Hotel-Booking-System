-- =====================================================================
-- LUXESTAY — Seed Data
-- Run AFTER supabase-schema.sql, in the Supabase SQL Editor.
-- Creates 10 fictional hotels across India with 3-5 rooms each,
-- plus a starter set of coupon offers.
--
-- NOTE: bookings and reviews are NOT seeded here because they must
-- belong to a real auth.users row. Once you register an account in
-- the app, you can create real bookings, and reviews will follow
-- naturally once a booking's status is set to 'completed'.
-- =====================================================================

insert into public.hotels
  (name, slug, city, location, address, description, hotel_type, rating, review_count, amenities, image_url, images, check_in_time, check_out_time, cancellation_policy)
values
  ('The Alcove Residency', 'the-alcove-residency', 'Bengaluru', 'Indiranagar, Bengaluru',
   '100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
   'A boutique residency tucked into Bengaluru''s liveliest neighbourhood, blending mid-century interiors with a rooftop that looks out over the city''s jacaranda-lined streets.',
   'Hotel', 4.5, 128, array['WiFi','Breakfast','Parking','Gym','AC','Restaurant','Room Service'],
   'https://picsum.photos/seed/alcove-residency/1200/800',
   array['https://picsum.photos/seed/alcove-1/1200/800','https://picsum.photos/seed/alcove-2/1200/800','https://picsum.photos/seed/alcove-3/1200/800'],
   '13:00','11:00','Free cancellation up to 48 hours before check-in.'),

  ('Marina Bluewater Suites', 'marina-bluewater-suites', 'Chennai', 'Besant Nagar, Chennai',
   '22 Elliot''s Beach Road, Besant Nagar, Chennai, Tamil Nadu 600090',
   'Sea-facing suites a short walk from Elliot''s Beach, designed around big windows, breezy verandahs and an all-day filter-coffee counter.',
   'Hotel', 4.3, 96, array['WiFi','Breakfast','Pool','AC','Restaurant','Parking'],
   'https://picsum.photos/seed/marina-bluewater/1200/800',
   array['https://picsum.photos/seed/marina-1/1200/800','https://picsum.photos/seed/marina-2/1200/800','https://picsum.photos/seed/marina-3/1200/800'],
   '14:00','11:00','Free cancellation up to 24 hours before check-in.'),

  ('Golconda Grand', 'golconda-grand', 'Hyderabad', 'Banjara Hills, Hyderabad',
   'Road No. 12, Banjara Hills, Hyderabad, Telangana 500034',
   'A grand business hotel near Hyderabad''s embassy district, with a domed lobby inspired by the city''s Qutb Shahi arches and a rooftop biryani grill.',
   'Business Hotel', 4.6, 214, array['WiFi','Breakfast','Gym','Pool','AC','Restaurant','Parking','Room Service'],
   'https://picsum.photos/seed/golconda-grand/1200/800',
   array['https://picsum.photos/seed/golconda-1/1200/800','https://picsum.photos/seed/golconda-2/1200/800','https://picsum.photos/seed/golconda-3/1200/800'],
   '13:00','12:00','Free cancellation up to 72 hours before check-in.'),

  ('Sea Link Grand Bandra', 'sea-link-grand-bandra', 'Mumbai', 'Bandra West, Mumbai',
   'Carter Road, Bandra West, Mumbai, Maharashtra 400050',
   'A vertical hotel overlooking the Bandra-Worli Sea Link, favoured by touring musicians and film crews for its soundproofed rooms and 2 a.m. kitchen.',
   'Hotel', 4.4, 301, array['WiFi','Breakfast','Gym','AC','Restaurant','Room Service'],
   'https://picsum.photos/seed/sealink-grand/1200/800',
   array['https://picsum.photos/seed/sealink-1/1200/800','https://picsum.photos/seed/sealink-2/1200/800','https://picsum.photos/seed/sealink-3/1200/800'],
   '14:00','11:00','Free cancellation up to 24 hours before check-in.'),

  ('Lodhi Court Residency', 'lodhi-court-residency', 'Delhi', 'Lodhi Road, New Delhi',
   'Lodhi Road, near Safdarjung Enclave, New Delhi 110003',
   'A colonial-era bungalow converted into a quiet residency, wrapped around a courtyard of neem trees, minutes from the Lodhi Gardens.',
   'Hotel', 4.2, 87, array['WiFi','Breakfast','Parking','AC','Restaurant'],
   'https://picsum.photos/seed/lodhi-court/1200/800',
   array['https://picsum.photos/seed/lodhi-1/1200/800','https://picsum.photos/seed/lodhi-2/1200/800','https://picsum.photos/seed/lodhi-3/1200/800'],
   '12:00','10:00','Free cancellation up to 48 hours before check-in.'),

  ('Palm Cove Resort', 'palm-cove-resort', 'Goa', 'Candolim, North Goa',
   'Fort Aguada Road, Candolim, North Goa, Goa 403515',
   'A palm-shaded beach resort five minutes from Candolim''s shoreline, built around a free-form pool and an open-air seafood shack.',
   'Resort', 4.7, 412, array['WiFi','Pool','Breakfast','Parking','Restaurant','Room Service','AC'],
   'https://picsum.photos/seed/palm-cove/1200/800',
   array['https://picsum.photos/seed/palmcove-1/1200/800','https://picsum.photos/seed/palmcove-2/1200/800','https://picsum.photos/seed/palmcove-3/1200/800'],
   '14:00','11:00','Free cancellation up to 7 days before check-in.'),

  ('Backwater Palm Villa', 'backwater-palm-villa', 'Kochi', 'Kumarakom, Kochi',
   'Kumarakom Lake Road, Kochi, Kerala 686563',
   'Private villas on stilts over Kerala''s backwaters, each with its own jetty, reachable only by a short canoe ride from the mainland dock.',
   'Villa', 4.8, 156, array['WiFi','Breakfast','Restaurant','Room Service','AC'],
   'https://picsum.photos/seed/backwater-palm/1200/800',
   array['https://picsum.photos/seed/backwater-1/1200/800','https://picsum.photos/seed/backwater-2/1200/800','https://picsum.photos/seed/backwater-3/1200/800'],
   '15:00','11:00','Free cancellation up to 5 days before check-in.'),

  ('Nilgiri Mist Cottages', 'nilgiri-mist-cottages', 'Ooty', 'Fernhill, Ooty',
   'Fernhill Post, Ooty, Tamil Nadu 643004',
   'Stone cottages set among tea gardens on the slopes above Ooty, each with a working fireplace and a private deck that disappears into the morning mist.',
   'Homestay', 4.6, 73, array['WiFi','Breakfast','Parking','Restaurant'],
   'https://picsum.photos/seed/nilgiri-mist/1200/800',
   array['https://picsum.photos/seed/nilgiri-1/1200/800','https://picsum.photos/seed/nilgiri-2/1200/800','https://picsum.photos/seed/nilgiri-3/1200/800'],
   '12:00','10:00','Free cancellation up to 48 hours before check-in.'),

  ('Cubbon Edge Business Hotel', 'cubbon-edge-business-hotel', 'Bengaluru', 'MG Road, Bengaluru',
   'Kasturba Road, opposite Cubbon Park, Bengaluru, Karnataka 560001',
   'A no-fuss business hotel across from Cubbon Park, with a co-working lounge, express laundry and a breakfast buffet that starts at 5 a.m. for early flights.',
   'Business Hotel', 4.1, 189, array['WiFi','Breakfast','Gym','AC','Room Service','Parking'],
   'https://picsum.photos/seed/cubbon-edge/1200/800',
   array['https://picsum.photos/seed/cubbon-1/1200/800','https://picsum.photos/seed/cubbon-2/1200/800','https://picsum.photos/seed/cubbon-3/1200/800'],
   '12:00','12:00','Free cancellation up to 24 hours before check-in.'),

  ('Charminar Heritage Inn', 'charminar-heritage-inn', 'Hyderabad', 'Old City, Hyderabad',
   'Pathergatti Road, near Charminar, Hyderabad, Telangana 500002',
   'A restored haveli two lanes from the Charminar, with jaali-screened windows, a courtyard fountain and a terrace view of the old city skyline.',
   'Hotel', 4.4, 142, array['WiFi','Breakfast','Restaurant','AC'],
   'https://picsum.photos/seed/charminar-heritage/1200/800',
   array['https://picsum.photos/seed/charminar-1/1200/800','https://picsum.photos/seed/charminar-2/1200/800','https://picsum.photos/seed/charminar-3/1200/800'],
   '13:00','11:00','Free cancellation up to 48 hours before check-in.')
on conflict (slug) do nothing;

-- =====================================================================
-- ROOMS — 3 to 5 rooms per hotel across Standard / Deluxe / Suite / Family
-- =====================================================================

do $$
declare
  h record;
begin
  for h in select id, slug from public.hotels loop
    -- Standard
    insert into public.rooms (hotel_id, room_number, room_type, price_per_night, capacity, bed_type, amenities, image_url, total_units)
    values (h.id, '101', 'Standard',
      case h.slug
        when 'palm-cove-resort' then 4200
        when 'backwater-palm-villa' then 6500
        else 2400
      end,
      2, 'Queen Bed', array['WiFi','AC','TV'], 'https://picsum.photos/seed/'||h.slug||'-standard/900/600', 6)
    on conflict (hotel_id, room_number) do nothing;

    -- Deluxe
    insert into public.rooms (hotel_id, room_number, room_type, price_per_night, capacity, bed_type, amenities, image_url, total_units)
    values (h.id, '201', 'Deluxe',
      case h.slug
        when 'palm-cove-resort' then 6200
        when 'backwater-palm-villa' then 9500
        else 3600
      end,
      2, 'King Bed', array['WiFi','AC','TV','Mini Fridge','Balcony'], 'https://picsum.photos/seed/'||h.slug||'-deluxe/900/600', 5)
    on conflict (hotel_id, room_number) do nothing;

    -- Suite
    insert into public.rooms (hotel_id, room_number, room_type, price_per_night, capacity, bed_type, amenities, image_url, total_units)
    values (h.id, '301', 'Suite',
      case h.slug
        when 'palm-cove-resort' then 11000
        when 'backwater-palm-villa' then 16000
        else 6200
      end,
      3, 'King Bed', array['WiFi','AC','TV','Mini Fridge','Balcony','Bathtub','Living Area'], 'https://picsum.photos/seed/'||h.slug||'-suite/900/600', 3)
    on conflict (hotel_id, room_number) do nothing;

    -- Family
    insert into public.rooms (hotel_id, room_number, room_type, price_per_night, capacity, bed_type, amenities, image_url, total_units)
    values (h.id, '401', 'Family',
      case h.slug
        when 'palm-cove-resort' then 9000
        when 'backwater-palm-villa' then 14000
        else 5200
      end,
      4, 'Two Queen Beds', array['WiFi','AC','TV','Mini Fridge','Sofa Bed'], 'https://picsum.photos/seed/'||h.slug||'-family/900/600', 4)
    on conflict (hotel_id, room_number) do nothing;
  end loop;
end $$;

-- =====================================================================
-- OFFERS
-- =====================================================================
insert into public.offers (code, description, discount_percent, min_amount, expiry_date, is_active)
values
  ('SUMMER20', 'Flat 20% off on stays booked this summer.', 20, 3000, current_date + interval '90 days', true),
  ('FIRSTBOOKING', '15% off for your very first LuxeStay booking.', 15, 0, current_date + interval '180 days', true),
  ('WEEKEND15', '15% off weekend getaways, minimum 2 nights.', 15, 4000, current_date + interval '60 days', true)
on conflict (code) do nothing;
