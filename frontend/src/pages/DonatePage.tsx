import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { useLanguage } from '../context/LanguageContext';

const DonatePage: React.FC = () => {
  const { t, tRaw } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const impactItems = tRaw<{ amt: string; desc: string }[]>('donate.impactItems') || [];
  const otherWays = tRaw<{ icon: string; label: string; desc: string }[]>('donate.otherWays') || [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setSubmitted(true); setLoading(false); }, 1200);
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Header */}
      <div className="bg-primary text-white py-10 px-4 text-center">
        <h1 className="font-serif text-4xl font-bold mb-2">{t('donate.headerTitle')}</h1>
        <p className="text-red-200 text-sm max-w-xl mx-auto">
          {t('donate.headerDesc')}
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-10">

          {/* Donation Section */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal mb-1">{t('donate.makeDonation')}</h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-6">{t('donate.scanSubtitle')}</p>

            <div className="card p-8 text-center mb-6">
              {/* Dummy QR Code */}
              <div className="mx-auto w-48 h-48 bg-white border-4 border-charcoal flex items-center justify-center mb-4 relative overflow-hidden">
                <svg viewBox="0 0 200 200" className="w-full h-full p-2" xmlns="http://www.w3.org/2000/svg">
                  {/* QR pattern simulation */}
                  <rect width="200" height="200" fill="white"/>
                  {/* Corner markers */}
                  <rect x="10" y="10" width="50" height="50" fill="none" stroke="black" strokeWidth="6"/>
                  <rect x="20" y="20" width="30" height="30" fill="black"/>
                  <rect x="140" y="10" width="50" height="50" fill="none" stroke="black" strokeWidth="6"/>
                  <rect x="150" y="20" width="30" height="30" fill="black"/>
                  <rect x="10" y="140" width="50" height="50" fill="none" stroke="black" strokeWidth="6"/>
                  <rect x="20" y="150" width="30" height="30" fill="black"/>
                  {/* Data modules */}
                  {[0,1,2,3,4,5,6,7].map(r => [0,1,2,3,4,5,6,7].map(c => (
                    (r + c) % 2 === 0 &&
                    !(r < 2 && c < 2) && !(r < 2 && c > 5) && !(r > 5 && c < 2)
                  ) ? <rect key={`${r}-${c}`} x={80 + c * 8} y={80 + r * 8} width="7" height="7" fill="black"/> : null))}
                  <text x="100" y="195" textAnchor="middle" fontSize="8" fill="#666">{t('brand.name')}</text>
                </svg>
              </div>
              <p className="font-bold text-charcoal text-lg mb-1">{t('donate.scanToDonate')}</p>
              <p className="text-xs text-gray-500 mb-4">{t('donate.upiMethods')}</p>
              <div className="bg-cream border border-gray-200 py-2 px-4 text-xs text-gray-600 font-mono">
                {t('donate.upiId')}
              </div>
              <p className="text-xs text-gray-400 mt-3 italic">{t('donate.demoNote')}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {['₹100', '₹500', '₹1000'].map(amt => (
                <div key={amt} className="card p-4 text-center border-2 border-primary cursor-pointer hover:bg-primary hover:text-white transition-colors group">
                  <div className="font-bold text-primary group-hover:text-white text-lg">{amt}</div>
                  <div className="text-xs text-gray-500 group-hover:text-red-200">{t('donate.oneTime')}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 card p-5 border-l-4 border-primary">
              <h3 className="font-bold text-charcoal mb-3">{t('donate.providesTitle')}</h3>
              {impactItems.map(i => (
                <div key={i.amt} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                  <span className="text-primary font-bold text-sm w-16 flex-shrink-0">{i.amt}</span>
                  <span className="text-xs text-gray-600">{i.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Volunteer Form */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal mb-1">{t('donate.becomeVolunteer')}</h2>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-6">{t('donate.volunteerSubtitle')}</p>

            {submitted ? (
              <div className="card p-10 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="font-serif text-2xl font-bold text-charcoal mb-2">{t('donate.thankYouPrefix')} {form.name}!</h3>
                <p className="text-gray-600 text-sm mb-4">
                  {t('donate.volunteerReceived1')}{' '}
                  <strong>{form.email}</strong> {t('donate.volunteerReceived2')}
                </p>
                <button
                  onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', message: '' }); }}
                  className="btn-primary py-2 px-6"
                >
                  {t('donate.submitAnother')}
                </button>
              </div>
            ) : (
              <div className="card p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('donate.fullNameLabel')}</label>
                    <input
                      name="name" value={form.name} onChange={handleChange}
                      className="input-field" placeholder={t('donate.fullNamePlaceholder')} required
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('donate.emailLabel')}</label>
                    <input
                      type="email" name="email" value={form.email} onChange={handleChange}
                      className="input-field" placeholder={t('donate.emailPlaceholder')} required
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('donate.phoneLabel')}</label>
                    <input
                      type="tel" name="phone" value={form.phone} onChange={handleChange}
                      className="input-field" placeholder={t('donate.phonePlaceholder')} required
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('donate.howHelpLabel')}</label>
                    <textarea
                      name="message" value={form.message} onChange={handleChange}
                      className="input-field h-28 resize-none"
                      placeholder={t('donate.howHelpPlaceholder')}
                    />
                  </div>

                  <div className="bg-cream border border-gray-200 p-3 text-xs text-gray-500">
                    <strong className="text-charcoal">{t('donate.opportunitiesLabel')}</strong> {t('donate.opportunitiesDesc')}
                  </div>

                  <button type="submit" disabled={loading} className="w-full btn-primary py-3 flex items-center justify-center gap-2">
                    {loading ? (
                      <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('donate.submitting')}</>
                    ) : t('donate.submitApp')}
                  </button>
                </form>
              </div>
            )}

            <div className="card p-5 mt-6 bg-charcoal text-white">
              <h3 className="font-bold mb-3">{t('donate.otherWaysTitle')}</h3>
              {otherWays.map(i => (
                <div key={i.label} className="flex gap-3 py-2 border-b border-gray-700 last:border-0">
                  <span className="text-2xl">{i.icon}</span>
                  <div>
                    <div className="text-sm font-bold">{i.label}</div>
                    <div className="text-xs text-gray-400">{i.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-charcoal text-white py-6 px-4 text-center">
        <span className="font-serif text-xl">{t('brand.name')}</span>
        <p className="text-gray-400 text-xs mt-1">{t('brand.everyAct')}</p>
      </footer>
    </div>
  );
};

export default DonatePage;
