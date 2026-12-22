import axios from 'axios';
import type { LanguageCode } from './aiService';

// ── Multilingual translation for the chatbot ────────────────────────────────
// Uses Meta's NLLB-200 multilingual translation model via the Hugging Face
// Inference API (same HUGGINGFACE_API_KEY already used for the chatbot LLM)
// rather than hardcoded phrase tables — one model covers all 8 supported UI
// languages, so adding a language here doesn't require training/curating a
// new translation table. Fails safe: if no key is configured or the request
// fails, the original text is returned unchanged rather than breaking chat.
const NLLB_LANG_CODES: Record<LanguageCode, string> = {
  en: 'eng_Latn',
  hi: 'hin_Deva',
  kn: 'kan_Knda',
  bn: 'ben_Beng',
  ne: 'npi_Deva',
  ur: 'urd_Arab',
  si: 'sin_Sinh',
  ta: 'tam_Taml',
};

export const isTranslationConfigured = (): boolean => {
  const key = process.env.HUGGINGFACE_API_KEY;
  return !!key && key !== 'your_huggingface_api_key_here';
};

export const translateText = async (
  text: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode
): Promise<string> => {
  if (!text.trim() || sourceLang === targetLang) return text;
  if (!isTranslationConfigured()) return text; // graceful no-op, not a fake translation

  const src = NLLB_LANG_CODES[sourceLang] || 'eng_Latn';
  const tgt = NLLB_LANG_CODES[targetLang] || 'eng_Latn';

  try {
    const { data } = await axios.post(
      'https://api-inference.huggingface.co/models/facebook/nllb-200-distilled-600M',
      { inputs: text, parameters: { src_lang: src, tgt_lang: tgt } },
      {
        headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`, 'Content-Type': 'application/json' },
        timeout: 20000,
      }
    );
    const translated = Array.isArray(data) ? data[0]?.translation_text : undefined;
    return translated || text;
  } catch {
    return text; // fail-safe — never block the conversation on a translation error
  }
};
