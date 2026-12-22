import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { useLanguage } from '../context/LanguageContext';
import { emergencyAPI } from '../services/api';
import { EMERGENCY_TYPE_KEYS } from '../i18n/translations';
import type { EmergencyType, EmergencyAnalysis } from '../types';

// Canonical values sent to/stored by the backend — always English, never translated.
const EMERGENCY_TYPES: EmergencyType[] = [
  'Medical Emergency',
  'Safety / Danger',
  'Shelter Emergency',
  'Food Emergency',
  'Other',
];

// Maps the AI classifier's 8 categories (see backend/src/ml) onto this
// project's existing 5-value emergency type enum, for the "Use this" button.
const AI_CATEGORY_TO_EMERGENCY_TYPE: Record<string, EmergencyType> = {
  Medical: 'Medical Emergency',
  Shelter: 'Shelter Emergency',
  Food: 'Food Emergency',
  Violence: 'Safety / Danger',
  Legal: 'Other',
  Employment: 'Other',
  Transportation: 'Other',
  Other: 'Other',
};

// User clicks SOS -> latest location auto-detected -> choose emergency type
// -> confirm -> send. Only ever rendered for the 'user' (refugee) role.
const SosButton: React.FC = () => {
  const { user } = useAuth();
  const { getLocation } = useGeolocation();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'type' | 'confirm' | 'sending' | 'sent' | 'error'>('type');
  const [emergencyType, setEmergencyType] = useState<EmergencyType | null>(null);
  const [groupSize, setGroupSize] = useState(1);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locError, setLocError] = useState('');
  const [sendError, setSendError] = useState('');

  // AI Emergency Classification (optional, additive) — see backend/src/ml.
  const [description, setDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<EmergencyAnalysis | null>(null);
  const [analyzeError, setAnalyzeError] = useState('');

  if (!user || user.role !== 'user') return null;

  const handleOpen = async () => {
    setOpen(true);
    setStep('type');
    setEmergencyType(null);
    setGroupSize(1);
    setLocError('');
    setSendError('');
    setCoords(null);
    setDescription('');
    setAiResult(null);
    setAnalyzeError('');
    try {
      // Always fetch the freshest live location — never ask the user to type coordinates.
      const pos = await getLocation();
      setCoords(pos);
    } catch {
      setLocError(t('sos.locationUnavailable'));
    }
  };

  const handleAnalyze = async () => {
    if (!description.trim()) return;
    setAnalyzing(true);
    setAnalyzeError('');
    try {
      const res = await emergencyAPI.analyze(description);
      setAiResult(res.data);
    } catch {
      setAnalyzeError('AI analysis is unavailable right now — you can still select a type manually.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUseAiSuggestion = () => {
    if (!aiResult) return;
    const mapped = AI_CATEGORY_TO_EMERGENCY_TYPE[aiResult.category] || 'Other';
    handleSelectType(mapped);
  };

  const handleSelectType = (type: EmergencyType) => {
    setEmergencyType(type);
    setStep('confirm');
  };

  const handleConfirm = async () => {
    setStep('sending');
    setSendError('');
    try {
      await emergencyAPI.create({
        // The message stored in the DB stays in canonical English so
        // NGO/Volunteer/Admin dashboards remain consistent regardless of the
        // reporting user's chosen display language.
        message: `SOS: ${emergencyType}`,
        emergencyType: emergencyType || 'Other',
        priority: 'HIGH',
        location: coords || undefined,
        groupSize,
        description: description.trim() || undefined,
      });
      setStep('sent');
      setTimeout(() => setOpen(false), 3000);
    } catch {
      setSendError(t('sos.sendFailed'));
      setStep('error');
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-40 bg-red-700 hover:bg-red-800 text-white rounded-full w-20 h-20 flex flex-col items-center justify-center font-bold shadow-2xl animate-pulse"
        aria-label="Send SOS emergency alert"
      >
        <span className="text-2xl">🚨</span>
        <span className="text-[10px] uppercase">SOS</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full p-6">
            {step === 'type' && (
              <>
                <h3 className="font-serif text-xl font-bold text-red-700 mb-1">🚨 {t('sos.sendSos')}</h3>
                <p className="text-xs text-gray-500 mb-4">
                  {coords ? `📍 ${t('sos.locationDetected')}` : locError || t('sos.detectingLocation')}
                </p>

                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  {t('sos.peopleWithYou')}
                </label>
                <input
                  type="number"
                  min={1}
                  value={groupSize}
                  onChange={(e) => setGroupSize(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="input-field mb-4"
                />

                {/* AI Emergency Classification — optional free-text analysis (see backend/src/ml) */}
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-1">
                  {t('sosExtra.describeLabel')}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field mb-2 resize-none"
                  rows={2}
                  placeholder={t('sosExtra.describePlaceholder')}
                />
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={!description.trim() || analyzing}
                  className="text-xs border border-primary text-primary px-3 py-1.5 font-bold uppercase hover:bg-primary hover:text-white transition-colors disabled:opacity-40 mb-3"
                >
                  {analyzing ? t('sosExtra.analyzing') : t('sosExtra.analyzeBtn')}
                </button>
                {analyzeError && <p className="text-xs text-red-500 mb-3">{analyzeError}</p>}
                {aiResult && (
                  <div className="bg-blue-50 border border-blue-200 px-3 py-2 mb-4 text-xs">
                    <p><strong>{t('sosExtra.emergencyType')}</strong> {aiResult.category} ({Math.round(aiResult.categoryConfidence * 100)}% {t('sosExtra.confidence')})</p>
                    <p><strong>{t('sosExtra.severity')}</strong> {aiResult.severity} ({Math.round(aiResult.severityConfidence * 100)}% {t('sosExtra.confidence')})</p>
                    <p><strong>{t('sosExtra.recommendedAssistance')}</strong> {aiResult.recommendedAssistance}</p>
                    <button
                      type="button"
                      onClick={handleUseAiSuggestion}
                      className="mt-2 text-xs bg-blue-600 text-white px-3 py-1 font-bold uppercase hover:bg-blue-700"
                    >
                      {t('sosExtra.useSuggestion')}
                    </button>
                  </div>
                )}

                <p className="text-xs font-bold uppercase text-gray-600 mb-2">{t('sos.selectEmergencyType')}</p>
                <div className="grid grid-cols-1 gap-2 mb-2">
                  {EMERGENCY_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => handleSelectType(type)}
                      className="text-left px-3 py-2 border border-gray-300 hover:border-red-600 hover:bg-red-50 text-sm font-bold text-charcoal"
                    >
                      {t(EMERGENCY_TYPE_KEYS[type])}
                    </button>
                  ))}
                </div>
                <button onClick={() => setOpen(false)} className="text-xs text-gray-500 underline mt-2">{t('common.cancel')}</button>
              </>
            )}

            {step === 'confirm' && (
              <>
                <h3 className="font-serif text-xl font-bold text-red-700 mb-3">{t('sos.confirmSos')}</h3>
                <p className="text-sm mb-1">{t('sos.emergencyTypeLabel')} <strong>{emergencyType ? t(EMERGENCY_TYPE_KEYS[emergencyType]) : ''}</strong></p>
                <p className="text-sm mb-1">{t('sos.peopleAffected')} <strong>{groupSize}</strong></p>
                {aiResult && (
                  <p className="text-xs text-blue-700 mb-1">🤖 AI: {aiResult.category} / {aiResult.severity} — {aiResult.recommendedAssistance}</p>
                )}
                <p className="text-xs text-gray-500 mb-4">
                  {coords
                    ? `${t('sos.liveLocationLabel')} ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`
                    : t('sos.locationUnavailable')}
                </p>
                <div className="flex gap-2">
                  <button onClick={handleConfirm} className="flex-1 bg-red-700 text-white font-bold uppercase py-2 text-sm hover:bg-red-800">
                    {t('sos.sendSosButton')}
                  </button>
                  <button onClick={() => setStep('type')} className="flex-1 border border-gray-300 font-bold uppercase py-2 text-sm">
                    {t('common.back')}
                  </button>
                </div>
              </>
            )}

            {step === 'sending' && <p className="text-center text-sm py-4">{t('sos.sending')}</p>}
            {step === 'sent' && (
              <p className="text-center text-green-700 font-bold text-sm py-4">
                ✓ {t('sos.sentConfirmation')}
              </p>
            )}
            {step === 'error' && (
              <>
                <p className="text-center text-red-700 font-bold text-sm mb-3">{sendError}</p>
                <button onClick={() => setStep('type')} className="w-full border border-gray-300 font-bold uppercase py-2 text-sm">
                  {t('common.tryAgain')}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default SosButton;
