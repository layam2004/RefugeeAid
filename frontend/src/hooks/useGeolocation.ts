import { useState, useCallback } from 'react';
import { locationAPI } from '../services/api';

export interface GeoState {
  latitude    : number | null;
  longitude   : number | null;
  accuracy    : number | null;
  city        : string | null;
  area        : string | null;
  street      : string | null;
  pincode     : string | null;
  state       : string | null;
  country     : string | null;
  fullAddress : string | null;   // "12, Anna Salai, Adyar, Chennai, Tamil Nadu 600020, India"
  displayName : string | null;   // same — alias kept for backward compat
  shortName   : string | null;   // "Chennai, Tamil Nadu, India"
  error       : string | null;
  loading     : boolean;
}

interface NominatimAddress {
  road?          : string;
  house_number?  : string;
  neighbourhood? : string;
  suburb?        : string;
  village?       : string;
  town?          : string;
  city?          : string;
  county?        : string;
  district?      : string;
  state_district?: string;
  state?         : string;
  postcode?      : string;
  country?       : string;
}

// ── Client-side Nominatim reverse-geocode (used when user is not logged in) ─
export const nominatimReverseGeocode = async (lat: number, lon: number): Promise<
  Omit<GeoState, 'latitude' | 'longitude' | 'accuracy' | 'error' | 'loading'>
> => {
  const empty = {
    city: null, area: null, street: null, pincode: null,
    state: null, country: null, fullAddress: null, displayName: null, shortName: null,
  };
  try {
    const resp = await fetch(
      // ISSUE 2: Nominatim reverse geocode with zoom=18 for street-level detail
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1&zoom=18`,
      { headers: { 'Accept-Language': 'en-US,en' }, signal: AbortSignal.timeout(8000) }
    );
    if (!resp.ok) return empty;
    const data = await resp.json();
    const addr: NominatimAddress = data?.address ?? {};

    const houseNo = addr.house_number ?? '';
    const street  = addr.road ?? '';
    const area    = addr.neighbourhood || addr.suburb || '';
    const city    = addr.city || addr.town || addr.village || addr.county || addr.district || '';
    const state   = addr.state || addr.state_district || '';
    const country = addr.country || '';
    const pincode = addr.postcode || '';

    // Build full human-readable address (street-level)
    const streetLine  = [houseNo, street].filter(Boolean).join(' ');
    const fullParts   = [streetLine, area, city, state, pincode, country].filter(Boolean);
    const displayParts = [area, city, state, pincode, country].filter(Boolean);
    const shortParts   = [city, state, country].filter(Boolean);

    return {
      city,
      area,
      street: streetLine || null,
      pincode,
      state,
      country,
      fullAddress : fullParts.join(', ')   || null,
      displayName : displayParts.join(', ') || null,
      shortName   : shortParts.join(', ')   || null,
    };
  } catch {
    return empty;
  }
};

// ── Hook ──────────────────────────────────────────────────────────────────────
export const useGeolocation = () => {
  const [geoState, setGeoState] = useState<GeoState>({
    latitude: null, longitude: null, accuracy: null,
    city: null, area: null, street: null, pincode: null,
    state: null, country: null,
    fullAddress: null, displayName: null, shortName: null,
    error: null, loading: false,
  });

  const getLocation = useCallback((): Promise<{ latitude: number; longitude: number }> => {
    setGeoState(s => ({ ...s, loading: true, error: null }));

    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        setGeoState(s => ({ ...s, loading: false, error: 'Geolocation not supported by your browser' }));
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          const { latitude, longitude, accuracy } = coords;

          // Guard: make sure we actually have valid numbers
          if (typeof latitude !== 'number' || typeof longitude !== 'number' ||
              isNaN(latitude) || isNaN(longitude)) {
            const msg = 'Invalid coordinates received from device.';
            setGeoState(s => ({ ...s, loading: false, error: msg }));
            reject(new Error(msg));
            return;
          }

          // Immediately expose raw coordinates so callers can use them
          setGeoState(s => ({ ...s, latitude, longitude, accuracy, loading: true }));

          // ── Try backend first (stores in DB if logged in, does Nominatim server-side) ──
          let geo: Omit<GeoState, 'latitude' | 'longitude' | 'accuracy' | 'error' | 'loading'> = {
            city: null, area: null, street: null, pincode: null,
            state: null, country: null, fullAddress: null, displayName: null, shortName: null,
          };

          try {
            const res = await locationAPI.update(latitude, longitude);
            const d = res.data as {
              geo?: {
                city?: string; area?: string; street?: string; pincode?: string;
                state?: string; country?: string; fullAddress?: string;
                displayName?: string; shortName?: string;
              };
              location?: {
                city?: string; area?: string; street?: string; pincode?: string;
                state?: string; country?: string; fullAddress?: string;
                displayName?: string; shortName?: string;
              };
            };
            const src = d.geo ?? d.location ?? {};
            if (src.fullAddress || src.displayName) {
              geo = {
                city        : src.city         ?? null,
                area        : src.area         ?? null,
                street      : src.street       ?? null,
                pincode     : src.pincode      ?? null,
                state       : src.state        ?? null,
                country     : src.country      ?? null,
                fullAddress : src.fullAddress  ?? src.displayName ?? null,
                displayName : src.displayName  ?? src.fullAddress ?? null,
                shortName   : src.shortName    ?? ([src.city, src.state, src.country].filter(Boolean).join(', ') || null),
              };
            }
          } catch { /* not logged in or network error — fall through to client geocoding */ }

          // ── Fallback: client-side Nominatim ──────────────────────────────────
          if (!geo.fullAddress && !geo.displayName) {
            geo = await nominatimReverseGeocode(latitude, longitude);
          }

          setGeoState(s => ({ ...s, ...geo, loading: false }));
          resolve({ latitude, longitude });
        },
        (err: GeolocationPositionError) => {
          const msgs: Record<number, string> = {
            1: 'Location access denied. Please allow location in your browser settings and reload.',
            2: 'Location unavailable. Please check GPS/network and try again.',
            3: 'Location request timed out. Please try again.',
          };
          const msg = msgs[err.code] ?? `Location error: ${err.message}`;
          setGeoState(s => ({ ...s, loading: false, error: msg }));
          reject(err);
        },
        // ISSUE 1: High accuracy, no cache, 10 s timeout
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }, []);

  return { ...geoState, getLocation };
};
