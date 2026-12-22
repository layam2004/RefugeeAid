import React, { useState, useEffect } from 'react';
import { adminAPI, emergencyAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import type { AdminStats, Emergency, User } from '../types';
import Navbar from '../components/Navbar';

const AdminPanel: React.FC = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof adminAPI.getAnalytics>>['data'] | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'emergencies' | 'users' | 'analytics'>('overview');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'user' | 'ngo' | 'ngo_volunteer' | 'admin'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getStats(),
      adminAPI.getEmergencies(),
      adminAPI.getUsers(),
      adminAPI.getAnalytics(),
    ]).then(([s, e, u, a]) => {
      setStats(s.data);
      setEmergencies(e.data);
      setUsers(u.data);
      setAnalytics(a.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await emergencyAPI.updateStatus(id, status);
      setEmergencies(prev => prev.map(e => e._id === id ? { ...e, status: status as Emergency['status'] } : e));
    } catch { /* ignore */ }
  };

  if (loading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const statCards = stats ? [
    { label: t('admin.stats.users'), value: stats.users, icon: '👥', color: 'border-blue-500' },
    { label: t('admin.stats.ngos'), value: stats.ngos, icon: '🏢', color: 'border-indigo-500' },
    { label: t('admin.stats.volunteers'), value: stats.volunteers, icon: '🙋', color: 'border-teal-500' },
    { label: t('admin.stats.active'), value: stats.active, icon: '🚨', color: 'border-red-500' },
    { label: t('admin.stats.acknowledged'), value: stats.acknowledged, icon: '🟡', color: 'border-yellow-500' },
    { label: t('admin.stats.resolved'), value: stats.resolved, icon: '✅', color: 'border-green-500' },
  ] : [];

  const tabs = [
    { id: 'overview', label: t('admin.tabs.overview') },
    { id: 'emergencies', label: t('admin.tabs.emergencies') },
    { id: 'users', label: t('admin.tabs.users') },
    { id: 'analytics', label: t('admin.tabs.analytics') },
  ] as const;

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-charcoal text-white p-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary flex items-center justify-center text-white font-bold text-lg">A</div>
            <div>
              <h1 className="font-serif text-2xl font-bold">{t('admin.title')}</h1>
              <p className="text-xs text-gray-400 uppercase tracking-widest">{t('admin.subtitle')}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b-2 border-primary mb-6">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-white'
                  : 'text-charcoal hover:text-primary'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {statCards.map(card => (
                <div key={card.label} className={`card p-5 border-l-4 ${card.color}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold text-charcoal">{card.value}</div>
                      <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{card.label}</div>
                    </div>
                    <div className="text-3xl">{card.icon}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Activity */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="card p-5">
                <h3 className="font-serif text-lg font-bold text-charcoal mb-4 pb-2 border-b border-gray-200">
                  {t('admin.recentEmergencies')}
                </h3>
                <div className="space-y-3">
                  {emergencies.slice(0, 5).map(em => (
                    <div key={em._id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                      <span className={`text-xs px-2 py-0.5 font-bold flex-shrink-0 ${
                        em.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                        em.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>{em.priority}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-charcoal">{em.userName}</p>
                        <p className="text-xs text-gray-500 truncate">{em.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-serif text-lg font-bold text-charcoal mb-4 pb-2 border-b border-gray-200">
                  {t('admin.platformAnalytics')}
                </h3>
                {stats && (
                  <div className="space-y-4">
                    {[
                      { label: t('admin.resolutionRate'), value: stats.emergencies > 0 ? Math.round((stats.resolved / stats.emergencies) * 100) : 0, color: 'bg-green-500' },
                      { label: t('admin.highPriorityPending'), value: stats.emergencies > 0 ? Math.round((stats.highPriority / stats.emergencies) * 100) : 0, color: 'bg-red-500' },
                      { label: t('admin.resourceAvailability'), value: 85, color: 'bg-blue-500' },
                    ].map(item => (
                      <div key={item.label}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600">{item.label}</span>
                          <span className="font-bold">{item.value}%</span>
                        </div>
                        <div className="h-2 bg-gray-200">
                          <div className={`h-2 ${item.color} transition-all`} style={{ width: `${item.value}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Emergencies Tab */}
        {activeTab === 'emergencies' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-bold text-charcoal">{t('admin.allEmergencies')}</h2>
              <span className="text-xs text-gray-500 uppercase">{emergencies.length} {t('admin.totalSuffix')}</span>
            </div>
            <div className="space-y-3">
              {emergencies.map(em => (
                <div key={em._id} className={`card p-4 border-l-4 ${
                  em.priority === 'HIGH' ? 'border-red-600' :
                  em.priority === 'MEDIUM' ? 'border-yellow-500' :
                  'border-green-500'
                }`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 font-bold ${
                          em.priority === 'HIGH' ? 'bg-red-100 text-red-800' :
                          em.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>{em.priority} PRIORITY</span>
                        <span className="text-xs font-bold text-charcoal">{em.userName}</span>
                        {em.emergencyType && (
                          <span className="text-xs text-gray-500">· {em.emergencyType}</span>
                        )}
                        {em.groupSize ? <span className="text-xs text-gray-500">· {t('sos.groupOf')} {em.groupSize}</span> : null}
                        <span className="text-xs text-gray-400">{new Date(em.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-charcoal mb-1">{em.message}</p>
                      {em.location && (
                        <p className="text-xs text-gray-400">
                          📍 {em.location.fullAddress || em.location.city || `${em.location.latitude?.toFixed(4)}, ${em.location.longitude?.toFixed(4)}`}
                        </p>
                      )}
                      {em.responderName && (
                        <p className="text-xs text-gray-400 mt-1">
                          ✓ {t('sos.respondedBy')} {em.responderName} ({em.responderRole?.replace('_', ' ')})
                          {em.acknowledgedAt ? ` · ${new Date(em.acknowledgedAt).toLocaleTimeString()}` : ''}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <select
                        value={em.status}
                        onChange={e => handleUpdateStatus(em._id, e.target.value)}
                        className="text-xs border border-gray-300 px-2 py-1 focus:outline-none focus:border-primary"
                      >
                        <option value="ACTIVE">{t('admin.statusOptions.ACTIVE')}</option>
                        <option value="ACKNOWLEDGED">{t('admin.statusOptions.ACKNOWLEDGED')}</option>
                        <option value="RESOLVED">{t('admin.statusOptions.RESOLVED')}</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
              {emergencies.length === 0 && (
                <div className="card p-12 text-center text-gray-400">
                  <div className="text-5xl mb-4">✅</div>
                  <p>{t('admin.noEmergencies')}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h2 className="font-serif text-xl font-bold text-charcoal">{t('admin.registeredAccounts')}</h2>
              <div className="flex gap-1">
                {(['all', 'user', 'ngo', 'ngo_volunteer', 'admin'] as const).map(r => (
                  <button key={r} onClick={() => setUserRoleFilter(r)}
                    className={`text-xs px-3 py-1.5 font-bold uppercase border ${
                      userRoleFilter === r ? 'bg-primary text-white border-primary' : 'border-gray-300 text-gray-600 hover:border-primary'
                    }`}>
                    {t(`admin.roleFilters.${r}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-charcoal text-white">
                    {(['name', 'email', 'role', 'organization', 'location'] as const).map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs uppercase tracking-wider">{t(`admin.tableCols.${h}`)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => userRoleFilter === 'all' || u.role === userRoleFilter).map((u, i) => (
                    <tr key={u.id} className={i % 2 === 0 ? 'bg-white' : 'bg-cream'}>
                      <td className="px-4 py-3 font-bold text-charcoal text-xs">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-gray-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 font-bold ${
                          u.role === 'admin' ? 'bg-primary text-white' :
                          u.role === 'ngo' ? 'bg-indigo-100 text-indigo-800' :
                          u.role === 'ngo_volunteer' ? 'bg-teal-100 text-teal-800' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {u.role.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{u.organization || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {u.location ? `${u.location.city || `${u.location.latitude?.toFixed(2)}, ${u.location.longitude?.toFixed(2)}`}` : '—'}
                      </td>
                    </tr>
                  ))}
                  {users.filter(u => userRoleFilter === 'all' || u.role === userRoleFilter).length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">{t('admin.noAccounts')}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AI-Powered NGO Analytics (item 17) */}
        {activeTab === 'analytics' && (
          <div>
            <h2 className="font-serif text-xl font-bold text-charcoal mb-4">{t('admin.aiAnalyticsTitle')}</h2>
            {analytics ? (
              <>
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="card p-5 border-l-4 border-red-500">
                    <div className="text-3xl font-bold text-charcoal">{analytics.highPriorityActiveCount}</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{t('admin.highPriorityActive')}</div>
                  </div>
                  <div className="card p-5 border-l-4 border-yellow-500">
                    <div className="text-3xl font-bold text-charcoal">{analytics.suspiciousSosCount}</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{t('admin.flaggedReview')}</div>
                  </div>
                  <div className="card p-5 border-l-4 border-blue-500">
                    <div className="text-3xl font-bold text-charcoal">{analytics.demandForecastByLocation.length}</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{t('admin.locationsForecast')}</div>
                  </div>
                </div>

                <h3 className="font-bold text-charcoal mb-2">{t('admin.trendingTitle')}</h3>
                <div className="card overflow-hidden mb-6">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-charcoal text-white">
                      <th className="text-left px-4 py-2 text-xs uppercase">{t('admin.category')}</th>
                      <th className="text-left px-4 py-2 text-xs uppercase">{t('admin.requests')}</th>
                      <th className="text-left px-4 py-2 text-xs uppercase">{t('admin.changeVsPrior')}</th>
                    </tr></thead>
                    <tbody>
                      {analytics.trendingCategories.map((c, i) => (
                        <tr key={c.category} className={i % 2 === 0 ? 'bg-white' : 'bg-cream'}>
                          <td className="px-4 py-2 font-bold text-charcoal">{c.category}</td>
                          <td className="px-4 py-2">{c.requestsLast30Days}</td>
                          <td className={`px-4 py-2 font-bold ${c.changeVsPrevious30Days > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {c.changeVsPrevious30Days > 0 ? '▲' : '▼'} {Math.abs(c.changeVsPrevious30Days)}%
                          </td>
                        </tr>
                      ))}
                      {analytics.trendingCategories.length === 0 && (
                        <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">{t('admin.noRequests30')}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <h3 className="font-bold text-charcoal mb-2">{t('admin.forecastTitle')}</h3>
                <div className="card overflow-hidden">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-charcoal text-white">
                      <th className="text-left px-4 py-2 text-xs uppercase">{t('admin.location')}</th>
                      <th className="text-left px-4 py-2 text-xs uppercase">{t('admin.predictedFood')}</th>
                      <th className="text-left px-4 py-2 text-xs uppercase">{t('admin.predictedWater')}</th>
                    </tr></thead>
                    <tbody>
                      {analytics.demandForecastByLocation.map((d, i) => (
                        <tr key={d.location} className={i % 2 === 0 ? 'bg-white' : 'bg-cream'}>
                          <td className="px-4 py-2 font-bold text-charcoal">{d.location}</td>
                          <td className="px-4 py-2">{d.predictedFoodKg}</td>
                          <td className="px-4 py-2">{d.predictedWaterLitres}</td>
                        </tr>
                      ))}
                      {analytics.demandForecastByLocation.length === 0 && (
                        <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">{t('admin.noLocationData')}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-gray-400 mt-3">{analytics.note}</p>
              </>
            ) : (
              <p className="text-sm text-gray-400">{t('admin.analyticsUnavailable')}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
