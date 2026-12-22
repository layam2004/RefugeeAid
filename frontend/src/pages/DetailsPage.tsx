import React from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useLanguage } from '../context/LanguageContext';

const DETAILS_META: Record<string, { icon: string; image: string; ctaTo: string }> = {
  safety: {
    icon: '🛡️',
    image: '/images/safety.jpg',
    ctaTo: '/emergency',
  },
  supplies: {
    icon: '📦',
    image: '/supply.jpeg',
    ctaTo: '/resources',
  },
  education: {
    icon: '📚',
    image: '/images/education.jpg',
    ctaTo: '/chat',
  },
  meals: {
    icon: '🍽️',
    image: '/images/meals.jpg',
    ctaTo: '/resources',
  },
};

interface LocalizedDetailItem {
  title: string;
  shortLabel: string;
  tagline: string;
  intro: string;
  sections: { heading: string; body: string }[];
  ctaLabel: string;
}

const DetailsPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const { t, tRaw } = useLanguage();
  const meta = type ? DETAILS_META[type] : null;
  const allItems = tRaw<Record<string, LocalizedDetailItem>>('details.items') || {};
  const data = type && meta ? allItems[type] : null;

  if (!data || !meta) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-6">🔍</div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-4">{t('details.notFoundTitle')}</h1>
          <p className="text-gray-500 mb-8">{t('details.notFoundDescPrefix')} &quot;{type}&quot; {t('details.notFoundDescSuffix')}</p>
          <Link to="/" className="btn-primary py-3 px-8">{t('details.backToHome')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden" style={{ height: '320px' }}>
        <img src={meta.image} alt={data.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <div className="text-5xl mb-3">{meta.icon}</div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-white mb-3">{data.title}</h1>
          <p className="text-gray-200 text-sm md:text-base italic max-w-xl">{data.tagline}</p>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-cream-dark border-b border-gray-200 py-2 px-4">
        <div className="max-w-4xl mx-auto text-xs text-gray-500">
          <Link to="/" className="hover:text-primary">{t('nav.home')}</Link>
          <span className="mx-2">›</span>
          <span className="text-charcoal font-bold">{data.title}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Intro */}
        <div className="card p-8 mb-8 border-l-4 border-primary">
          <p className="text-gray-700 leading-relaxed text-base">{data.intro}</p>
        </div>

        {/* Sections */}
        <div className="space-y-6 mb-10">
          {data.sections.map((sec, i) => (
            <div key={i} className="card p-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-primary text-white flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div>
                  <h3 className="font-bold text-charcoal text-lg mb-2">{sec.heading}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{sec.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-charcoal text-white p-8 text-center">
          <h2 className="font-serif text-2xl font-bold mb-3">{t('details.needHelpTitle')}</h2>
          <p className="text-gray-300 text-sm mb-6">{t('details.needHelpDesc')}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to={meta.ctaTo} className="bg-primary hover:bg-primary-dark text-white px-8 py-3 font-bold uppercase text-sm transition-colors">
              {data.ctaLabel}
            </Link>
            <Link to="/" className="border border-white text-white px-8 py-3 font-bold uppercase text-sm hover:bg-white hover:text-charcoal transition-colors">
              {t('details.backToHome')}
            </Link>
          </div>
        </div>
      </div>

      {/* Other categories */}
      <div className="bg-cream-dark py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-serif text-xl font-bold text-charcoal mb-4 text-center">{t('details.exploreOther')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(DETAILS_META)
              .filter(([k]) => k !== type)
              .map(([k, m]) => (
                <Link key={k} to={`/details/${k}`}
                  className="card p-4 text-center hover:border-primary border-2 border-transparent transition-colors group">
                  <div className="text-3xl mb-2">{m.icon}</div>
                  <div className="text-xs font-bold uppercase tracking-wide text-charcoal group-hover:text-primary">
                    {allItems[k]?.shortLabel || k}
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsPage;
