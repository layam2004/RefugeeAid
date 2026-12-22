import axios from 'axios';

// ── Google Maps Platform — Resources "Find Me" feature ──────────────────────
// Deliberately kept separate from services/locationService.ts (which powers
// the existing OSM/Overpass-based Resources flow and the AI need-recommender)
// and from the SOS system entirely. This file is ONLY used by the Resources
// "Find Me" button flow. The API key is read from the environment and never
// sent to the frontend.
const GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';

export const isGoogleMapsConfigured = (): boolean => !!GOOGLE_API_KEY;

export interface GooglePlaceResult {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number; // km — computed by the caller using calculateDistance
  phone?: string;
  openNow?: boolean;
  rating?: number;
  mapsUrl: string;
  directionsUrl: string;
  category: string;
}

// Several requested categories (shelter, food, water, NGO) have no precise
// Google Places "type" enum, so Places API (New) Text Search — which accepts
// a free-text query plus a location bias circle — is used uniformly for
// every category rather than mixing Nearby Search types + Text Search.
export const CATEGORY_QUERIES: Record<string, string> = {
  shelter : 'homeless shelter OR refugee shelter OR emergency housing',
  hospital: 'hospital',
  food    : 'food bank OR community kitchen OR food assistance',
  pharmacy: 'pharmacy',
  police  : 'police station',
  water   : 'drinking water OR water point',
  ngo     : 'NGO OR humanitarian organization OR refugee support center',
};

export const VALID_CATEGORIES = Object.keys(CATEGORY_QUERIES);

// ── Google Maps Geocoding API — reverse geocode (coordinates -> address) ────
export const reverseGeocodeGoogle = async (lat: number, lon: number): Promise<string | null> => {
  if (!GOOGLE_API_KEY) throw new Error('GOOGLE_MAPS_API_KEY is not configured');

  const { data } = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
    params: { latlng: `${lat},${lon}`, key: GOOGLE_API_KEY },
    timeout: 10000,
  });

  if (data.status !== 'OK' || !Array.isArray(data.results) || data.results.length === 0) {
    return null;
  }
  return data.results[0].formatted_address as string;
};

interface GooglePlacesTextSearchResponse {
  places?: Array<{
    id: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude: number; longitude: number };
    nationalPhoneNumber?: string;
    internationalPhoneNumber?: string;
    rating?: number;
    regularOpeningHours?: { openNow?: boolean };
    googleMapsUri?: string;
  }>;
}

// ── Google Places API (New) — searchText, biased to a radius around the user ─
export const searchNearbyGooglePlaces = async (
  lat: number,
  lon: number,
  category: string,
  radiusMeters = 5000
): Promise<GooglePlaceResult[]> => {
  if (!GOOGLE_API_KEY) throw new Error('GOOGLE_MAPS_API_KEY is not configured');

  const query = CATEGORY_QUERIES[category] || category;

  const { data } = await axios.post<GooglePlacesTextSearchResponse>(
    'https://places.googleapis.com/v1/places:searchText',
    {
      textQuery: query,
      locationBias: {
        circle: {
          center: { latitude: lat, longitude: lon },
          radius: Math.min(radiusMeters, 50000), // Google's max for circle bias
        },
      },
      maxResultCount: 15,
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_API_KEY,
        'X-Goog-FieldMask': [
          'places.id',
          'places.displayName',
          'places.formattedAddress',
          'places.location',
          'places.nationalPhoneNumber',
          'places.internationalPhoneNumber',
          'places.rating',
          'places.regularOpeningHours.openNow',
          'places.googleMapsUri',
        ].join(','),
      },
      timeout: 12000,
    }
  );

  const places = data.places ?? [];

  return places
    .filter((p) => typeof p.location?.latitude === 'number' && typeof p.location?.longitude === 'number')
    .map((p) => ({
      id: p.id,
      name: p.displayName?.text || 'Unnamed place',
      address: p.formattedAddress || 'Address not listed',
      latitude: p.location!.latitude,
      longitude: p.location!.longitude,
      phone: p.nationalPhoneNumber || p.internationalPhoneNumber || undefined,
      openNow: p.regularOpeningHours?.openNow,
      rating: p.rating,
      mapsUrl: p.googleMapsUri || `https://www.google.com/maps/search/?api=1&query=${p.location!.latitude},${p.location!.longitude}`,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&origin=${lat},${lon}&destination=${p.location!.latitude},${p.location!.longitude}`,
      category,
    }));
};
