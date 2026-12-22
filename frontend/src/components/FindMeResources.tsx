import React, { useRef, useState } from 'react';
import { resourceAPI } from '../services/api';
import { nominatimReverseGeocode } from '../hooks/useGeolocation';
import { useLanguage } from '../context/LanguageContext';
import type { Resource, GoogleResourceCategory } from '../types';

const CATEGORIES: { value: GoogleResourceCategory; icon: string }[] = [
  { value: 'shelter',  icon: '🏠' },
  { value: 'hospital', icon: '🏥' },
  { value: 'food',     icon: '🍲' },
  { value: 'pharmacy', icon: '💊' },
  { value: 'police',   icon: '👮' },
  { value: 'water',    icon: '🚰' },
  { value: 'ngo',      icon: '🏢' },
];

const geolocationErrorMessage = (err: GeolocationPositionError): string => {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return 'Location access was denied. Please allow location permission in your browser settings and try again.';
    case err.POSITION_UNAVAILABLE:
      return 'Your location is currently unavailable. Please check your GPS/network connection and try again.';
    case err.TIMEOUT:
      return 'Locating you took too long. Please try again.';
    default:
      return 'Location could not be detected.';
  }
};

const FindMeResources: React.FC = () => {
  const { t } = useLanguage();
  const fmtDist = (d?: number) =>
    d === undefined ? null : d < 1 ? `${(d * 1000).toFixed(0)} ${t('resourcesExtra.awayM')}` : `${d.toFixed(1)} ${t('resourcesExtra.awayKm')}`;
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [addressError, setAddressError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState<GoogleResourceCategory | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [results, setResults] = useState<Resource[] | null>(null);
  const [searchNotice, setSearchNotice] = useState('');
  const [searchedRadiusKm, setSearchedRadiusKm] = useState(10);
  // Only the newest search may update the screen: older responses (from a
  // previous category/location) are ignored, and cancelled when superseded.
  const requestIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const handleFindMe = () => {
    setLocationError('');
    setAddressError('');
    setAddress(null);
    setCoords(null);
    setSelectedCategory(null);
    setResults(null);
    setSearchError('');
    setSearchNotice('');
    abortRef.current?.abort();
    requestIdRef.current += 1;
    setSearching(false);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        setLocating(false);

        try {
          const geo = await nominatimReverseGeocode(lat, lng);
          const label = geo.fullAddress || geo.displayName || geo.shortName;
          if (label) setAddress(label);
          else setAddressError('Could not determine your address right now. You can still search nearby resources.');
        } catch {
          setAddressError('Could not determine your address right now. You can still search nearby resources.');
        }
      },
      (err) => {
        setLocating(false);
        setLocationError(geolocationErrorMessage(err));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSelectCategory = async (category: GoogleResourceCategory) => {
    if (!coords) return;
    // Switching category quickly cancels the previous search; only the newest
    // request is allowed to update the screen.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;

    setSelectedCategory(category);
    setSearching(true);
    setSearchError('');
    setSearchNotice('');
    setResults(null);
    try {
      const res = await resourceAPI.getNearby(coords.lat, coords.lng, category, 10, {
        radius: 10000,
        signal: controller.signal,
      });
      if (requestId !== requestIdRef.current) return; // stale response
      setResults(res.data);
      const radiusM = parseInt(String(res.headers?.['x-search-radius-meters'] ?? ''), 10);
      if (Number.isFinite(radiusM)) setSearchedRadiusKm(Math.round(radiusM / 100) / 10);
      if (res.headers?.['x-search-partial'] === 'true') {
        setSearchNotice(
          'Live map data was only partly available, so these results may be incomplete. Try again in a moment for a fuller list.'
        );
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return; // stale or cancelled
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || (err as Error)?.message;
      setSearchError(message || 'Nearby resource search failed. Please try again.');
    } finally {
      if (requestId === requestIdRef.current) setSearching(false); // loading always ends for the newest request
    }
  };

  return (
    <div className="card p-6 mb-6 border-l-4 border-green-500">
      <h2 className="font-serif text-xl font-bold text-charcoal mb-1">{t('findMe.title')}</h2>
      <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">
        {t('findMe.subtitle')}
      </p>

      {!coords && (
        <button onClick={handleFindMe} disabled={locating} className="btn-primary flex items-center gap-2">
          {locating ? t('findMe.detecting') : t('findMe.findMeBtn')}
        </button>
      )}

      {locationError && (
        <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 mt-3 text-sm">⚠️ {locationError}</div>
      )}

      {coords && (
        <div className="mt-3">
          {addressError ? (
            <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 text-sm">⚠️ {addressError}</div>
          ) : address ? (
            <div className="bg-green-50 border border-green-300 text-green-800 px-4 py-3 text-sm">
              <p className="text-xs uppercase tracking-widest font-bold mb-1">{t('findMe.currentLocation')}</p>
              <p className="font-bold">{address}</p>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 text-gray-500 px-4 py-2 text-sm">
              {t('findMe.lookingUp')}
            </div>
          )}

          <button onClick={handleFindMe} className="text-xs text-primary underline font-bold mt-2">
            {t('findMe.redetect')}
          </button>
        </div>
      )}

      {coords && (
        <div className="mt-5">
          <p className="text-xs font-bold uppercase text-gray-600 mb-2">{t('findMe.whatNeed')}</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => handleSelectCategory(c.value)}
                className={`text-xs px-3 py-2 font-bold uppercase border transition-colors ${
                  selectedCategory === c.value
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-300 text-charcoal hover:border-primary hover:text-primary'
                }`}
              >
                {c.icon} {t(`findMe.categories.${c.value}`)}
              </button>
            ))}
          </div>

          {searching && (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {searchError && (
            <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 text-sm mb-3">⚠️ {searchError}</div>
          )}

          {searchNotice && !searching && (
            <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 px-4 py-2 text-sm mb-3">ℹ️ {searchNotice}</div>
          )}

          {!searching && results !== null && (
            <>
              <p className="text-sm font-bold text-charcoal mb-2">
                {t('findMe.nearbyPrefix')} {selectedCategory ? t(`findMe.categories.${selectedCategory}`) : ''}
              </p>
              {results.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 text-gray-500 px-4 py-6 text-center text-sm">
                  {t('findMe.noResultsWithin')} {searchedRadiusKm} km.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {results.map((place) => (
                    <div key={place._id || (place as unknown as { id?: number }).id || `${place.latitude},${place.longitude}`} className="card border-l-4 border-green-400 overflow-hidden flex flex-col">
                      <div className="p-4 flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-bold text-charcoal text-sm">{place.name}</h3>

                        </div>
                        <p className="text-xs text-gray-500 mb-1">📍 {place.address}</p>
                        {place.phone && (
                          <p className="text-xs text-primary font-bold mb-1">
                            📞 <a href={`tel:${place.phone}`} className="hover:underline">{place.phone}</a>
                          </p>
                        )}
                        {fmtDist(place.distance) && (
                          <p className="text-xs font-bold text-primary">📏 {fmtDist(place.distance)}</p>
                        )}
                      </div>
                      <div className="border-t border-gray-100 p-3 bg-gray-50">
                        <a
                          href={place.directionsUrl || `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-center text-xs bg-green-600 text-white py-1.5 font-bold uppercase hover:bg-green-700 transition-colors"
                        >
                          {t('findMe.getDirections')}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FindMeResources;
