import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useLanguage } from '../context/LanguageContext';

const AboutPage: React.FC = () => {
  const { t, tRaw } = useLanguage();
  const stats = tRaw<{ value: string; label: string }[]>('about.stats') || [];
  const values = tRaw<{ icon: string; title: string; desc: string }[]>('about.values') || [];
  const team = tRaw<{ name: string; role: string; desc: string }[]>('about.team') || [];
  const partners = tRaw<string[]>('about.partners') || [];

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Hero */}
      <div
        className="relative overflow-hidden"
        style={{
          backgroundImage: 'url(/refugee-hero.jpeg)',
          backgroundSize: 'cover', backgroundPosition: 'center',
          minHeight: '280px',
        }}
      >
        <div className="absolute inset-0 bg-black/70" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-white mb-4">
            {t('about.heroTitle')}
          </h1>
          <p className="text-gray-200 text-base max-w-2xl mx-auto">
            {t('about.heroDesc')}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {stats.map(s => (
            <div key={s.label} className="card p-6 text-center border-t-4 border-primary">
              <div className="font-serif text-3xl font-bold text-primary mb-1">{s.value}</div>
              <div className="text-xs text-gray-500 uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Mission */}
        <div className="grid md:grid-cols-2 gap-10 mb-12">
          <div>
            <h2 className="font-serif text-3xl font-bold text-charcoal mb-1">{t('about.missionTitle')}</h2>
            <p className="font-serif text-xl text-primary italic mb-4">{t('about.missionSubtitle')}</p>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">{t('about.missionP1')}</p>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">{t('about.missionP2')}</p>
            <p className="text-sm text-gray-600 leading-relaxed">{t('about.missionP3')}</p>
          </div>
          <div className="space-y-4">
            {values.map(v => (
              <div key={v.title} className="card p-4 flex gap-4">
                <div className="text-3xl flex-shrink-0">{v.icon}</div>
                <div>
                  <h4 className="font-bold text-charcoal text-sm mb-1">{v.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div className="mb-12">
          <h2 className="font-serif text-2xl font-bold text-charcoal mb-1 text-center">{t('about.teamTitle')}</h2>
          <p className="text-xs text-gray-500 uppercase tracking-widest text-center mb-6">{t('about.teamSubtitle')}</p>
          <div className="grid md:grid-cols-2 gap-4">
            {team.map(member => (
              <div key={member.name} className="card p-5 flex gap-4">
                <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                  {member.name[0]}
                </div>
                <div>
                  <div className="font-bold text-charcoal">{member.name}</div>
                  <div className="text-xs text-primary font-bold uppercase tracking-wide mb-1">{member.role}</div>
                  <div className="text-xs text-gray-500 leading-relaxed">{member.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Partners */}
        <div className="card p-8 text-center mb-8">
          <h2 className="font-serif text-2xl font-bold text-charcoal mb-4">{t('about.partnersTitle')}</h2>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500">
            {partners.map(p => (
              <div key={p} className="border border-gray-200 px-4 py-2 text-xs font-bold text-gray-600">{p}</div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-primary text-white p-8 text-center">
          <h2 className="font-serif text-2xl font-bold mb-3">{t('about.ctaTitle')}</h2>
          <p className="text-red-200 text-sm mb-6">{t('about.ctaDesc')}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/donate" className="bg-white text-primary px-6 py-3 font-bold uppercase text-sm hover:bg-cream transition-colors">{t('about.donateNow')}</Link>
            <Link to="/contact" className="border border-white text-white px-6 py-3 font-bold uppercase text-sm hover:bg-white hover:text-primary transition-colors">{t('about.contactUs')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
