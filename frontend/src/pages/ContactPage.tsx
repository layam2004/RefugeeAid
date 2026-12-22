import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { useLanguage } from '../context/LanguageContext';

const ContactPage: React.FC = () => {
  const { t, tRaw } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setSent(true); setLoading(false); }, 1000);
  };

  const contacts = tRaw<{ icon: string; label: string; value: string; sub: string }[]>('contact.items') || [];
  const helplines = tRaw<{ num: string; label: string }[]>('contact.helplines') || [];

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <div className="bg-charcoal text-white py-10 px-4 text-center">
        <h1 className="font-serif text-4xl font-bold mb-2">{t('contact.headerTitle')}</h1>
        <p className="text-gray-300 text-sm">{t('contact.headerSubtitle')}</p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-10">
          {/* Contact Info */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal mb-6">{t('contact.getInTouch')}</h2>
            <div className="space-y-4 mb-8">
              {contacts.map(c => (
                <div key={c.label} className="card p-4 flex gap-4 items-start">
                  <div className="text-3xl flex-shrink-0">{c.icon}</div>
                  <div>
                    <div className="text-xs uppercase tracking-widest text-gray-400 font-bold mb-0.5">{c.label}</div>
                    <div className="font-bold text-charcoal">{c.value}</div>
                    <div className="text-xs text-gray-500">{c.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card p-6 bg-red-700 text-white">
              <h3 className="font-bold text-lg mb-2">{t('contact.lifeThreatTitle')}</h3>
              <p className="text-red-200 text-sm mb-4">{t('contact.lifeThreatDesc')}</p>
              <div className="grid grid-cols-2 gap-2">
                {helplines.map(h => (
                  <a key={h.num} href={`tel:${h.num}`}
                    className="bg-red-900 hover:bg-red-800 py-2 px-3 text-center transition-colors">
                    <div className="font-bold text-lg">{h.num}</div>
                    <div className="text-xs text-red-300">{h.label}</div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal mb-6">{t('contact.sendMessageTitle')}</h2>
            {sent ? (
              <div className="card p-10 text-center">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="font-serif text-2xl font-bold text-charcoal mb-2">{t('contact.messageSentTitle')}</h3>
                <p className="text-gray-500 text-sm mb-6">
                  {t('contact.messageSentPrefix')} {form.name}. {t('contact.messageSentMid')} <strong>{form.email}</strong> {t('contact.messageSentSuffix')}
                </p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  className="btn-primary py-2 px-6">{t('contact.sendAnother')}</button>
              </div>
            ) : (
              <div className="card p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('contact.fullNameLabel')}</label>
                    <input name="name" value={form.name} onChange={handleChange} className="input-field" placeholder={t('contact.namePlaceholder')} required />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('contact.emailLabel')}</label>
                    <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" placeholder={t('contact.emailPlaceholder')} required />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('contact.subjectLabel')}</label>
                    <select name="subject" value={form.subject} onChange={handleChange} className="input-field">
                      <option value="">{t('contact.selectSubject')}</option>
                      <option value="general">{t('contact.subjects.general')}</option>
                      <option value="resources">{t('contact.subjects.resources')}</option>
                      <option value="volunteer">{t('contact.subjects.volunteer')}</option>
                      <option value="donation">{t('contact.subjects.donation')}</option>
                      <option value="partnership">{t('contact.subjects.partnership')}</option>
                      <option value="media">{t('contact.subjects.media')}</option>
                      <option value="other">{t('contact.subjects.other')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">{t('contact.messageLabel')}</label>
                    <textarea name="message" value={form.message} onChange={handleChange}
                      className="input-field h-32 resize-none" placeholder={t('contact.messagePlaceholder')} required />
                  </div>
                  <button type="submit" disabled={loading} className="w-full btn-primary py-3 flex items-center justify-center gap-2">
                    {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('contact.sending')}</> : t('contact.sendMessageBtn')}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Map placeholder */}
        <div className="mt-10 card overflow-hidden">
          <div className="bg-gray-200 h-48 flex items-center justify-center text-gray-500 text-sm">
            <div className="text-center">
              <div className="text-4xl mb-2">📍</div>
              <p className="font-bold">{t('contact.officeLocation')}</p>
              <a href="https://www.google.com/maps/search/?api=1&query=Nungambakkam+Chennai"
                target="_blank" rel="noopener noreferrer"
                className="text-primary text-xs underline mt-1 inline-block">{t('contact.openInMaps')}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
