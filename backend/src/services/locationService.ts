import axios from 'axios';

// ── GeoResult — structured address fields ─────────────────────────────────────
export interface GeoResult {
  city?       : string;
  area?       : string;
  street?     : string;    // "house_number road" e.g. "12 Anna Salai"
  pincode?    : string;
  state?      : string;
  country?    : string;
  fullAddress?: string;    // complete: "12 Anna Salai, Adyar, Chennai, TN 600020, India"
  displayName?: string;    // alias for fullAddress (kept for backward compat)
  shortName?  : string;    // "Chennai, Tamil Nadu, India"
}

// ── ISSUE 2: Nominatim reverse geocode (OpenStreetMap stack) ──────────────────
export const reverseGeocode = async (lat: number, lon: number): Promise<GeoResult> => {
  try {
    const { data } = await axios.get(
      // zoom=18 → street level detail
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1&zoom=18`,
      {
        headers: {
          'User-Agent'     : 'RefugeePlatform/2.0 (refugee-aid@example.com)',
          'Accept-Language': 'en-US,en',
        },
        timeout: 8000,
      }
    );

    const addr = data?.address ?? {};

    const houseNo = addr.house_number ?? '';
    const road    = addr.road ?? '';
    const street  = [houseNo, road].filter(Boolean).join(' ');
    const area    = addr.neighbourhood || addr.suburb || '';
    const city    = addr.city || addr.town || addr.village || addr.county || addr.district || '';
    const state   = addr.state || addr.state_district || '';
    const country = addr.country || '';
    const pincode = addr.postcode || '';

    const fullParts  = [street, area, city, state, pincode, country].filter(Boolean);
    const shortParts = [city, state, country].filter(Boolean);

    const fullAddress = fullParts.join(', ');
    const shortName   = shortParts.join(', ');

    return { street, area, city, state, country, pincode, fullAddress, displayName: fullAddress, shortName };
  } catch {
    return {};
  }
};

// ── Haversine formula — returns distance in km ────────────────────────────────
export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R    = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// ── ISSUE 3: Overpass API — fetches REAL nearby places from OpenStreetMap ─────
export interface OverpassPlace {
  id       : number;
  name     : string;
  type     : 'hospital' | 'shelter' | 'food' | 'support';
  amenity  : string;
  address  : string;
  latitude : number;
  longitude: number;
  phone?   : string;
  website? : string;
  distance?: number;
  mapsUrl  : string;
  directionsUrl: string;
  available: boolean;
}

// Map OSM amenity tags → our resource types
const AMENITY_TYPE_MAP: Record<string, 'hospital' | 'shelter' | 'food' | 'support'> = {
  hospital           : 'hospital',
  clinic             : 'hospital',
  doctors            : 'hospital',
  pharmacy           : 'hospital',
  social_facility    : 'shelter',
  shelter            : 'shelter',
  homeless_shelter   : 'shelter',
  refugee            : 'shelter',
  food_bank          : 'food',
  soup_kitchen       : 'food',
  restaurant         : 'food',
  cafe               : 'food',
  fast_food          : 'food',
  community_centre   : 'support',
  ngo                : 'support',
  social_centre      : 'support',
  place_of_worship   : 'support',
  police             : 'support',
  school             : 'support',
  drinking_water     : 'support',
  water_point        : 'support',
  college            : 'support',
  university         : 'support',
};

// Amenity tags to query per resource type
const TYPE_AMENITY_MAP: Record<string, string[]> = {
  hospital : ['hospital', 'clinic', 'doctors', 'pharmacy'],
  shelter  : ['social_facility', 'shelter', 'homeless_shelter', 'refugee'],
  food     : ['food_bank', 'soup_kitchen', 'restaurant', 'cafe', 'fast_food'],
  support  : ['community_centre', 'social_centre', 'ngo', 'police', 'school', 'college', 'university'],
};

// ═══════════════════════════════════════════════════════════════════════════
// Live nearby search (OpenStreetMap Overpass) — one request per search
// ═══════════════════════════════════════════════════════════════════════════
// OSM tag families to query. Most categories are `amenity` tags, but parks are
// `leisure=park` and salons are `shop=hairdresser|beauty`, so a category is a
// map of tag-key -> allowed values.
type TagSpec = Record<string, string[]>;

// Finer-grained categories used by the Find Me buttons (and a few extra
// everyday facilities). Kept separate from TYPE_AMENITY_MAP so the balanced
// "ALL" search is unaffected.
const SUBTYPE_SPECS: Record<string, TagSpec> = {
  pharmacy: { amenity: ['pharmacy'] },
  police  : { amenity: ['police'] },
  ngo     : { amenity: ['ngo', 'social_centre', 'community_centre'], office: ['ngo'] },
  park    : { leisure: ['park'] },
  salon   : { shop: ['hairdresser', 'beauty'] },
  fuel    : { amenity: ['fuel'] },
  toilets : { amenity: ['toilets'] },
  // "Basic needs": drinking water, public toilets, petrol stations, parks, salons.
  water   : {
    amenity: ['drinking_water', 'water_point', 'toilets', 'fuel'],
    leisure: ['park'],
    shop   : ['hairdresser', 'beauty'],
  },
};

// Lean spec for the all-categories search: ONE request that skips very noisy
// tags (restaurants, cafes, fast food, schools, colleges) which in a dense city
// return hundreds of elements and are what overloaded the public servers.
const ALL_SPEC: TagSpec = {
  amenity: [
    'hospital', 'clinic', 'doctors', 'pharmacy',
    'social_facility', 'shelter', 'homeless_shelter', 'refugee',
    'food_bank', 'soup_kitchen',
    'community_centre', 'social_centre', 'ngo', 'police',
  ],
};

export const SUPPORTED_NEARBY_TYPES: string[] = [
  ...Object.keys(TYPE_AMENITY_MAP),
  ...Object.keys(SUBTYPE_SPECS),
];

const resolveSpec = (type?: string): TagSpec => {
  if (type && SUBTYPE_SPECS[type]) return SUBTYPE_SPECS[type];
  if (type && TYPE_AMENITY_MAP[type]) return { amenity: TYPE_AMENITY_MAP[type] };
  return ALL_SPEC;
};

// Names to use when a facility is legitimately unnamed in OSM (water points,
// toilets...). Named-only tags (hospitals, shelters...) are still dropped when
// they have no name, exactly as before.
const FALLBACK_NAMES: Record<string, string> = {
  drinking_water: 'Drinking water point',
  water_point   : 'Water point',
  toilets       : 'Public toilet',
  fuel          : 'Petrol station',
  park          : 'Park',
  hairdresser   : 'Salon',
  beauty        : 'Beauty salon',
};

// ── Overpass mirrors ─────────────────────────────────────────────────────────
// Override with OVERPASS_ENDPOINTS="https://a/api/interpreter,https://b/..."
const DEFAULT_OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.openstreetmap.ru/api/interpreter',
];
const getEndpoints = (): string[] =>
  process.env.OVERPASS_ENDPOINTS
    ? process.env.OVERPASS_ENDPOINTS.split(',').map((e) => e.trim()).filter(Boolean)
    : DEFAULT_OVERPASS_ENDPOINTS;

// ── Time budget (kept consistent with the frontend's 40 s nearby timeout) ────
// One search has a TOTAL deadline shared by every attempt and both radius
// tiers, so retries can never run past what the browser is willing to wait.
const SEARCH_DEADLINE_MS   = 32000; // whole search (all tiers, all mirrors)
const ATTEMPT_TIMEOUT_MS   = 7000;  // one HTTP attempt to one mirror
const OVERPASS_QUERY_TIMEOUT_S = 6; // server-side [timeout:N] (< attempt timeout)
const MIN_TIME_FOR_ATTEMPT_MS  = 2500;
const MIN_TIME_FOR_WIDE_TIER_MS = 7000;

// Radius handling: the API accepts 100 m .. 10 km. Wide searches are done in
// two tiers (3 km first, then the full radius only if the first tier did not
// already yield enough results) so most searches stay light.
export const MIN_RADIUS_M = 100;
export const MAX_RADIUS_M = 10000;
const NARROW_TIER_M = 3000;

// ONE `nwr` (node+way+relation) query: one regex filter per tag key, unioned
// only when a category needs more than one tag family. `out center` gives
// way/relation results a usable lat/lon.
const buildOverpassQuery = (lat: number, lon: number, radius: number, spec: TagSpec): string => {
  const clauses = Object.entries(spec)
    .map(([key, values]) => {
      const regex = values.filter((v) => /^[a-z_]+$/.test(v)).join('|');
      return `nwr(around:${Math.round(radius)},${lat},${lon})["${key}"~"^(${regex})$"];`;
    });
  const body = clauses.length === 1 ? clauses[0] : `(${clauses.join('')});`;
  return [`[out:json][timeout:${OVERPASS_QUERY_TIMEOUT_S}];`, body, 'out center;'].join('\n');
};

const describeOverpassError = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    const body = typeof err.response?.data === 'string' ? err.response.data.slice(0, 160) : '';
    return `status=${err.response?.status ?? 'no-response'} code=${err.code ?? ''} ${err.message} ${body}`.trim();
  }
  return err instanceof Error ? err.message : String(err);
};

// ── Controlled retries (no retry storms) ─────────────────────────────────────
// - at most MAX_MIRROR_ATTEMPTS mirrors are tried per request
// - a mirror that returned 429/5xx/timeout/runtime-error is put on cooldown so
//   the NEXT searches skip it instead of hammering it again
// - small increasing delay between attempts, all inside the shared deadline
// - at most MAX_CONCURRENT_REQUESTS requests to Overpass in flight at once
const MAX_MIRROR_ATTEMPTS = 3;
const MAX_CONCURRENT_REQUESTS = 2;
const mirrorCooldownUntil = new Map<string, number>();

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let activeRequests = 0;
const waiters: Array<() => void> = [];
const acquireSlot = async (): Promise<void> => {
  if (activeRequests < MAX_CONCURRENT_REQUESTS) { activeRequests++; return; }
  await new Promise<void>((resolve) => waiters.push(resolve));
  activeRequests++;
};
const releaseSlot = (): void => {
  activeRequests--;
  const next = waiters.shift();
  if (next) next();
};

const cooldownFor = (err: unknown): number => {
  if (axios.isAxiosError(err) && err.response?.status === 429) {
    const retryAfter = parseInt(String(err.response.headers?.['retry-after'] ?? ''), 10);
    return (Number.isFinite(retryAfter) ? Math.min(retryAfter, 120) : 60) * 1000;
  }
  return 60000; // 5xx, timeouts, runtime errors, network errors
};

const pickMirrors = (): string[] => {
  const now = Date.now();
  const all = getEndpoints();
  const ready = all.filter((e) => (mirrorCooldownUntil.get(e) ?? 0) <= now);
  if (ready.length > 0) return ready.slice(0, MAX_MIRROR_ATTEMPTS);
  // Every mirror is cooling down: try only the one that recovers first.
  const soonest = [...all].sort((a, b) => (mirrorCooldownUntil.get(a) ?? 0) - (mirrorCooldownUntil.get(b) ?? 0))[0];
  return soonest ? [soonest] : [];
};

// Overpass answers HTTP 200 with a `remark` like "runtime error: Query timed
// out" and a PARTIAL (often empty) element list when a query is too heavy.
// That must be treated as a failed attempt — never as a genuine empty result.
const OVERPASS_RUNTIME_REMARK = /runtime error|timed out|out of memory|too many requests|rate.?limit/i;

const postToOverpass = async (
  query: string,
  deadline: number
): Promise<{ elements?: Array<Record<string, unknown>> }> => {
  await acquireSlot();
  try {
    let lastError: unknown;
    const mirrors = pickMirrors();
    for (let attempt = 0; attempt < mirrors.length; attempt++) {
      const endpoint = mirrors[attempt];
      if (attempt > 0) await sleep(400 * attempt); // controlled backoff between mirrors
      const remaining = deadline - Date.now();
      if (remaining < MIN_TIME_FOR_ATTEMPT_MS) {
        lastError = lastError ?? new Error('Overpass search deadline exceeded');
        break; // never retry past the shared deadline
      }
      try {
        // Overpass expects the query as a form field `data=` and rejects
        // anonymous/default clients (needs an identifying User-Agent).
        const { data } = await axios.post(endpoint, `data=${encodeURIComponent(query)}`, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
            'User-Agent': 'RefugeeAid/1.0 (college project; nearby-resources)',
          },
          timeout: Math.min(ATTEMPT_TIMEOUT_MS, remaining),
        });
        if (!data || typeof data !== 'object' || !Array.isArray((data as { elements?: unknown }).elements)) {
          throw new Error('Unexpected Overpass response (not JSON with elements)');
        }
        const remark = (data as { remark?: unknown }).remark;
        if (typeof remark === 'string' && OVERPASS_RUNTIME_REMARK.test(remark)) {
          throw new Error(`Overpass reported a runtime problem: ${remark.slice(0, 160)}`);
        }
        mirrorCooldownUntil.delete(endpoint);
        return data as { elements?: Array<Record<string, unknown>> };
      } catch (err) {
        lastError = err;
        mirrorCooldownUntil.set(endpoint, Date.now() + cooldownFor(err));
        console.error(`[Overpass] mirror failed: ${endpoint} — ${describeOverpassError(err)}`);
      }
    }
    // Only reached when every attempted mirror failed — a genuine availability
    // error, not "zero results nearby".
    throw lastError ?? new Error('All Overpass mirrors are unavailable');
  } finally {
    releaseSlot();
  }
};

// ── Cache + in-flight de-duplication ─────────────────────────────────────────
// Successful, validated live results are cached briefly (keyed by ~110 m grid
// cell, tag spec and radius) and identical simultaneous searches share one
// request. Failures (including Overpass runtime remarks) are NEVER cached.
// Distances are recomputed for every caller from THEIR exact coordinates, so a
// cached result never carries another user's distances.
const CACHE_TTL_MS = 5 * 60 * 1000;
const EMPTY_CACHE_TTL_MS = 60 * 1000;
const MAX_CACHE_ENTRIES = 200;
const resultCache = new Map<string, { at: number; ttl: number; places: OverpassPlace[] }>();
const inFlight = new Map<string, Promise<OverpassPlace[]>>();

export const clearNearbyCache = (): void => { resultCache.clear(); inFlight.clear(); mirrorCooldownUntil.clear(); };

const cacheKey = (lat: number, lon: number, radius: number, spec: TagSpec): string =>
  `${lat.toFixed(3)}|${lon.toFixed(3)}|${radius}|${JSON.stringify(spec)}`;

const parseElements = (
  elements: Array<Record<string, unknown>>,
  lat: number,
  lon: number,
  allowedTags: TagSpec
): OverpassPlace[] => {
  const places: OverpassPlace[] = [];
  const seen = new Set<string>();

  for (const el of elements) {
    const tags   = el.tags as Record<string, string> | undefined;
    const center = el.center as { lat?: number; lon?: number } | undefined;
    const elLat  = (el.lat as number | undefined) ?? center?.lat;
    const elLon  = (el.lon as number | undefined) ?? center?.lon;
    if (!tags || typeof elLat !== 'number' || typeof elLon !== 'number') continue;

    // Which requested tag matched this element (so results always belong to
    // the requested category — never silently re-labelled).
    const matchedKey = Object.keys(allowedTags).find((k) => tags[k] && allowedTags[k].includes(tags[k]));
    if (!matchedKey) continue;
    const matchedValue = tags[matchedKey];

    const name = tags.name || FALLBACK_NAMES[matchedValue];
    if (!name) continue;

    const dedupeKey = `${String(el.type)}-${String(el.id)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const addrParts = [
      tags['addr:housenumber'],
      tags['addr:street'],
      tags['addr:suburb'] || tags['addr:city'],
      tags['addr:postcode'],
    ].filter(Boolean);

    places.push({
      id           : el.id as number,
      name,
      type         : matchedKey === 'amenity' ? (AMENITY_TYPE_MAP[matchedValue] ?? 'support') : 'support',
      amenity      : matchedValue,
      address      : addrParts.length > 0 ? addrParts.join(', ') : 'Address not listed',
      latitude     : elLat,
      longitude    : elLon,
      phone        : tags.phone || tags['contact:phone'] || undefined,
      website      : tags.website || tags['contact:website'] || undefined,
      distance     : calculateDistance(lat, lon, elLat, elLon),
      mapsUrl      : `https://www.google.com/maps/search/?api=1&query=${elLat},${elLon}`,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${elLat},${elLon}`,
      available    : true,
    });
  }

  return places;
};

// Fresh distances (km) from the caller's exact coordinates, nearest first, and
// only places actually inside the radius that was searched (Overpass `around`
// is exact, but the cache is keyed by a ~110 m cell).
const withDistances = (places: OverpassPlace[], lat: number, lon: number, radiusMeters: number): OverpassPlace[] =>
  places
    .map((p) => ({ ...p, distance: calculateDistance(lat, lon, p.latitude, p.longitude) }))
    .filter((p) => (p.distance ?? 0) <= radiusMeters / 1000 + 0.15)
    .sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999));

// ── Nominatim live fallback (used when all Overpass mirrors are down) ────────
interface NominatimPlaceItem {
  osm_id?: number;
  osm_type?: string;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  category?: string;
  type?: string;
  address?: Record<string, string>;
  extratags?: Record<string, string>;
}

const buildNominatimTags = (spec: TagSpec): string[] => {
  if (spec === ALL_SPEC) {
    return ['hospital', 'clinic', 'shelter', 'food_bank', 'restaurant', 'community_centre', 'police'];
  }
  const tags: string[] = [];
  for (const values of Object.values(spec)) {
    for (const v of values) {
      if (!tags.includes(v)) tags.push(v);
    }
  }
  return tags.slice(0, 5);
};

const searchNominatimPlaces = async (
  lat: number,
  lon: number,
  radius: number,
  spec: TagSpec,
  deadline: number
): Promise<OverpassPlace[]> => {
  const latDelta = radius / 111320;
  const lonDelta = radius / (111320 * Math.max(0.1, Math.cos((lat * Math.PI) / 180)));
  const viewbox = `${(lon - lonDelta).toFixed(5)},${(lat + latDelta).toFixed(5)},${(lon + lonDelta).toFixed(5)},${(lat - latDelta).toFixed(5)}`;

  const tags = buildNominatimTags(spec);
  const allowedCategories = new Set(
    spec === ALL_SPEC ? ['amenity'] : Object.keys(spec).map((k) => (k === 'office' ? 'office' : k))
  );
  // Keep `restaurant` map-able to food when ALL_SPEC falls back to Nominatim.
  const allowedValues = new Set(
    spec === ALL_SPEC
      ? [...ALL_SPEC.amenity, 'restaurant']
      : Object.values(spec).flat()
  );

  const places: OverpassPlace[] = [];
  const seen = new Set<string>();
  let successfulQueries = 0;
  let lastError: unknown;

  for (let i = 0; i < tags.length; i++) {
    const remaining = deadline - Date.now();
    if (remaining < 1500) break;
    if (i > 0) await sleep(200);

    const tag = tags[i];
    try {
      const { data } = await axios.get<NominatimPlaceItem[]>(
        'https://nominatim.openstreetmap.org/search',
        {
          params: {
            q: `[${tag}]`,
            format: 'jsonv2',
            addressdetails: 1,
            extratags: 1,
            bounded: 1,
            viewbox,
            limit: 8,
          },
          headers: {
            'User-Agent': 'RefugeeAid/1.0 (college project; nearby-resources)',
            'Accept-Language': 'en-US,en',
          },
          timeout: Math.min(6000, remaining),
        }
      );
      successfulQueries++;
      if (!Array.isArray(data)) continue;

      for (const item of data) {
        const elLat = Number(item.lat);
        const elLon = Number(item.lon);
        const itemCat = item.category || '';
        const itemType = item.type || '';
        if (!Number.isFinite(elLat) || !Number.isFinite(elLon)) continue;
        if (!allowedCategories.has(itemCat) || !allowedValues.has(itemType)) continue;

        const name = item.name || FALLBACK_NAMES[itemType];
        if (!name) continue;

        const dedupeKey = `${item.osm_type || 'osm'}-${item.osm_id || `${elLat},${elLon}`}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const dist = calculateDistance(lat, lon, elLat, elLon);
        if (dist > radius / 1000 + 0.15) continue;

        const addr = item.address || {};
        const addrParts = [
          [addr.house_number, addr.road].filter(Boolean).join(' '),
          addr.suburb || addr.neighbourhood || addr.city || addr.town,
          addr.postcode,
        ].filter(Boolean);

        places.push({
          id: item.osm_id ?? Math.round(elLat * 1e5),
          name,
          type: itemCat === 'amenity' ? (AMENITY_TYPE_MAP[itemType] ?? 'support') : 'support',
          amenity: itemType,
          address: addrParts.length > 0 ? addrParts.join(', ') : (item.display_name || 'Address not listed'),
          latitude: elLat,
          longitude: elLon,
          phone: item.extratags?.phone || item.extratags?.['contact:phone'] || undefined,
          website: item.extratags?.website || item.extratags?.['contact:website'] || undefined,
          distance: dist,
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${elLat},${elLon}`,
          directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${elLat},${elLon}`,
          available: true,
        });
      }
    } catch (err) {
      lastError = err;
      console.error(`[Nominatim] fallback query [${tag}] failed:`, (err as Error).message);
    }
  }

  if (successfulQueries === 0) {
    throw lastError ?? new Error('Nominatim fallback unavailable');
  }
  return places;
};

const searchWithSpec = async (
  lat: number,
  lon: number,
  radius: number,
  spec: TagSpec,
  deadline: number
): Promise<OverpassPlace[]> => {
  const key = cacheKey(lat, lon, radius, spec);

  const cached = resultCache.get(key);
  if (cached && Date.now() - cached.at < cached.ttl) return withDistances(cached.places, lat, lon, radius);

  let pending = inFlight.get(key);
  if (!pending) {
    pending = (async () => {
      let places: OverpassPlace[];
      try {
        const data = await postToOverpass(buildOverpassQuery(lat, lon, radius, spec), deadline);
        places = parseElements(data.elements ?? [], lat, lon, spec);
      } catch (overpassErr) {
        console.warn('[Resources] Overpass unavailable, falling back to Nominatim:', (overpassErr as Error).message);
        places = await searchNominatimPlaces(lat, lon, radius, spec, deadline);
      }
      if (resultCache.size >= MAX_CACHE_ENTRIES) {
        const oldest = resultCache.keys().next().value;
        if (oldest !== undefined) resultCache.delete(oldest);
      }
      resultCache.set(key, { at: Date.now(), ttl: places.length > 0 ? CACHE_TTL_MS : EMPTY_CACHE_TTL_MS, places });
      return places;
    })().finally(() => { inFlight.delete(key); });
    inFlight.set(key, pending);
  }
  return withDistances(await pending, lat, lon, radius);
};

export interface NearbySearchOutcome {
  places: OverpassPlace[];
  radiusMeters: number;  // radius that was actually searched to produce `places`
  partial: boolean;      // true if the wider tier failed and only the narrow tier's results are returned
}

// Single entry point. `type` undefined => lean all-categories search, split
// per category (hospital/shelter/food/support) so none crowds out the others.
// Throws ONLY when no usable live data could be obtained (provider outage) — a
// successful search with zero matches resolves with `places: []`.
export const searchNearbyPlaces = async (
  lat: number,
  lon: number,
  type: string | undefined,
  radiusMeters: number,
  opts: { want: number; perCategoryLimit?: number }
): Promise<NearbySearchOutcome> => {
  const radius = Math.min(MAX_RADIUS_M, Math.max(MIN_RADIUS_M, Math.round(radiusMeters)));
  const spec = resolveSpec(type);
  const deadline = Date.now() + SEARCH_DEADLINE_MS;

  const finalize = (places: OverpassPlace[]): OverpassPlace[] => {
    if (type || !opts.perCategoryLimit) return places;
    const counts: Record<string, number> = {};
    return places.filter((p) => {
      counts[p.type] = (counts[p.type] ?? 0) + 1;
      return counts[p.type] <= (opts.perCategoryLimit as number);
    });
  };

  const tiers = radius > NARROW_TIER_M ? [NARROW_TIER_M, radius] : [radius];
  let narrow: OverpassPlace[] = [];

  for (let i = 0; i < tiers.length; i++) {
    const isLast = i === tiers.length - 1;
    if (i > 0 && deadline - Date.now() < MIN_TIME_FOR_WIDE_TIER_MS) {
      // not enough time left to safely widen the search
      return { places: finalize(narrow), radiusMeters: tiers[i - 1], partial: true };
    }
    try {
      const found = finalize(await searchWithSpec(lat, lon, tiers[i], spec, deadline));
      if (isLast || found.length >= opts.want) {
        return { places: found, radiusMeters: tiers[i], partial: false };
      }
      narrow = found; // fewer than wanted — widen to the full radius
    } catch (err) {
      if (i > 0) return { places: finalize(narrow), radiusMeters: tiers[i - 1], partial: true };
      throw err; // the first tier failing is a real outage
    }
  }
  return { places: narrow, radiusMeters: radius, partial: false };
};

// ── Backwards-compatible wrappers (used by chat grounding, tests, etc.) ──────
export const fetchNearbyFromOverpass = async (
  lat: number,
  lon: number,
  type?: string,
  radiusMeters = 3000
): Promise<OverpassPlace[]> =>
  (await searchNearbyPlaces(lat, lon, type, radiusMeters, { want: 10 })).places;

export const fetchNearbyBalanced = async (
  lat: number,
  lon: number,
  radiusMeters = 3000,
  perCategoryLimit = 5
): Promise<OverpassPlace[]> =>
  (await searchNearbyPlaces(lat, lon, undefined, radiusMeters, {
    want: perCategoryLimit * 4,
    perCategoryLimit,
  })).places;
