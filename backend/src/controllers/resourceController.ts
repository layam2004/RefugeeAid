import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Resource from '../models/Resource';
import { calculateDistance, searchNearbyPlaces, NearbySearchOutcome, SUPPORTED_NEARBY_TYPES, MIN_RADIUS_M, MAX_RADIUS_M } from '../services/locationService';
import { analyzeNeed, rankResourcesForNeed, RecommendableResource } from '../ml/resourceRecommender';
import {
  reverseGeocodeGoogle,
  searchNearbyGooglePlaces,
  isGoogleMapsConfigured,
  VALID_CATEGORIES,
} from '../services/googleMapsService';

interface ResourceWithExtras {
  [key: string]: unknown;
  distance?    : number;
  mapsUrl?     : string;
  directionsUrl?: string;
}

const attachMapsUrls = (obj: ResourceWithExtras): ResourceWithExtras => ({
  ...obj,
  mapsUrl      : `https://www.google.com/maps/search/?api=1&query=${obj.latitude},${obj.longitude}`,
  directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${obj.latitude},${obj.longitude}`,
});

// ── GET /api/resources?lat=&lon=&type=&limit= ──────────────────────────────
export const getResources = async (req: Request, res: Response): Promise<void> => {
  try {
    const latRaw   = (req.query.lat ?? req.query.latitude)                   as string | undefined;
    const lonRaw   = (req.query.lon ?? req.query.lng ?? req.query.longitude) as string | undefined;
    const typeRaw  = req.query.type                                           as string | undefined;
    const limitRaw = req.query.limit                                          as string | undefined;

    const query: Record<string, unknown> = { available: true };
    if (typeRaw) query.type = typeRaw;

    if (latRaw && lonRaw) {
      const userLat = parseFloat(latRaw);
      const userLon = parseFloat(lonRaw);

      if (!isNaN(userLat) && !isNaN(userLon)) {
        const limit = limitRaw ? parseInt(limitRaw, 10) : 10;

        // Use MongoDB $near for geospatial sort — 10 km radius
        const geoQuery = {
          ...query,
          location: {
            $near: {
              $geometry  : { type: 'Point', coordinates: [userLon, userLat] },
              $maxDistance: 10000, // 10 km
            },
          },
        };

        try {
          const resources = await Resource.find(geoQuery).limit(limit);
          const results: ResourceWithExtras[] = resources.map(r =>
            attachMapsUrls({
              ...(r.toObject() as unknown as ResourceWithExtras),
              distance: calculateDistance(userLat, userLon, r.latitude, r.longitude),
            })
          );
          res.json(results);
          return;
        } catch {
          // 2dsphere index may not be ready — fall back to Haversine sort
          const dbResources = await Resource.find(query);
          const sorted: ResourceWithExtras[] = dbResources
            .map(r => attachMapsUrls({
              ...(r.toObject() as unknown as ResourceWithExtras),
              distance: calculateDistance(userLat, userLon, r.latitude, r.longitude),
            }))
            .filter(r => (r.distance as number) <= 10)
            .sort((a, b) => (a.distance as number) - (b.distance as number))
            .slice(0, limit);
          res.json(sorted);
          return;
        }
      }
    }

    const dbResources = await Resource.find(query);
    res.json(dbResources.map(r => attachMapsUrls(r.toObject() as unknown as ResourceWithExtras)));
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch resources', error });
  }
};

// ── GET /api/resources/nearby?lat=&lng=&type=&limit=&radius=&need= ────────
// `limit` = max NUMBER of results (1-20). `radius` = search radius in METRES
// (100-10000, default 10000). They are independent.
// `need` is optional and additive: when provided, the free-text description
// is run through the trained AI classifier (same model used for SOS — see
// backend/src/ml) to predict a need category + urgency, and results are
// ranked by a real AI-based recommendation score instead of distance alone.
//   - Without `need` the response body is an ARRAY of resources.
//   - With `need` it is an OBJECT { analysis, results }.
// Response headers describe how complete the search was:
//   X-Search-Source        live | live+database | database
//   X-Search-Radius-Meters radius that was actually searched
//   X-Search-Partial       "true" when live data was unavailable/incomplete
const DB_TYPE_FOR_REQUEST: Record<string, string> = {
  // The seeded Resource collection only has hospital/shelter/food/support
  // (+ NGOs under "support"). Categories with no genuine DB equivalent
  // (pharmacy, police, parks, petrol...) are NOT mapped onto a different
  // category — they simply have no database fallback.
  hospital: 'hospital', shelter: 'shelter', food: 'food', support: 'support', ngo: 'support',
};

const normalizeName = (n: unknown): string => String(n ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Same place = same (normalized) name AND within 100 m. Distinct places that
// merely share a name, or sit close together with different names, are kept.
const isSamePlace = (a: ResourceWithExtras, b: ResourceWithExtras): boolean => {
  const na = normalizeName(a.name), nb = normalizeName(b.name);
  if (!na || !nb || (na !== nb && !na.includes(nb) && !nb.includes(na))) return false;
  return calculateDistance(Number(a.latitude), Number(a.longitude), Number(b.latitude), Number(b.longitude)) < 0.1;
};

const parseBoundedNumber = (
  raw: unknown, def: number, min: number, max: number, label: string
): { value: number; error?: string } => {
  if (raw === undefined || raw === null || raw === '') return { value: def };
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return { value: def, error: `${label} must be a positive number` };
  return { value: Math.min(max, Math.max(min, Math.round(n))) }; // too small/large is clamped to the allowed range
};

// Genuine database records only. `failed` distinguishes a database ERROR from
// a database that simply has no matching records.
const queryDatabaseFallback = async (
  lat: number, lon: number, radiusMeters: number, dbType: string | undefined, limit: number
): Promise<{ results: ResourceWithExtras[]; failed: boolean }> => {
  const dbQuery: Record<string, unknown> = { available: true };
  if (dbType) dbQuery.type = dbType;
  const toExtras = (r: { toObject: () => unknown; latitude: number; longitude: number }): ResourceWithExtras =>
    attachMapsUrls({
      ...(r.toObject() as ResourceWithExtras),
      distance: calculateDistance(lat, lon, r.latitude, r.longitude),
      source: 'RefugeeAid database',
    });
  try {
    const resources = await Resource.find({
      ...dbQuery,
      location: { $near: { $geometry: { type: 'Point', coordinates: [lon, lat] }, $maxDistance: radiusMeters } },
    }).limit(limit);
    return { results: resources.map(toExtras), failed: false };
  } catch {
    try {
      // 2dsphere not ready — Haversine fallback, still respects the radius
      console.log('[Resources] $near unavailable — using Haversine fallback');
      const resources = await Resource.find(dbQuery);
      return {
        results: resources.map(toExtras)
          .filter((r) => (r.distance as number) <= radiusMeters / 1000)
          .sort((a, b) => (a.distance as number) - (b.distance as number))
          .slice(0, limit),
        failed: false,
      };
    } catch (err) {
      console.error('[Resources] database fallback failed:', (err as Error).message);
      return { results: [], failed: true };
    }
  }
};

export const getNearbyResources = async (req: Request, res: Response): Promise<void> => {
  try {
    const typeRaw = req.query.type as string | undefined;
    const needRaw = req.query.need as string | undefined;

    const latRaw = req.query.lat ?? req.query.latitude;
    const lonRaw = req.query.lng ?? req.query.lon ?? req.query.longitude;
    if (latRaw === undefined || lonRaw === undefined || latRaw === '' || lonRaw === '') {
      res.status(400).json({ message: 'lat and lng are required query parameters' });
      return;
    }
    const userLat = Number(latRaw);
    const userLon = Number(lonRaw);
    if (!Number.isFinite(userLat) || !Number.isFinite(userLon)) {
      res.status(400).json({ message: 'lat and lng must be valid numbers' });
      return;
    }
    if (userLat < -90 || userLat > 90 || userLon < -180 || userLon > 180) {
      res.status(400).json({ message: 'Coordinates out of valid range' });
      return;
    }

    // Unknown categories used to silently fall through to the heaviest
    // "everything" query — reject them instead.
    if (typeRaw && !SUPPORTED_NEARBY_TYPES.includes(typeRaw)) {
      res.status(400).json({ message: `type must be one of: ${SUPPORTED_NEARBY_TYPES.join(', ')}` });
      return;
    }

    const limitParsed  = parseBoundedNumber(req.query.limit, 10, 1, 20, 'limit');
    const radiusParsed = parseBoundedNumber(req.query.radius, MAX_RADIUS_M, MIN_RADIUS_M, MAX_RADIUS_M, 'radius');
    if (limitParsed.error || radiusParsed.error) {
      res.status(400).json({ message: limitParsed.error || radiusParsed.error });
      return;
    }
    const limit = limitParsed.value;
    const radius = radiusParsed.value;

    const need = needRaw && needRaw.trim() ? needRaw.trim().slice(0, 500) : undefined;

    // When the user described a need, search across ALL categories (not just
    // one) so the AI ranking below has real cross-category options to weigh
    // — an explicit `type` filter is still respected if given alongside `need`.
    const wantPerCategory = Math.max(3, Math.ceil((need ? 20 : limit) / 4));

    // ── 1. Live OpenStreetMap data ───────────────────────────────────────
    let live: NearbySearchOutcome | null = null;
    let liveFailed = false;
    try {
      live = await searchNearbyPlaces(userLat, userLon, typeRaw, radius, {
        want: limit,
        perCategoryLimit: typeRaw ? undefined : wantPerCategory,
      });
    } catch (err) {
      // Genuine provider outage — NOT the same as "no resources nearby".
      liveFailed = true;
      console.error('[Resources] live search failed:', (err as Error).message);
    }
    const livePlaces = (live?.places ?? []).map((p) => ({ ...p, source: 'OpenStreetMap' })) as unknown as ResourceWithExtras[];
    const liveIncomplete = liveFailed || !!live?.partial;

    // ── 2. MongoDB: only genuine records of the SAME category ────────────
    // Used when live data is missing, incomplete, or below the requested
    // count (a few live hits do not prove the area has nothing else).
    const skipDb = !!typeRaw && !DB_TYPE_FOR_REQUEST[typeRaw];
    let dbResults: ResourceWithExtras[] = [];
    let dbFailed = false;
    if (!skipDb && (liveIncomplete || livePlaces.length < limit)) {
      const db = await queryDatabaseFallback(userLat, userLon, radius, typeRaw ? DB_TYPE_FOR_REQUEST[typeRaw] : undefined, limit);
      dbResults = db.results;
      dbFailed = db.failed;
    }

    // ── 3. Merge (live first), de-duplicate, nearest first ───────────────
    const merged: ResourceWithExtras[] = [...livePlaces];
    for (const d of dbResults) {
      if (!merged.some((m) => isSamePlace(m, d))) merged.push(d);
    }
    merged.sort((a, b) => (a.distance as number) - (b.distance as number));
    const results = merged.slice(0, limit);

    // A provider outage with nothing valid to show is a service ERROR, never
    // presented as "no resources found".
    if (results.length === 0 && liveFailed) {
      res.status(503).json({
        message: dbFailed
          ? 'Nearby search is temporarily unavailable (map service and database could not be reached). Please try again shortly.'
          : 'The free map-data service is busy or unreachable right now (rate-limited or timing out). Please wait a minute and try again.',
      });
      return;
    }

    const usedLive = livePlaces.length > 0 && results.some((r) => r.source === 'OpenStreetMap');
    const usedDb = results.some((r) => r.source === 'RefugeeAid database');
    res.setHeader('X-Search-Source', usedLive && usedDb ? 'live+database' : usedDb ? 'database' : 'live');
    res.setHeader('X-Search-Radius-Meters', String(live ? live.radiusMeters : radius));
    res.setHeader('X-Search-Partial', liveIncomplete ? 'true' : 'false');

    if (need) {
      const analysis = analyzeNeed(need);
      const ranked = rankResourcesForNeed(need, analysis, results as unknown as RecommendableResource[]);
      res.json({ analysis, results: ranked });
      return;
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch nearby resources' });
  }
};

export const createResource = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const body = req.body;
    // Auto-build GeoJSON location from lat/lng if not provided
    if (body.latitude && body.longitude && !body.location) {
      body.location = {
        type       : 'Point',
        coordinates: [body.longitude, body.latitude], // [lng, lat]
      };
    }
    const resource = await Resource.create(body);
    res.status(201).json(resource);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create resource', error });
  }
};

export const updateResource = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const body = req.body;
    if (body.latitude && body.longitude) {
      body.location = {
        type       : 'Point',
        coordinates: [body.longitude, body.latitude],
      };
    }
    const resource = await Resource.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!resource) { res.status(404).json({ message: 'Resource not found' }); return; }
    res.json(resource);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update resource', error });
  }
};

export const deleteResource = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ message: 'Resource deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete resource', error });
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// "Find Me" — Google Maps Platform feature (Resources section)
// ═══════════════════════════════════════════════════════════════════════════
// Completely independent of the SOS system and of the existing OSM/Overpass
// -based "Find Near Me" flow above. Used only by the Resources page's
// dedicated "Find Me" button. Coordinates are used only internally — the
// frontend must display the returned human-readable address, never raw
// lat/lng.

// ── GET /api/resources/geocode?lat=&lng= ────────────────────────────────────
export const reverseGeocodeResource = async (req: Request, res: Response): Promise<void> => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);

    if (isNaN(lat) || isNaN(lng)) {
      res.status(400).json({ message: 'lat and lng must be valid numbers' });
      return;
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ message: 'Coordinates out of valid range' });
      return;
    }
    if (!isGoogleMapsConfigured()) {
      res.status(503).json({ message: 'Address lookup is not configured on the server (missing GOOGLE_MAPS_API_KEY).' });
      return;
    }

    const address = await reverseGeocodeGoogle(lat, lng);
    if (!address) {
      res.status(404).json({ message: 'Could not determine an address for this location.' });
      return;
    }

    res.json({ address });
  } catch (error) {
    res.status(502).json({ message: 'Address lookup failed. Please try again.', error: (error as Error).message });
  }
};

// ── GET /api/resources/nearby-google?lat=&lng=&category=&radius= ──────────
export const searchNearbyGoogleResources = async (req: Request, res: Response): Promise<void> => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    const category = ((req.query.category as string) || '').toLowerCase();
    const radiusRaw = req.query.radius as string | undefined;

    if (isNaN(lat) || isNaN(lng)) {
      res.status(400).json({ message: 'lat and lng must be valid numbers' });
      return;
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ message: 'Coordinates out of valid range' });
      return;
    }
    if (!VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ message: `category must be one of: ${VALID_CATEGORIES.join(', ')}` });
      return;
    }
    if (!isGoogleMapsConfigured()) {
      res.status(503).json({ message: 'Nearby resource search is not configured on the server (missing GOOGLE_MAPS_API_KEY).' });
      return;
    }

    const radius = radiusRaw ? Math.min(parseInt(radiusRaw, 10), 5000) : 5000; // cap at 5 km per spec

    const places = await searchNearbyGooglePlaces(lat, lng, category, radius);

    const withDistance = places
      .map((p) => ({ ...p, distance: calculateDistance(lat, lng, p.latitude, p.longitude) }))
      .sort((a, b) => (a.distance ?? 999) - (b.distance ?? 999));

    res.json(withDistance);
  } catch (error) {
    res.status(502).json({ message: 'Nearby resource search failed. Please try again.', error: (error as Error).message });
  }
};

// ── Seed — populates GeoJSON location field alongside lat/lng ─────────────
export const seedResources = async (): Promise<void> => {
  const count = await Resource.countDocuments();
  if (count > 0) return;

  const make = (
    name: string, type: 'hospital'|'shelter'|'food'|'support',
    address: string, lat: number, lon: number,
    phone: string, description: string
  ) => ({
    name, type, address, latitude: lat, longitude: lon,
    phone, description, available: true,
    location: { type: 'Point' as const, coordinates: [lon, lat] as [number, number] },
  });

  await Resource.insertMany([
    make('NYC General Hospital',        'hospital','525 E 68th St, New York, NY',              40.7651, -73.9545, '+1-212-746-5454',   '24/7 Emergency care, multilingual staff'),
    make('Manhattan Refugee Shelter',   'shelter', '132 W 31st St, New York, NY',              40.7488, -73.9942, '+1-212-563-3000',   'Free temporary shelter for displaced persons'),
    make('NYC Food Bank',               'food',    '39 Broadway, New York, NY',                40.7063, -74.0135, '+1-212-566-7855',   'Free meals daily 7AM-7PM'),
    make('Immigrant Support Center NY', 'support', '275 7th Ave, New York, NY',                40.7459, -73.9934, '+1-212-627-2227',   'Legal aid, counseling, documentation'),
    make('Royal London Hospital',       'hospital','Whitechapel Rd, London E1 1BB',            51.5183,  -0.0605, '+44-20-7377-7000',  '24/7 A&E, interpreter services available'),
    make('London Refugee Shelter',      'shelter', '96 Leonard St, London EC2A 4RH',           51.5246,  -0.0820, '+44-20-7247-5470',  'Emergency accommodation for asylum seekers'),
    make('London Food Bank',            'food',    '148 Cambridge Heath Rd, London E1 5QJ',    51.5261,  -0.0525, '+44-20-7790-4281',  'Free food parcels and meals'),
    make('Refugee Council London',      'support', 'Albert Embankment, London SE1 7TP',        51.4923,  -0.1186, '+44-20-7346-6700',  'Asylum legal support and integration services'),
    make('Govt General Hospital Chennai','hospital','Park Town, Chennai, TN 600003',           13.0836,  80.2824, '+91-44-2530-5100',  '24/7 emergency care, free treatment'),
    make('Chennai Refugee Aid Center',  'shelter', 'Royapuram, Chennai, TN 600013',            13.1125,  80.2925, '+91-44-2595-1234',  'Temporary shelter and basic facilities'),
    make('Chennai Food Distribution',   'food',    'Perambur, Chennai, TN 600011',             13.1196,  80.2503, '+91-44-2621-5678',  'Free meals and ration kits daily'),
    make('UNHCR Chennai Office',        'support', 'Nungambakkam, Chennai, TN 600034',         13.0604,  80.2432, '+91-44-2826-9999',  'Refugee registration and legal support'),
    make('Charité Hospital Berlin',     'hospital','Charitéplatz 1, 10117 Berlin',             52.5254,  13.3762, '+49-30-450-50',     '24/7 emergency, translation services'),
    make('Berlin Refugee Shelter',      'shelter', 'Turmstraße 21, 10559 Berlin',              52.5284,  13.3369, '+49-30-9018-0',     'State-run emergency accommodation'),
    make('Berliner Tafel Food Bank',    'food',    'Klotzstraße 6, 12167 Berlin',              52.4574,  13.3252, '+49-30-762-30-762', 'Free food distribution Tue & Thu'),
    make('Caritas Berlin Support',      'support', 'Reinhardtstraße 18, 10117 Berlin',         52.5241,  13.3906, '+49-30-284-470',    'Counseling, legal aid, job placement'),
    make('Hôpital Lariboisière',        'hospital','2 Rue Ambroise Paré, 75010 Paris',        48.8793,   2.3573, '+33-1-49-95-65-65', '24/7 urgences, multilingual staff'),
    make('Paris Refugee Center',        'shelter', '21 Rue des Reculettes, 75013 Paris',       48.8297,   2.3572, '+33-1-45-86-98-00', 'Emergency housing for asylum seekers'),
    make('Restos du Cœur Paris',        'food',    "74 Rue d'Aubervilliers, 75019 Paris",      48.8882,   2.3688, '+33-1-53-32-23-23', 'Free hot meals and groceries'),
    make("France Terre d'Asile",        'support', '24 Rue Marc Séguin, 75018 Paris',          48.8953,   2.3545, '+33-1-53-04-39-99', 'Asylum procedures and legal guidance'),
    make('KEM Hospital Mumbai',         'hospital','Acharya Donde Marg, Parel, Mumbai 400012',19.0033,  72.8406, '+91-22-2413-6051',  '24/7 emergency, government hospital'),
    make('Mumbai Shelter Home',         'shelter', 'Dharavi, Mumbai 400017',                   19.0416,  72.8542, '+91-22-2407-8900',  'Temporary accommodation for displaced persons'),
    make('Mumbai Food Kitchen',         'food',    'CST Road, Kurla, Mumbai 400070',           19.0728,  72.8826, '+91-22-2654-3210',  'Free meals 3 times daily'),
    make('UNHCR Mumbai Support',        'support', 'Bandra Kurla Complex, Mumbai 400051',      19.0596,  72.8659, '+91-22-2659-4444',  'Refugee registration and legal aid'),
  ]);
  console.log('Resources seeded with GeoJSON location fields');
};
