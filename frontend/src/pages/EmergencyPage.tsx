import React, { useState, useEffect } from 'react';
import { emergencyAPI } from '../services/api';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { Emergency } from '../types';
import Navbar from '../components/Navbar';

const EmergencyPage: React.FC = () => {
  const { user } = useAuth();
  const { t, tRaw } = useLanguage();
  const helplines = tRaw<{ number: string; label: string; icon: string; desc: string }[]>('emergencyPage.helplines') || [];
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { getLocation, latitude, longitude } = useGeolocation();

  useEffect(() => {
    emergencyAPI.getAll().then(r => setEmergencies(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    try {
      let loc: { latitude: number; longitude: number } | undefined;
      try { const p = await getLocation(); loc = p; } catch { /* ignore */ }
      const location = loc || (latitude && longitude ? { latitude, longitude } : undefined);
      const res = await emergencyAPI.create({ message, priority, location });
      setEmergencies(prev => [res.data, ...prev]);
      setMessage('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  };

  const statusConfig: Record<string, string> = {
    ACTIVE: 'bg-red-100 text-red-800',
    ACKNOWLEDGED: 'bg-yellow-100 text-yellow-800',
    RESOLVED: 'bg-green-100 text-green-800',
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Header */}
      <div className="bg-red-700 text-white py-8 px-4 text-center">
        <h1 className="font-serif text-3xl font-bold mb-2">{t('emergencyPage.headerTitle')}</h1>
        <p className="text-red-200 text-sm">{t('emergencyPage.headerSubtitle')}</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* India Helplines Grid */}
        <div className="mb-8">
          <h2 className="font-serif text-2xl font-bold text-charcoal mb-1">{t('emergencyPage.helplinesTitle')}</h2>
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">{t('emergencyPage.helplinesSubtitle')}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {helplines.map(h => (
              <div key={h.number} className="card p-4 border-l-4 border-red-500 hover:shadow-md transition-shadow">
                <div className="text-3xl mb-2">{h.icon}</div>
                <div className="font-bold text-charcoal text-sm mb-1">{h.label}</div>
                <div className="text-primary font-bold text-lg mb-1">{h.number}</div>
                <p className="text-xs text-gray-500 mb-3">{h.desc}</p>
                <a
                  href={`tel:${h.number.replace(/-/g, '')}`}
                  className="block w-full text-center bg-red-700 hover:bg-red-800 text-white text-xs font-bold uppercase py-2 transition-colors"
                >
                  {t('emergencyPage.callNow')}
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Report Form */}
          <div>
            <div className="bg-red-700 text-white p-4 mb-4">
              <h2 className="font-serif text-xl font-bold">{t('emergencyPage.reportTitle')}</h2>
              <p className="text-xs mt-1 text-red-200">{t('emergencyPage.reportSubtitle')}</p>
            </div>

            {!user && (
              <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 px-4 py-2 mb-4 text-sm">
                {t('emergencyPage.loginTipPrefix')} <a href="/login" className="underline font-bold">{t('emergencyPage.loginTipLink')}</a> {t('emergencyPage.loginTipSuffix')}
              </div>
            )}

            {success && (
              <div className="bg-green-100 border border-green-400 text-green-800 px-4 py-3 mb-4 text-sm font-bold">
                {t('emergencyPage.sentSuccess')}
              </div>
            )}

            {user && user.role === 'user' ? (
              <div className="card p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2">{t('emergencyPage.priorityLevel')}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['HIGH', 'MEDIUM', 'LOW'] as const).map(p => (
                        <button key={p} type="button" onClick={() => setPriority(p)}
                          className={`py-2 text-xs font-bold uppercase border-2 transition-colors ${
                            priority === p
                              ? p === 'HIGH' ? 'border-red-600 bg-red-600 text-white'
                                : p === 'MEDIUM' ? 'border-yellow-500 bg-yellow-500 text-white'
                                : 'border-green-600 bg-green-600 text-white'
                              : 'border-gray-300 text-gray-600 hover:border-gray-400'
                          }`}>{p}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('emergencyPage.describeLabel')}</label>
                    <textarea value={message} onChange={e => setMessage(e.target.value)}
                      className="input-field h-32 resize-none" required
                      placeholder={t('emergencyPage.describePlaceholder')} />
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full py-3 bg-red-700 text-white font-bold uppercase hover:bg-red-800 transition-colors flex items-center justify-center gap-2">
                    {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('emergencyPage.sending')}</> : t('emergencyPage.sendAlertBtn')}
                  </button>
                </form>
              </div>
            ) : user ? (
              <div className="card p-8 text-center text-gray-500">
                <div className="text-5xl mb-4">ℹ️</div>
                <p className="font-bold mb-2">{t('emergencyPage.roleRestrictedTitle')}</p>
                <p className="text-xs mb-4">{user.role.replace('_', ' ')} {t('emergencyPage.roleRestrictedDesc')}</p>
              </div>
            ) : (
              <div className="card p-8 text-center text-gray-500">
                <div className="text-5xl mb-4">🔒</div>
                <p className="font-bold mb-2">{t('emergencyPage.loginRequiredTitle')}</p>
                <p className="text-xs mb-4">{t('emergencyPage.loginRequiredDesc')}</p>
                <a href="/register" className="inline-block bg-primary text-white px-6 py-2 font-bold uppercase text-sm hover:bg-primary-dark">{t('emergencyPage.registerFree')}</a>
              </div>
            )}
          </div>

          {/* Emergency log */}
          <div>
            <div className="bg-charcoal text-white p-4 mb-4">
              <h2 className="font-serif text-xl font-bold">{t('emergencyPage.recentAlerts')}</h2>
              <p className="text-xs mt-1 text-gray-400">{emergencies.length} {t('emergencyPage.reportsSuffix')}</p>
            </div>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {emergencies.map(em => (
                <div key={em._id} className={`card p-4 border-l-4 ${em.priority === 'HIGH' ? 'border-red-600' : em.priority === 'MEDIUM' ? 'border-yellow-500' : 'border-green-500'}`}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex gap-2 flex-wrap">
                      <span className={`inline-block px-2 py-0.5 text-xs font-bold ${em.priority === 'HIGH' ? 'bg-red-100 text-red-800' : em.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>{em.priority}</span>
                      <span className={`inline-block px-2 py-0.5 text-xs ${statusConfig[em.status] || 'bg-gray-100 text-gray-800'}`}>{em.status.toUpperCase()}</span>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">{new Date(em.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-gray-500 font-bold uppercase mb-1">{em.userName}</p>
                  <p className="text-sm text-charcoal">{em.message}</p>
                  {em.location && (
                    <p className="text-xs text-gray-400 mt-2">📍 {em.location.city || `${em.location.latitude?.toFixed(4)}, ${em.location.longitude?.toFixed(4)}`}</p>
                  )}
                </div>
              ))}
              {emergencies.length === 0 && (
                <div className="card p-8 text-center text-gray-400">
                  <div className="text-4xl mb-3">✅</div>
                  <p className="text-sm">{t('emergencyPage.noActive')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyPage;
