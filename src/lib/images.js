// Central catalogue of hotel / room photography. All photos are local files in
// public/images/rooms/ (cut from the reference room photos supplied for this
// project), so nothing depends on an outside site. To use more photos, drop
// them into that folder and add them to PHOTOS below.

const PHOTOS = {
  aFull: '/images/rooms/a-full.jpg',
  aCeiling: '/images/rooms/a-ceiling.jpg',
  aSeating: '/images/rooms/a-seating.jpg',
  aBed: '/images/rooms/a-bed.jpg',
  aWindow: '/images/rooms/a-window.jpg',
  bFull: '/images/rooms/b-full.jpg',
  bDesk: '/images/rooms/b-desk.jpg',
  bWindow: '/images/rooms/b-window.jpg',
  bBed: '/images/rooms/b-bed.jpg',
}

export const PHOTO_FILES = Object.values(PHOTOS)

const photo = (key) => PHOTOS[key]

// [cover, gallery 2, gallery 3] per hotel slug
const HOTEL_PHOTOS = {
  'the-alcove-residency': ['aFull', 'bBed', 'aSeating'],
  'marina-bluewater-suites': ['bWindow', 'aBed', 'bFull'],
  'golconda-grand': ['aCeiling', 'bDesk', 'aWindow'],
  'sea-link-grand-bandra': ['bFull', 'aSeating', 'bWindow'],
  'lodhi-court-residency': ['aWindow', 'bBed', 'aCeiling'],
  'palm-cove-resort': ['aBed', 'aFull', 'bWindow'],
  'backwater-palm-villa': ['aSeating', 'aCeiling', 'bBed'],
  'nilgiri-mist-cottages': ['bBed', 'aWindow', 'bDesk'],
  'cubbon-edge-business-hotel': ['bDesk', 'bFull', 'aBed'],
  'charminar-heritage-inn': ['aCeiling', 'aSeating', 'bWindow'],
}

const ROOM_POOLS = {
  Standard: ['bFull', 'bDesk', 'bBed', 'bWindow', 'bFull'],
  Deluxe: ['bBed', 'aWindow', 'bWindow', 'aFull', 'bDesk'],
  Suite: ['aFull', 'aCeiling', 'aBed', 'aSeating', 'aWindow'],
  Family: ['aSeating', 'aBed', 'aFull', 'aWindow', 'aCeiling'],
}

export function hotelPhotos(slug) {
  const keys = HOTEL_PHOTOS[slug] || ['aFull', 'bFull', 'aBed']
  return {
    cover: photo(keys[0]),
    gallery: keys.map(photo),
  }
}

export function roomPhoto(slug, roomType) {
  const pool = ROOM_POOLS[roomType] || ROOM_POOLS.Standard
  const order = Object.keys(HOTEL_PHOTOS).indexOf(slug)
  return photo(pool[(order < 0 ? 0 : order) % pool.length])
}

export const DESTINATION_PHOTOS = {
  Goa: photo('aBed'),
  Bengaluru: photo('aFull'),
  Kochi: photo('aSeating'),
  Ooty: photo('bBed'),
}

function hash(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h
}

// Plain brand-colour gradient used only if every photo request fails, so the
// UI never shows a broken-image icon.
export function placeholderSvg(seed = 'luxestay') {
  const h = hash(seed)
  const palettes = [
    ['#0F1B2B', '#233A52'],
    ['#173731', '#1F4B43'],
    ['#182B3E', '#38506B'],
    ['#0A1320', '#1F4B43'],
  ]
  const [a, b] = palettes[h % palettes.length]
  // Plain brand gradient only: no drawn picture.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/**
 * Global <img> safety net. Stage 1: swap a dead photo for another real hotel
 * photo. Stage 2: fall back to the local branded placeholder.
 */
export function installImageFallback() {
  if (typeof document === 'undefined') return
  document.addEventListener(
    'error',
    (e) => {
      const el = e.target
      if (!el || el.tagName !== 'IMG') return
      const stage = Number(el.dataset.fbStage || 0)
      const original = el.dataset.fbOrigin || el.currentSrc || el.src || ''
      if (!el.dataset.fbOrigin) el.dataset.fbOrigin = original
      if (stage >= 2 || original.startsWith('data:')) return
      if (stage === 0) {
        el.dataset.fbStage = '1'
        el.src = PHOTO_FILES[hash(original) % PHOTO_FILES.length]
      } else {
        el.dataset.fbStage = '2'
        el.src = placeholderSvg(original)
      }
    },
    true
  )
}
