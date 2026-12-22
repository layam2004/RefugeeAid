import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { INDIAN_ENCYCLOPEDIA_PLACES, type EncyclopediaCategory } from '../data/indianEncyclopedia';
import { localizeEncyclopediaPlace } from '../data/indianEncyclopediaZh';
import { useLanguage } from '../context/LanguageContext';

const getFactGroupKey = (category: EncyclopediaCategory): string => {
  if (category === 'Indian Food') return 'Indian Food';
  if (category === 'Currency (Coins & Notes)') return 'Currency (Coins & Notes)';
  if (category === 'Rivers of India') return 'Rivers of India';
  return 'default';
};

const getArchitectureHeadingKey = (category: EncyclopediaCategory): string => {
  if (category === 'Indian Food') return 'encyclopedia.architectureFood';
  if (category === 'Currency (Coins & Notes)') return 'encyclopedia.architectureCurrency';
  if (category === 'Rivers of India') return 'encyclopedia.architectureRiver';
  return 'encyclopedia.architectureDefault';
};

const EncyclopediaDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language, t } = useLanguage();
  const rawPlace = INDIAN_ENCYCLOPEDIA_PLACES.find((p) => p.slug === slug);
  const place = useMemo(
    () => (rawPlace ? localizeEncyclopediaPlace(rawPlace, language) : undefined),
    [rawPlace, language]
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (!place) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-3">
            {t('encyclopedia.notFoundTitle')}
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            {t('encyclopedia.notFoundPrefix')} &quot;{slug}&quot; {t('encyclopedia.notFoundSuffix')}
          </p>
          <Link to="/encyclopedia" className="btn-primary inline-block py-3 px-6">
            {t('encyclopedia.backToEncyclopedia')}
          </Link>
        </div>
      </div>
    );
  }

  const activeImg = place.images[activeImageIdx] || place.images[0];
  const factGroup = getFactGroupKey(place.category);
  const sameCategoryOthers = INDIAN_ENCYCLOPEDIA_PLACES.filter(
    (p) => p.slug !== place.slug && p.category === place.category
  );
  const fallbackOthers = INDIAN_ENCYCLOPEDIA_PLACES.filter(
    (p) => p.slug !== place.slug && p.category !== place.category
  );
  const otherPlaces = [...sameCategoryOthers, ...fallbackOthers]
    .slice(0, 6)
    .map((p) => localizeEncyclopediaPlace(p, language));

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Hero Banner */}
      <div className="relative overflow-hidden" style={{ height: '360px' }}>
        <img
          src={place.coverImage}
          alt={place.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-xs uppercase tracking-widest bg-primary text-white font-bold px-3 py-1 mb-3">
            {t(`encyclopedia.categories.${place.category}`)}
          </span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-white mb-2">
            {place.name}
          </h1>
          <p className="text-gray-200 text-sm md:text-base">
            {place.location}, {place.state} · {place.era}
          </p>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-cream-dark border-b border-gray-200 py-2.5 px-4">
        <div className="max-w-5xl mx-auto text-xs text-gray-500 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-primary">{t('nav.home')}</Link>
          <span>›</span>
          <Link to="/encyclopedia" className="hover:text-primary">{t('encyclopedia.eyebrow')}</Link>
          <span>›</span>
          <span className="text-charcoal font-bold">{place.name}</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Quick Facts */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card p-4 border-t-4 border-primary">
            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">
              {t(`encyclopedia.factLabels.${factGroup}.f1`)}
            </div>
            <div className="text-sm font-bold text-charcoal">{place.location}</div>
          </div>
          <div className="card p-4 border-t-4 border-primary">
            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">
              {t(`encyclopedia.factLabels.${factGroup}.f2`)}
            </div>
            <div className="text-sm font-bold text-charcoal">{place.state}</div>
          </div>
          <div className="card p-4 border-t-4 border-primary">
            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">
              {t(`encyclopedia.factLabels.${factGroup}.f3`)}
            </div>
            <div className="text-sm font-bold text-charcoal">{place.era}</div>
          </div>
          <div className="card p-4 border-t-4 border-primary">
            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">
              {t(`encyclopedia.factLabels.${factGroup}.f4`)}
            </div>
            <div className="text-sm font-bold text-charcoal">
              {place.unesco || t(`encyclopedia.factLabels.${factGroup}.f4Default`)}
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="card p-6 mb-8">
          <h2 className="font-serif text-2xl font-bold text-charcoal mb-4">
            {t('encyclopedia.imagesOf')} {place.name}
          </h2>
          <div className="overflow-hidden bg-gray-100 border border-gray-200 mb-4" style={{ maxHeight: '460px' }}>
            <img
              src={activeImg.src}
              alt={activeImg.caption}
              className="w-full h-[380px] md:h-[440px] object-cover"
            />
          </div>
          <p className="text-xs text-gray-600 italic mb-4">{activeImg.caption}</p>

          <div className="grid grid-cols-3 gap-3">
            {place.images.map((img, idx) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`overflow-hidden border-2 transition-all text-left ${
                  idx === activeImageIdx
                    ? 'border-primary shadow-sm'
                    : 'border-gray-200 opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={img.src}
                  alt={img.caption}
                  className="w-full h-24 md:h-28 object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Descriptions */}
        <div className="space-y-6 mb-10">
          <div className="card p-6 border-l-4 border-primary">
            <h2 className="font-serif text-xl font-bold text-charcoal mb-2">{t('encyclopedia.overview')}</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{place.overview}</p>
          </div>

          <div className="card p-6">
            <h2 className="font-serif text-xl font-bold text-charcoal mb-2">{t('encyclopedia.history')}</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{place.history}</p>
          </div>

          <div className="card p-6">
            <h2 className="font-serif text-xl font-bold text-charcoal mb-2">
              {t(getArchitectureHeadingKey(place.category))}
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed">{place.architecture}</p>
          </div>

          <div className="card p-6">
            <h2 className="font-serif text-xl font-bold text-charcoal mb-3">
              {t('encyclopedia.highlights')}
            </h2>
            <ul className="space-y-2">
              {place.highlights.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="w-6 h-6 bg-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-center mb-12">
          <Link to="/encyclopedia" className="btn-primary inline-block py-3 px-8">
            {t('encyclopedia.backToEncyclopedia')}
          </Link>
        </div>

        {/* Explore More */}
        <div className="border-t border-gray-200 pt-8">
          <h2 className="font-serif text-2xl font-bold text-charcoal mb-4">
            {t('encyclopedia.moreTitle')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {otherPlaces.map((other) => (
              <Link
                key={other.slug}
                to={`/encyclopedia/${other.slug}`}
                className="card overflow-hidden group hover:border-primary border border-gray-200 transition-colors"
              >
                <div className="h-32 overflow-hidden bg-gray-100">
                  <img
                    src={other.coverImage}
                    alt={other.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3">
                  <div className="text-xs font-bold text-charcoal group-hover:text-primary">
                    {other.name}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    {other.location}, {other.state}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EncyclopediaDetailPage;
