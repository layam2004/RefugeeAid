import React, { useEffect, useState } from 'react';
import { supplyPredictionAPI, medicalAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

// Additive widget for the existing Dashboard (User role only) — surfaces two
// new AI/ML features without a new page: (10) monthly supply prediction and
// (5) medical history text/document submission. Uses the same card/button
// classes as the rest of the dashboard.
const SupplyAndHealthWidget: React.FC = () => {
  const { t } = useLanguage();
  const [prediction, setPrediction] = useState<{
    foodKg: number; waterLitres: number; essentialSuppliesUnits: number;
    healthcareSupplyUnits: number; estimateLabel: string;
  } | null>(null);
  const [predictionNote, setPredictionNote] = useState('');

  const [medText, setMedText] = useState('');
  const [medFile, setMedFile] = useState<File | null>(null);
  const [medSubmitting, setMedSubmitting] = useState(false);
  const [medMessage, setMedMessage] = useState('');

  useEffect(() => {
    supplyPredictionAPI.getMine()
      .then((res) => setPrediction(res.data))
      .catch((err) => {
        const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
        setPredictionNote(message || '');
      });
  }, []);

  const handleMedicalSubmit = async () => {
    if (!medText.trim() && !medFile) return;
    setMedSubmitting(true);
    setMedMessage('');
    try {
      if (medFile) await medicalAPI.submitDocument(medFile);
      else await medicalAPI.submitText(medText);
      setMedMessage(t('supplyWidget.savedSuccess'));
      setMedText('');
      setMedFile(null);
    } catch {
      setMedMessage(t('supplyWidget.savedError'));
    } finally {
      setMedSubmitting(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-4 mb-8">
      {/* Supply prediction (item 10) */}
      <div className="card p-5 border-l-4 border-blue-400">
        <h3 className="font-serif text-lg font-bold text-charcoal mb-1">{t('supplyWidget.supplyTitle')}</h3>
        {prediction ? (
          <>
            <p className="text-xs text-blue-700 font-bold mb-2">{prediction.estimateLabel}</p>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <p>{t('supplyWidget.food')} <strong>{prediction.foodKg} kg</strong></p>
              <p>{t('supplyWidget.water')} <strong>{prediction.waterLitres} L</strong></p>
              <p>{t('supplyWidget.essentials')} <strong>{prediction.essentialSuppliesUnits} {t('supplyWidget.units')}</strong></p>
              <p>{t('supplyWidget.healthcare')} <strong>{prediction.healthcareSupplyUnits} {t('supplyWidget.units')}</strong></p>
            </div>
          </>
        ) : (
          <p className="text-xs text-gray-400">{predictionNote || t('supplyWidget.loading')}</p>
        )}
      </div>

      {/* Medical history upload (item 5) */}
      <div className="card p-5 border-l-4 border-green-400">
        <h3 className="font-serif text-lg font-bold text-charcoal mb-1">{t('supplyWidget.medicalTitle')}</h3>
        <p className="text-xs text-gray-500 mb-2">{t('supplyWidget.medicalDesc')}</p>
        <textarea
          value={medText}
          onChange={(e) => setMedText(e.target.value)}
          className="input-field mb-2 resize-none"
          rows={2}
          placeholder={t('supplyWidget.medicalPlaceholder')}
          disabled={!!medFile}
        />
        <input
          type="file"
          accept="image/*,.pdf"
          onChange={(e) => setMedFile(e.target.files?.[0] || null)}
          className="text-xs mb-2 w-full"
        />
        <button onClick={handleMedicalSubmit} disabled={medSubmitting || (!medText.trim() && !medFile)} className="btn-primary w-full text-xs">
          {medSubmitting ? t('supplyWidget.saving') : t('supplyWidget.saveBtn')}
        </button>
        {medMessage && <p className="text-xs mt-2 text-green-700">{medMessage}</p>}
      </div>
    </div>
  );
};

export default SupplyAndHealthWidget;
