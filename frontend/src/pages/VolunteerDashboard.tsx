import React, { useEffect, useState } from 'react';
import { emergencyAPI } from '../services/api';
import type { Emergency } from '../types';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { EMERGENCY_TYPE_KEYS } from '../i18n/translations';

const statusStyle: Record<string, string> = {
  ACTIVE: 'bg-red-100 text-red-800 border-red-300',
  ACKNOWLEDGED: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  RESOLVED: 'bg-green-100 text-green-800 border-green-300',
};

// Shared UI for NGO Volunteer and NGO roles — receives SOS alerts in real time
// (via EmergencySosCenter mounted at the app root) and can acknowledge them here too.
const VolunteerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    emergencyAPI.getAll().then(r => setEmergencies(r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleAcknowledge = async (id: string) => {
    try {
      const res = await emergencyAPI.acknowledge(id);
      setEmergencies(prev => prev.map(e => e._id === id ? res.data : e));
    } catch { /* ignore */ }
  };

  const active = emergencies.filter(e => e.status === 'ACTIVE');
  const acknowledged = emergencies.filter(e => e.status === 'ACKNOWLEDGED');
  const resolved = emergencies.filter(e => e.status === 'RESOLVED');

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-charcoal text-white p-6 mb-6">
          <h1 className="font-serif text-2xl font-bold">
            {user?.role === 'ngo' ? t('volunteer.ngoDashboardTitle') : t('volunteer.volunteerDashboardTitle')}
          </h1>
          <p className="text-xs text-gray-400 uppercase tracking-widest">
            {t('volunteer.signedInAs')} {user?.name}{user?.organization ? ` · ${user.organization}` : ''}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="card p-5 border-l-4 border-red-500">
              <div className="text-3xl font-bold text-charcoal">{active.length}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{t('volunteer.activeSos')}</div>
            </div>
            <div className="card p-5 border-l-4 border-yellow-500">
              <div className="text-3xl font-bold text-charcoal">{acknowledged.length}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{t('volunteer.acknowledged')}</div>
            </div>
            <div className="card p-5 border-l-4 border-green-500">
              <div className="text-3xl font-bold text-charcoal">{resolved.length}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{t('volunteer.resolved')}</div>
            </div>
          </div>
        )}

        <h2 className="font-serif text-xl font-bold text-charcoal mb-4">{t('volunteer.emergencySosAlerts')}</h2>
        <div className="space-y-3">
          {emergencies.map(em => (
            <div key={em._id} className={`card p-4 border-l-4 ${
              em.status === 'ACTIVE' ? 'border-red-600' : em.status === 'ACKNOWLEDGED' ? 'border-yellow-500' : 'border-green-500'
            }`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 font-bold border ${statusStyle[em.status]}`}>{em.status}</span>
                    <span className="text-xs font-bold text-charcoal">{em.userName}</span>
                    {em.emergencyType && <span className="text-xs text-gray-500">· {t(EMERGENCY_TYPE_KEYS[em.emergencyType] || '') || em.emergencyType}</span>}
                    {em.groupSize ? <span className="text-xs text-gray-500">· {t('sos.groupOf')} {em.groupSize}</span> : null}
                    <span className="text-xs text-gray-400">{new Date(em.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-charcoal mb-1">{em.message}</p>
                  {em.aiAnalysis && (
                    <p className="text-xs text-blue-700 mb-1">
                      🤖 AI Analysis: {em.aiAnalysis.category} ({Math.round(em.aiAnalysis.categoryConfidence * 100)}%) /
                      {' '}{em.aiAnalysis.severity} ({Math.round(em.aiAnalysis.severityConfidence * 100)}%) —
                      {' '}{em.aiAnalysis.recommendedAssistance}
                    </p>
                  )}
                  {em.suspicion && em.suspicion.level !== 'normal' && (
                    <p className={`text-xs mb-1 font-bold ${em.suspicion.level === 'potentially_suspicious' ? 'text-orange-700' : 'text-yellow-700'}`}>
                      ⚠️ Flagged for review ({em.suspicion.level.replace('_', ' ')}): {em.suspicion.reasons.join('; ')}
                    </p>
                  )}
                  {em.location && (
                    <p className="text-xs text-gray-400">
                      📍 {em.location.fullAddress || em.location.city || `${em.location.latitude?.toFixed(4)}, ${em.location.longitude?.toFixed(4)}`}
                      {' '}
                      <a
                        className="underline text-primary"
                        target="_blank" rel="noopener noreferrer"
                        href={`https://www.google.com/maps/search/?api=1&query=${em.location.latitude},${em.location.longitude}`}
                      >{t('volunteer.viewOnMap')}</a>
                    </p>
                  )}
                  {em.responderName && (
                    <p className="text-xs text-gray-400 mt-1">
                      ✓ {t('sos.respondedBy')} {em.responderName} ({em.responderRole?.replace('_', ' ')})
                    </p>
                  )}
                </div>
                {em.status === 'ACTIVE' && (
                  <button onClick={() => handleAcknowledge(em._id)} className="btn-primary bg-green-600 hover:bg-green-700 flex-shrink-0">
                    {t('sos.acknowledge')}
                  </button>
                )}
              </div>
            </div>
          ))}
          {emergencies.length === 0 && !loading && (
            <div className="card p-12 text-center text-gray-400">
              <div className="text-5xl mb-4">✅</div>
              <p>{t('volunteer.noSosAlerts')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
