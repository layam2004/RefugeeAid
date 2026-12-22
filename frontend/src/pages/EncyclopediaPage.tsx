import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import {
  INDIAN_ENCYCLOPEDIA_PLACES,
  type EncyclopediaCategory,
} from '../data/indianEncyclopedia';
import { localizeEncyclopediaPlace } from '../data/indianEncyclopediaZh';
import { useLanguage } from '../context/LanguageContext';

const CATEGORIES: ('All' | EncyclopediaCategory)[] = [
  'All',
  'Monument',
  'Fort & Palace',
  'Temple & Sacred Site',
  'Heritage & Nature',
  'Indian Food',
  'Currency (Coins & Notes)',
  'Rivers of India',
];

const EncyclopediaPage: React.FC = () => {
  const { language, t } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | EncyclopediaCategory>('All');

  const localizedEntries = useMemo(
    () => INDIAN_ENCYCLOPEDIA_PLACES.map((p) => localizeEncyclopediaPlace(p, language)),
    [language]
  );

  const filteredPlaces = useMemo(() => {
    const q = search.trim().toLowerCase();
    return localizedEntries.filter((place, idx) => {
      const raw = INDIAN_ENCYCLOPEDIA_PLACES[idx];
      const matchesCat =
        selectedCategory === 'All' || place.category === selectedCategory;
      const matchesQuery =
        !q ||
        place.name.toLowerCase().includes(q) ||
        place.location.toLowerCase().includes(q) ||
        place.state.toLowerCase().includes(q) ||
        place.shortDescription.toLowerCase().includes(q) ||
        raw.name.toLowerCase().includes(q) ||
        raw.location.toLowerCase().includes(q) ||
        raw.state.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [search, selectedCategory, localizedEntries]);

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Header */}
      <div className="bg-charcoal text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-primary font-bold mb-2">
            {t('encyclopedia.eyebrow')}
          </p>
          <h1 className="font-serif text-3xl md:text-5xl font-bold mb-3">
            {t('encyclopedia.title')}
          </h1>
          <p className="text-gray-300 text-sm md:text-base max-w-3xl">
            {t('encyclopedia.subtitlePrefix')} {INDIAN_ENCYCLOPEDIA_PLACES.length} {t('encyclopedia.subtitleSuffix')}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search & Category Filter */}
        <div className="card p-4 mb-8 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('encyclopedia.searchPlaceholder')}
            className="input-field md:max-w-sm"
          />
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-2 font-bold uppercase border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-300 text-charcoal hover:border-primary hover:text-primary bg-white'
                }`}
              >
                {t(`encyclopedia.categories.${cat}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Entries Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlaces.map((place) => (
            <Link
              key={place.slug}
              to={`/encyclopedia/${place.slug}`}
              className="card overflow-hidden group hover:shadow-md hover:border-primary transition-all flex flex-col"
            >
              <div className="h-52 overflow-hidden bg-gray-100 relative">
                <img
                  src={place.coverImage}
                  alt={place.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-charcoal/85 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
                  {t(`encyclopedia.categories.${place.category}`)}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-xs text-primary font-bold uppercase tracking-wider mb-1">
                  {place.location}, {place.state}
                </div>
                <h2 className="font-serif text-xl font-bold text-charcoal group-hover:text-primary transition-colors mb-2">
                  {place.name}
                </h2>
                <p className="text-xs text-gray-600 leading-relaxed flex-1">
                  {place.shortDescription}
                </p>
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold uppercase text-primary">
                  <span>{t('encyclopedia.viewDetails')}</span>
                  <span>→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredPlaces.length === 0 && (
          <div className="card p-12 text-center text-gray-500">
            <p className="text-base font-bold mb-1">{t('encyclopedia.noMatchTitle')}</p>
            <p className="text-xs">{t('encyclopedia.noMatchDesc')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EncyclopediaPage;
