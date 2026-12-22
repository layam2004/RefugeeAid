import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      const home = user.role === 'admin' ? '/admin' : user.role === 'ngo' ? '/ngo' : user.role === 'ngo_volunteer' ? '/volunteer' : '/dashboard';
      navigate(home);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Header */}
      <div className="bg-cream-dark border-b-2 border-primary py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="text-xs uppercase tracking-widest text-gray-500">{t('brand.subtitle')}</span>
          <span className="text-2xl md:text-3xl font-bold font-serif text-charcoal">
            {t('brand.name')}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">{t('brand.emergencySupport')}</p>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Hero image strip */}
          <div className="h-32 bg-gradient-to-r from-charcoal via-gray-700 to-charcoal mb-6 flex items-end p-4 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.1\'%3E%3Ccircle cx=\'30\' cy=\'30\' r=\'4\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
            <p className="text-white font-serif text-xl italic relative z-10">
              {t('authExtra.heroQuote')}
            </p>
          </div>

          <div className="card p-8">
            <h2 className="section-title mb-1">{t('auth.signInTitle')}</h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-6">{t('auth.accessAccount')}</p>

            {error && (
              <div className="bg-red-50 border border-red-300 text-red-700 px-3 py-2 text-sm mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('auth.emailAddress')}</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="input-field" placeholder={t('authExtra.emailPlaceholder')} required />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('auth.password')}</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="input-field" placeholder="••••••••" required />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-primary py-3 flex items-center justify-center gap-2">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> {t('auth.signingIn')}</>
                ) : t('auth.signInButton')}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">
                {t('auth.noAccount')}{' '}
                <Link to="/register" className="text-primary font-bold hover:underline uppercase">{t('auth.registerLink')}</Link>
              </p>
            </div>

            <div className="mt-4 bg-gray-50 border border-gray-200 px-3 py-2 text-xs text-gray-500">
              <p className="font-bold uppercase tracking-wider text-gray-600 mb-1">{t('auth.demoAccounts')}</p>
              <p>{t('authExtra.refugeeDemo')} demo.user@refugeeaid.test</p>
              <p>{t('authExtra.ngoDemo')} demo.ngo@refugeeaid.test</p>
              <p>{t('authExtra.volunteerDemo')} demo.volunteer@refugeeaid.test</p>
              <p>{t('authExtra.adminDemo')} demo.admin@refugeeaid.test</p>
              <p className="mt-1">{t('auth.demoPasswordNote')}</p>
            </div>
          </div>

          {/* Info boxes */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            {[
              { icon: '🏥', label: t('authExtra.infoMedical') },
              { icon: '🏠', label: t('authExtra.infoShelter') },
              { icon: '🍽️', label: t('authExtra.infoFood') },
              { icon: '🚨', label: t('authExtra.infoEmergency') },
            ].map(item => (
              <div key={item.label} className="card p-3 text-center">
                <div className="text-2xl mb-1">{item.icon}</div>
                <div className="text-xs uppercase tracking-wider text-gray-600 font-bold">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="bg-charcoal text-gray-400 text-xs py-4 text-center">
        <p>{t('brand.name')} © 2026 | <span className="hover:text-white cursor-pointer">{t('brand.privacyPolicy')}</span></p>
      </footer>
    </div>
  );
};

export default Login;
