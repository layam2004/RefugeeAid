import React, { useState, useEffect, useCallback } from 'react';
import { resourceAPI, authAPI } from '../services/api';
import { useGeolocation, nominatimReverseGeocode } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { Resource, RankedResource, NeedAnalysis } from '../types';
import Navbar from '../components/Navbar';
import FindMeResources from '../components/FindMeResources';

const ResourcesPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [resources, setResources]         = useState<Resource[]>([]);
  const [loading, setLoading]             = useState(false);
  const [filter, setFilter]               = useState('');
  const [locationError, setLocationError] = useState('');
  const [resourceError, setResourceError] = useState('');
  const [locationShared, setLocationShared] = useState(false);

  // AI-Powered Resource Recommendation (additive) — see backend/src/ml.
  const [needText, setNeedText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [needAnalysis, setNeedAnalysis] = useState<NeedAnalysis | null>(null);
  const [rankedResults, setRankedResults] = useState<RankedResource[] | null>(null);
  const [needError, setNeedError] = useState('');

  // Location already detected earlier in the app (e.g. via the existing
  // "Share Location" flow) and stored on the user's account — reused here
  // via the existing /api/auth/me endpoint so Shelter/Hospital results are
  // location-aware immediately, without re-prompting for permission.
  const [savedLocation, setSavedLocation] = useState<{
    latitude: number; longitude: number;
    shortName?: string; displayName?: string; area?: string; pincode?: string;
  } | null>(null);

  // Last-resort human-readable label, filled in only if neither the fresh
  // detection nor the saved location already has one (e.g. reverse-geocoding
  // failed earlier). Never overrides a real address that's already available.
  const [fallbackLabel, setFallbackLabel] = useState<string | null>(null);

  const {
    getLocation, latitude, longitude,
    displayName, shortName, area, pincode,
    loading: locLoading,
  } = useGeolocation();

  // Effective reference point: a fresh detection on this page takes priority,
  // otherwise fall back to the user's already-detected/stored live location.
  const effectiveLat        = latitude ?? savedLocation?.latitude ?? null;
  const effectiveLon        = longitude ?? savedLocation?.longitude ?? null;
  const effectiveShortName  = shortName || savedLocation?.shortName || null;
  const effectiveDisplayName = displayName || savedLocation?.displayName || null;
  const effectiveArea       = area || savedLocation?.area || null;
  const effectivePincode    = pincode || savedLocation?.pincode || null;
  // What actually gets shown to the user — a real address whenever possible,
  // coordinates only as an absolute last resort if reverse-geocoding failed.
  const displayLabel = effectiveShortName || effectiveDisplayName || fallbackLabel;

  // Guarantee a human-readable address: if we know the coordinates but have
  // no address text yet (e.g. the earlier reverse-geocode call failed), try
  // once more here using the same reverse-geocoding the app already uses.
  useEffect(() => {
    if (effectiveLat == null || effectiveLon == null) return;
    if (effectiveShortName || effectiveDisplayName) return;
    let cancelled = false;
    nominatimReverseGeocode(effectiveLat, effectiveLon).then(geo => {
      if (cancelled) return;
      const label = geo.shortName || geo.displayName || geo.fullAddress;
      if (label) setFallbackLabel(label);
    });
    return () => { cancelled = true; };
  }, [effectiveLat, effectiveLon, effectiveShortName, effectiveDisplayName]);

  const fetchNearby = useCallback(async (lat: number, lon: number, type?: string) => {
    setLoading(true);
    setResourceError('');
    try {
      const res = await resourceAPI.getNearby(lat, lon, type || undefined, 10);
      setResources(res.data);
    } catch (err) {
      setResources([]);
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setResourceError(message || 'Could not search for nearby resources right now. Please check your connection and try again.');
    } finally { setLoading(false); }
  }, []);

  const fetchAll = useCallback(async (type?: string) => {
    setLoading(true);
    setResourceError('');
    try {
      const res = await resourceAPI.getAll({ type: type || undefined });
      setResources(res.data);
    } catch {
      setResources([]);
      setResourceError('Could not load resources right now. Please check your connection and try again.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Reuse the user's already-detected live location (existing location
  // system) so Shelter/Hospital results are proximity-sorted right away.
  useEffect(() => {
    if (!user || locationShared) return;
    authAPI.getMe().then(res => {
      const loc = res.data.location;
      if (loc && typeof loc.latitude === 'number' && typeof loc.longitude === 'number') {
        setSavedLocation({
          latitude: loc.latitude,
          longitude: loc.longitude,
          shortName: loc.shortName,
          displayName: loc.displayName || loc.fullAddress,
          area: loc.area,
          pincode: loc.pincode,
        });
        setLocationShared(true);
        fetchNearby(loc.latitude, loc.longitude, filter || undefined);
      }
    }).catch(() => { /* not logged in / no stored location yet — no-op */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, locationShared, fetchNearby]);

  const handleGetNearby = async () => {
    setLocationError('');
    try {
      const pos = await getLocation();
      setLocationShared(true);
      await fetchNearby(pos.latitude, pos.longitude, filter || undefined);
    } catch (err) {
      const e = err as GeolocationPositionError;
      const msgs: Record<number, string> = {
        1: t('location.denied'),
        2: t('location.unavailable'),
        3: t('location.timeout'),
      };
      setLocationError(msgs[e?.code] ?? t('location.generic'));
    }
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setRankedResults(null); // switching category filters exits AI-ranked mode
    setNeedAnalysis(null);
    if (locationShared && effectiveLat && effectiveLon) {
      fetchNearby(effectiveLat, effectiveLon, value || undefined);
    } else {
      fetchAll(value || undefined);
    }
  };

  // AI-Powered Resource Recommendation — uses the LIVE detected location plus
  // the refugee's stated need, running it through the trained AI classifier
  // (backend/src/ml) to rank nearby resources by relevance/urgency/distance
  // instead of distance alone.
  const handleAnalyzeNeed = async () => {
    setNeedError('');
    if (!needText.trim()) return;

    if (!effectiveLat || !effectiveLon) {
      // No location yet — detect it live first (reuses the exact same flow
      // as the existing "Find Near Me" button, never a hardcoded location).
      setLocationError('');
      try {
        const pos = await getLocation();
        setLocationShared(true);
        await runNeedAnalysis(pos.latitude, pos.longitude);
      } catch (err) {
        const e = err as GeolocationPositionError;
        const msgs: Record<number, string> = {
          1: t('location.denied'),
          2: t('location.unavailable'),
          3: t('location.timeout'),
        };
        setLocationError(msgs[e?.code] ?? t('location.generic'));
      }
      return;
    }

    await runNeedAnalysis(effectiveLat, effectiveLon);
  };

  const runNeedAnalysis = async (lat: number, lon: number) => {
    setAnalyzing(true);
    setResourceError('');
    try {
      const res = await resourceAPI.getNearbyForNeed(lat, lon, needText.trim(), 10);
      setNeedAnalysis(res.data.analysis);
      setRankedResults(res.data.results);
      if (res.data.results.length === 0) {
        setNeedError('Location detected, but no nearby resources were found for this need.');
      }
    } catch (err) {
      setRankedResults([]);
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setNeedError(message || 'AI analysis is unavailable right now. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const clearAiResults = () => {
    setRankedResults(null);
    setNeedAnalysis(null);
    setNeedError('');
    setNeedText('');
  };

  const openInMaps = (res: Resource) => {
    const url = res.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${res.latitude},${res.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getDirections = (res: Resource) => {
    const origin = (effectiveLat && effectiveLon) ? `&origin=${effectiveLat},${effectiveLon}` : '';
    const url = `https://www.google.com/maps/dir/?api=1${origin}&destination=${res.latitude},${res.longitude}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const typeConfig: Record<string, { icon: string; color: string; labelKey: string }> = {
    hospital: { icon: '🏥', color: 'border-red-500',    labelKey: 'resources.hospitals'    },
    shelter:  { icon: '🏠', color: 'border-blue-500',   labelKey: 'resources.shelters'     },
    food:     { icon: '🍽️', color: 'border-green-500',  labelKey: 'resources.food' },
    support:  { icon: '🤝', color: 'border-purple-500', labelKey: 'resources.support'     },
  };

  const filters = [
    { value: '',          labelKey: 'resources.all'        },
    { value: 'hospital',  labelKey: 'resources.hospitals'  },
    { value: 'shelter',   labelKey: 'resources.shelters'   },
    { value: 'food',      labelKey: 'resources.food'       },
    { value: 'support',   labelKey: 'resources.support'    },
  ];

  const fmtDist = (d?: number) => d === undefined ? null : d < 1 ? `${(d * 1000).toFixed(0)} ${t('resourcesExtra.awayM')}` : `${d.toFixed(1)} ${t('resourcesExtra.awayKm')}`;

  // When AI-ranked results are present, show those instead of the plain
  // distance-sorted list — same card UI either way, just extra AI badges.
  const displayResources: (Resource | RankedResource)[] = rankedResults ?? resources;
  const isRankedResource = (r: Resource | RankedResource): r is RankedResource => 'matchScore' in r;

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="card p-6 mb-6 border-l-4 border-primary">
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-1">{t('resources.title')}</h1>
          <p className="text-xs text-gray-500 uppercase tracking-widest">{t('resources.subtitle')}</p>
          {!user && (
            <p className="text-xs text-blue-600 mt-2">
              💡 <a href="/login" className="underline font-bold">{t('nav.signIn')}</a> {t('resourcesExtra.signInHint')}
            </p>
          )}
        </div>

        {/* "Find Me" — Google Maps Platform feature, independent of SOS and of
            the OSM-based search below. */}
        <FindMeResources />

        {/* Category filters (the single "Find Me" button is in <FindMeResources /> above) */}
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex flex-wrap gap-2 flex-1">
            {filters.map(f => (
              <button key={f.value} onClick={() => handleFilterChange(f.value)}
                className={`text-xs px-3 py-2 font-bold uppercase border transition-colors ${
                  filter === f.value ? 'bg-primary text-white border-primary' : 'border-gray-300 text-charcoal hover:border-primary hover:text-primary'
                }`}>{t(f.labelKey)}</button>
            ))}
          </div>
        </div>

        {locationError && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 mb-4 text-sm">⚠️ {locationError}</div>
        )}

        {/* AI-Powered Resource Recommendation (additive) */}
        <div className="card p-4 mb-4 border-l-4 border-blue-400">
          <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
            {t('resourcesExtra.aiLabel')}
          </label>
          <div className="flex flex-col md:flex-row gap-2">
            <input
              value={needText}
              onChange={(e) => setNeedText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAnalyzeNeed(); }}
              className="input-field flex-1"
              placeholder={t('resourcesExtra.aiPlaceholder')}
            />
            <button
              onClick={handleAnalyzeNeed}
              disabled={!needText.trim() || analyzing}
              className="btn-primary whitespace-nowrap disabled:opacity-40"
            >
              {analyzing ? t('resourcesExtra.aiAnalyzing') : t('resourcesExtra.aiRecommend')}
            </button>
            {rankedResults !== null && (
              <button onClick={clearAiResults} className="text-xs border border-gray-300 px-3 py-2 font-bold uppercase text-gray-600 hover:border-primary hover:text-primary">
                {t('resourcesExtra.clear')}
              </button>
            )}
          </div>
          {needAnalysis && (
            <div className="mt-3 bg-blue-50 border border-blue-200 px-3 py-2 text-xs text-blue-900">
              <p><strong>{t('resourcesExtra.aiNeedAnalysis')}</strong> {needAnalysis.category} ({Math.round(needAnalysis.categoryConfidence * 100)}% {t('resourcesExtra.confidence')}) ·
                {' '}{t('resourcesExtra.urgency')} {needAnalysis.severity} ({Math.round(needAnalysis.severityConfidence * 100)}% {t('resourcesExtra.confidence')})</p>
              <p><strong>{t('resourcesExtra.recommended')}</strong> {needAnalysis.recommendedAssistance}</p>
            </div>
          )}
          {needError && (
            <p className="text-xs text-red-600 mt-2">⚠️ {needError}</p>
          )}
        </div>

        {resourceError && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-2 mb-4 text-sm">⚠️ {resourceError}</div>
        )}

        {locationShared && effectiveLat && effectiveLon && (
          <div className="bg-green-50 border border-green-300 text-green-800 px-4 py-3 mb-4 text-sm">
            <p className="font-bold">📍 {t('resources.detectedLocation')} <span>{displayLabel || `${effectiveLat.toFixed(5)}, ${effectiveLon.toFixed(5)}`}</span></p>
            {(effectiveArea || effectivePincode) && <p className="text-xs text-green-700 mt-0.5">{[effectiveArea, effectivePincode].filter(Boolean).join(' · ')}</p>}
            <p className="text-xs text-green-600 mt-0.5">{t('resources.resultsSorted')}</p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayResources.map((res, idx) => {
              const cfg = typeConfig[res.type] || { icon: '📍', color: 'border-gray-400', labelKey: '' };
              const ranked = isRankedResource(res) ? res : null;
              const medal = ranked && idx === 0 ? '🥇' : ranked && idx === 1 ? '🥈' : ranked && idx === 2 ? '🥉' : '';
              return (
                <div key={res._id || `${res.name}-${idx}`} className={`card border-l-4 ${cfg.color} overflow-hidden hover:shadow-md transition-shadow flex flex-col`}>
                  <div className="p-4 flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{medal || cfg.icon}</span>
                        <div>
                          <h3 className="font-bold text-charcoal text-sm">{res.name}</h3>
                          <span className="text-xs text-gray-400 uppercase">{cfg.labelKey ? t(cfg.labelKey) : res.type}</span>
                        </div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 font-bold flex-shrink-0 ${res.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {res.available ? t('resources.open') : t('resources.closed')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">📍 {res.address}</p>
                    {res.phone && <p className="text-xs text-primary font-bold mb-1">📞 <a href={`tel:${res.phone}`} className="hover:underline">{res.phone}</a></p>}
                    {res.description && <p className="text-xs text-gray-600 mb-2 leading-relaxed">{res.description}</p>}
                    {fmtDist(res.distance) && <p className="text-xs font-bold text-primary">🚗 {fmtDist(res.distance)}</p>}
                    {ranked && (
                      <p className="text-xs font-bold text-blue-700 mt-1">
                        🤖 {needAnalysis?.category || 'Need'} match: {ranked.categoryMatchPercent}% · Urgency suitability: {ranked.urgencySuitability} · Overall: {ranked.matchScore}%
                      </p>
                    )}
                  </div>
                  <div className="border-t border-gray-100 p-3 bg-gray-50 grid grid-cols-2 gap-2">
                    <button onClick={() => openInMaps(res)}
                      className="text-xs bg-blue-600 text-white py-1.5 font-bold uppercase hover:bg-blue-700 transition-colors flex items-center justify-center gap-1">
                      🗺️ {t('resources.maps')}
                    </button>
                    <button onClick={() => getDirections(res)}
                      className="text-xs bg-green-600 text-white py-1.5 font-bold uppercase hover:bg-green-700 transition-colors flex items-center justify-center gap-1">
                      🧭 {t('resources.directions')}
                    </button>
                  </div>
                </div>
              );
            })}
            {displayResources.length === 0 && !loading && !resourceError && (
              <div className="col-span-3 card p-12 text-center text-gray-400">
                <div className="text-5xl mb-4">🗺️</div>
                <p className="text-sm font-bold mb-1">{t('resources.noResourcesFound')}</p>
                <p className="text-xs">{locationShared ? t('resources.tryDifferentFilter') : t('resources.clickFindNearMe')}</p>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {[
            { type: 'hospital', icon: '🏥', labelKey: 'resources.hospitals'    },
            { type: 'shelter',  icon: '🏠', labelKey: 'resources.shelters'     },
            { type: 'food',     icon: '🍽️', labelKey: 'resources.food' },
            { type: 'support',  icon: '🤝', labelKey: 'resources.support'      },
          ].map(item => (
            <div key={item.type} className="card p-4 text-center">
              <div className="text-3xl mb-1">{item.icon}</div>
              <div className="text-xl font-bold text-primary">{displayResources.filter(r => r.type === item.type).length}</div>
              <div className="text-xs text-gray-500 uppercase">{t(item.labelKey)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResourcesPage;
