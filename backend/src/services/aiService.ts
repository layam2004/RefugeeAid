import axios from 'axios';
import { fetchNearbyBalanced, OverpassPlace } from './locationService';
import { classifyEmergencyText } from '../ml/emergencyClassifier';
import { translateText, isTranslationConfigured } from './translationService';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'bn' | 'ne' | 'ur' | 'si' | 'ta';

// ─── Emergency detection ───────────────────────────────────────────────────
const EMERGENCY_KEYWORDS = {
  HIGH: [
    'danger','dying','dead','attack','shoot','bomb','fire','flood',
    'help me','emergency','critical','urgent','sos','bleeding','wounded',
    'injured','rape','violence','kidnap','trapped','suicide','kill',
  ],
  MEDIUM: [
    'sick','ill','medical','hospital','medicine','pain','hurt','unsafe',
    'scared','threat','no food','starving','no water','no shelter',
    'homeless','lost','alone','cold','fever','infection',
  ],
  LOW: [
    'need help','assistance','support','resources','information',
    'where','how to','legal','document','refugee','asylum',
  ],
};

export const detectEmergencyLevel = (text: string): 'LOW' | 'MEDIUM' | 'HIGH' | null => {
  const lower = text.toLowerCase();
  for (const kw of EMERGENCY_KEYWORDS.HIGH)   { if (lower.includes(kw)) return 'HIGH'; }
  for (const kw of EMERGENCY_KEYWORDS.MEDIUM) { if (lower.includes(kw)) return 'MEDIUM'; }
  for (const kw of EMERGENCY_KEYWORDS.LOW)    { if (lower.includes(kw)) return 'LOW'; }
  return null;
};

// ─── Intent detection ──────────────────────────────────────────────────────
type Intent =
  | 'emergency_high'
  | 'emergency_medium'
  | 'food'
  | 'shelter'
  | 'medical'
  | 'legal'
  | 'safety'
  | 'greeting'
  | 'thanks'
  | 'followup'
  | 'general';

const detectIntent = (msg: string, history: Array<{ role: string; content: string }>): Intent => {
  const lower = msg.toLowerCase();
  const level = detectEmergencyLevel(msg);
  if (level === 'HIGH')   return 'emergency_high';
  if (level === 'MEDIUM') return 'emergency_medium';

  if (/\b(food|eat|hungry|meal|starv|ration)\b/.test(lower))                            return 'food';
  if (/\b(shelter|house|sleep|home|accommodat|stay|roof|homeless)\b/.test(lower))       return 'shelter';
  if (/\b(medical|doctor|hospital|clinic|sick|pain|medicine|health|fever|inject)\b/.test(lower)) return 'medical';
  if (/\b(legal|document|status|asylum|refugee|visa|deportat|rights|lawyer|id)\b/.test(lower))   return 'legal';
  if (/\b(safe|fear|afraid|threat|danger|protect|escape|run|hide)\b/.test(lower))               return 'safety';
  if (/\b(thank|thanks|okay|ok|got it|understand|great|perfect|helpful)\b/.test(lower))          return 'thanks';
  if (/\b(hi|hello|hey|good morning|good evening|greet)\b/.test(lower) && history.length < 2)   return 'greeting';
  if (history.length > 2)                                                                         return 'followup';
  return 'general';
};

// ─── Conversation state extraction ─────────────────────────────────────────
interface ConvState {
  hasSharedLocation  : boolean;
  primaryNeed        : string | null;
  questionAsked      : string | null;
  turnCount          : number;
}

const extractConvState = (history: Array<{ role: string; content: string }>): ConvState => {
  const userMessages = history.filter(h => h.role === 'user').map(h => h.content.toLowerCase());
  const allText = userMessages.join(' ');

  return {
    hasSharedLocation: /\b(lat|lon|location|coordinates|gps|near me)\b/.test(allText),
    primaryNeed: userMessages.length > 0
      ? detectIntent(userMessages[userMessages.length - 1], history) as string
      : null,
    questionAsked: history.length > 1 ? history[history.length - 1].content : null,
    turnCount: userMessages.length,
  };
};

// ─── Response builder ─────────────────────────────────────────────────────
const RESPONSE_POOL: Record<string, string[]> = {
  food_ask_more: [
    'How many people need food assistance — just yourself, or a family?',
    'Are you looking for an immediate meal today, or ongoing food support?',
    'Do you have any dietary restrictions I should know about?',
    'Is there a specific area you are currently in, so I can find the closest food center?',
  ],
  shelter_ask_more: [
    'How many people need shelter — just you, or do you have children or family with you?',
    'Do you need shelter available tonight, or are you planning ahead?',
    'Are you currently in the city, or in a more rural area?',
    'Do you have any ID documents with you? It helps, though it is not always required.',
  ],
  medical_ask_more: [
    'Is this a medical emergency right now, or are you looking for ongoing care?',
    'Are you looking for mental health support, physical treatment, or medication?',
    'Do you have any health insurance or identification documents with you?',
    'Has this condition been ongoing, or did it start recently?',
  ],
  legal_ask_more: [
    'Are you dealing with an asylum application, documentation issue, or something else?',
    'Have you already registered with UNHCR or local authorities?',
    'Are you looking for help with family reunification or individual status?',
    'Do you currently have any identification documents with you?',
  ],
};

const pickRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

const generateSmartFallbackResponse = (
  message: string,
  history: Array<{ role: string; content: string }>
): string => {
  const intent   = detectIntent(message, history);
  const convState = extractConvState(history);
  const { turnCount } = convState;

  // ── HIGH emergency ────────────────────────────────────────────────────────
  if (intent === 'emergency_high') {
    return `🚨 EMERGENCY DETECTED — I have alerted our support team immediately.

Please call emergency services RIGHT NOW:
• 911 (US / Canada)
• 999 (UK)
• 112 (Europe / International)
• 100 (India - Police) · 102 (Ambulance)

While waiting for help:
• Stay in a safe, visible location
• Do not confront any threat alone
• Keep your phone charged and with you
• Lock yourself in a room if there is immediate danger

I have logged this alert as HIGH PRIORITY. Our team will contact you shortly.

Are you currently in a physically safe place? Please tell me your exact situation so I can guide you better.`;
  }

  // ── MEDIUM emergency ──────────────────────────────────────────────────────
  if (intent === 'emergency_medium') {
    const followUp = turnCount > 1
      ? 'You mentioned this earlier — has your situation changed or gotten worse?'
      : 'Can you tell me more about your situation so I can give you the most relevant help?';
    return `⚠️ I can see you need urgent assistance. I have flagged this to our support team.

Here is what you can do right now:
1. Go to the Resources page → select the type of help you need
2. Click "Find Near Me" to see the closest facilities sorted by distance
3. Each resource has a "Get Directions" button to guide you there directly

If your situation gets worse, call local emergency services immediately.

${followUp}`;
  }

  // ── Food ─────────────────────────────────────────────────────────────────
  if (intent === 'food') {
    const followUp = pickRandom(RESPONSE_POOL.food_ask_more);
    if (turnCount > 2) {
      return `I remember you need food assistance. Here are your next steps:
1. Go to Resources → Food Centers and click "Find Near Me"
2. Results are sorted by distance — nearest center is at the top
3. Each listing shows hours, phone number, and a "Get Directions" button
4. Most centers serve free meals without requiring documentation

${followUp}`;
    }
    return `🍽️ I can help you find food assistance right away!

Immediate options:
• Visit Resources → Food Centers to see what is available near you
• Most food banks serve free meals from 8 AM to 6 PM daily
• No documentation is usually required
• Some shelters provide meals even if you are not staying there

Click "Find Near Me" on the Resources page to see the closest options sorted by distance — each card has a "Get Directions" button to open Google Maps.

${followUp}`;
  }

  // ── Shelter ───────────────────────────────────────────────────────────────
  if (intent === 'shelter') {
    const followUp = pickRandom(RESPONSE_POOL.shelter_ask_more);
    if (turnCount > 2) {
      return `Let me help you find shelter quickly.
1. Resources → Shelters → click "Find Near Me"
2. Results are nearest-first with distance shown on each card
3. Click "Get Directions" to open Google Maps navigation
4. Call ahead if possible — shelters sometimes fill up in evenings

${followUp}`;
    }
    return `🏠 Finding safe shelter is my top priority for you.

Steps to take now:
1. Go to Resources → Shelters and click "Find Near Me"
2. The results are sorted by distance — nearest shelter is at the top
3. Each card has "Open in Maps" and "Get Directions" buttons
4. Bring any ID you have — it helps, but is not always required

Types of shelter available:
• Emergency shelters (immediate, tonight)
• Transitional housing (weeks to months)
• Family-specific accommodation
• Refugee-designated programs

${followUp}`;
  }

  // ── Medical ───────────────────────────────────────────────────────────────
  if (intent === 'medical') {
    const followUp = pickRandom(RESPONSE_POOL.medical_ask_more);
    if (turnCount > 2) {
      return `For medical help, the fastest path is:
1. Resources → Hospitals → "Find Near Me"
2. Nearest hospital or clinic will be at the top of the list
3. Click "Get Directions" for immediate navigation
4. Emergency rooms cannot legally refuse care — go if it is urgent

${followUp}`;
    }
    return `🏥 Your health is the priority — let me help you find medical care.

For urgent needs:
• Go to the nearest emergency room — they cannot refuse emergency care
• Resources → Hospitals shows clinics sorted by distance from you
• Many offer free or low-cost care for refugees and displaced persons

For non-urgent care:
• Community health centers use sliding-scale fees based on income
• Free clinics operate in most cities
• Mental health support is also available through support centers

${followUp}`;
  }

  // ── Legal ─────────────────────────────────────────────────────────────────
  if (intent === 'legal') {
    const followUp = pickRandom(RESPONSE_POOL.legal_ask_more);
    return `📋 Legal assistance is available to you at no cost.

Free legal resources:
• UNHCR (UN Refugee Agency) — free consultations worldwide
• Legal aid NGOs — check Resources → Support on this platform
• University legal clinics often specialize in immigration
• Most countries have government-funded legal aid for asylum seekers

Important: Never pay for legal advice without verifying the person is a licensed attorney.

What you will typically need:
• Any ID or travel documents you have (even expired)
• A description of your situation and home country conditions
• Details of any previous applications or decisions

${followUp}`;
  }

  // ── Safety ────────────────────────────────────────────────────────────────
  if (intent === 'safety') {
    return `🛡️ Your safety is the most important thing. I am here to help.

If you are in immediate danger right now:
• Call emergency services: 911 / 999 / 112 / 100 (India)
• Move to a public place with other people
• Contact local police for protection

Our support:
• Your location alert has been flagged to our monitoring team
• Safety shelters are listed under Resources → Shelters
• Confidential support lines are available 24/7
• You do not need to face this alone

Can you tell me more about what is happening? Are you currently in a safe location?`;
  }

  // ── Thanks ────────────────────────────────────────────────────────────────
  if (intent === 'thanks') {
    return `You are welcome — I am glad I could help. 😊

Is there anything else you need? I can help you with:
• 🏥 Finding nearby medical care
• 🏠 Locating emergency shelters
• 🍽️ Food assistance centers
• 📋 Legal aid and documentation
• 🚨 Emergency support

Just let me know what you need next.`;
  }

  // ── Greeting ──────────────────────────────────────────────────────────────
  if (intent === 'greeting') {
    return `Hello! Welcome to OpenHEART — I am your AI support assistant, available 24/7. 🤝

I can help you with:
• 🏥 Medical help — hospitals and clinics near you
• 🏠 Shelter — emergency and transitional housing
• 🍽️ Food assistance — free meals and food banks
• 📋 Legal aid — asylum, documentation, rights
• 🚨 Emergency support — immediate crisis response

What do you need most urgently right now? Please describe your situation and I will guide you to the right resources.`;
  }

  // ── Follow-up (continuing conversation) ──────────────────────────────────
  if (intent === 'followup') {
    const lastAssistant = history.filter(h => h.role === 'assistant').pop()?.content || '';
    const prevIntent = history
      .filter(h => h.role === 'user')
      .slice(-3)
      .map(h => detectIntent(h.content, []))
      .find(i => !['followup', 'general', 'greeting', 'thanks'].includes(i));

    if (prevIntent === 'food') {
      return `Based on what you have told me, here is your food assistance plan:
1. Open the Resources page and select "Food Centers"
2. Click "Find Near Me" — results appear sorted by distance
3. The nearest center will be at the top with a "Get Directions" button
4. Most centers operate 8 AM–6 PM without requiring documentation

Is there anything specific about your dietary needs or situation I should factor in?`;
    }
    if (prevIntent === 'shelter') {
      return `To continue getting you shelter help:
1. Go to Resources → Shelters → "Find Near Me"
2. Call the nearest shelter before arriving if possible
3. Evening spots fill up quickly — the earlier the better
4. Family shelters are separate from individual ones

What is your most urgent timeline — do you need shelter tonight?`;
    }
    if (prevIntent === 'medical') {
      return `For your medical needs, the most direct path:
1. Resources → Hospitals → "Find Near Me"
2. Nearest facility shown at top with phone and directions
3. For emergencies, go directly — you cannot be turned away
4. For ongoing treatment, ask about refugee health programs

Is there a specific medical issue I can give you more specific guidance on?`;
    }

    return `I am following up on what you shared. Based on our conversation, it seems like you may need ${convState.primaryNeed || 'general'} assistance.

Here is what I recommend:
• Use the Resources page and click "Find Near Me" for real-time nearby results
• Each resource card has "Open in Maps" and "Get Directions" buttons
• For urgent needs, always call ahead using the phone numbers listed

What specific part of your situation would you like to address first?`;
  }

  // ── General ───────────────────────────────────────────────────────────────
  return `Thank you for reaching out. I want to make sure I connect you with the right help.

Here is what is available through our platform:
• 🏥 Medical care — hospitals and clinics, sorted by distance from you
• 🏠 Shelter — emergency and transitional housing options
• 🍽️ Food — free meals and food banks near your location
• 📋 Legal aid — free support for asylum, documentation, rights
• 🚨 Emergency — immediate crisis response

${turnCount > 1
  ? 'Based on our conversation, could you tell me more specifically what you need right now?'
  : 'Could you describe your situation in a bit more detail? That will help me give you the most relevant guidance.'}`;
};

// ─── RAG-lite grounding — only reference resources that really exist ───────
// Retrieves REAL nearby resources (same live OSM search used by the
// Resources page) and formats them into a short factual context block. The
// LLM prompt instructs the model to only mention resources from this list
// (or direct the user to the Resources page) — it must never invent shelter,
// hospital, job, or NGO names.
const buildGroundedContext = async (lat?: number, lon?: number): Promise<string> => {
  if (typeof lat !== 'number' || typeof lon !== 'number') return '';
  try {
    const places: OverpassPlace[] = await fetchNearbyBalanced(lat, lon, 5000, 3);
    if (places.length === 0) return '';
    const lines = places.slice(0, 10).map(
      (p) => `- [${p.type}] ${p.name} — ${p.address}${typeof p.distance === 'number' ? ` (${p.distance.toFixed(1)} km away)` : ''}`
    );
    return `\n\nREAL NEARBY RESOURCES (only mention these by name — never invent others):\n${lines.join('\n')}`;
  } catch {
    return ''; // grounding is best-effort; chat still works without it
  }
};

// ─── AI Request Classification + Urgency Detection (reuses the trained model) ─
// Same TF-IDF + Logistic Regression classifier trained for the SOS system
// (see ml/training/train_emergency_classifier.py) — applied here to every
// chat message so NGO/admin tooling and WhatsApp alerts can use a consistent,
// model-based category + urgency signal rather than a second bespoke model.
export interface ChatClassification {
  category: string;
  categoryConfidence: number;
  severity: string;
  severityConfidence: number;
  recommendedAssistance: string;
}

export const classifyChatMessage = (message: string): ChatClassification => {
  const result = classifyEmergencyText(message);
  return {
    category: result.category,
    categoryConfidence: result.categoryConfidence,
    severity: result.severity,
    severityConfidence: result.severityConfidence,
    recommendedAssistance: result.recommendedAssistance,
  };
};

// ─── Main export ──────────────────────────────────────────────────────────
export const getChatResponse = async (
  message: string,
  history: Array<{ role: string; content: string }>,
  options?: { language?: LanguageCode; lat?: number; lon?: number }
): Promise<string> => {
  const language = options?.language || 'en';
  const apiKey = process.env.HUGGINGFACE_API_KEY;

  // Non-English input is translated to English for intent/keyword processing
  // and for the LLM prompt, then the final answer is translated back — this
  // is the actual multilingual pipeline (real translation model), not a
  // fixed phrase table, and it works whether or not the LLM key is set.
  const englishMessage = language === 'en' ? message : await translateText(message, language, 'en');

  if (!apiKey || apiKey === 'your_huggingface_api_key_here') {
    const fallback = generateSmartFallbackResponse(englishMessage, history);
    return language === 'en' ? fallback : translateText(fallback, 'en', language);
  }

  try {
    const groundedContext = await buildGroundedContext(options?.lat, options?.lon);

    const systemPrompt = `You are a compassionate AI assistant for OpenHEART, a refugee assistance platform.
Rules:
1. ALWAYS end every response with a specific follow-up question.
2. NEVER give dead-end responses like "Your request has been noted" or "I understand".
3. Give actionable steps the user can take RIGHT NOW.
4. Vary your responses — never repeat the same phrasing twice.
5. Remember the full conversation context — reference what was said earlier.
6. For emergencies: provide hotline numbers immediately.
7. Keep responses clear and simple — users may not be native English speakers.
8. CRITICAL: Never invent the name of a specific shelter, hospital, job, NGO, or aid program. Only reference specific resources if they appear in the REAL NEARBY RESOURCES list below. If none is provided or none matches, tell the user to check the Resources page or job search instead of naming something you are not certain exists.${groundedContext}`;

    // Send full history for context
    const msgs = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content })),
      { role: 'user', content: englishMessage },
    ];

    const response = await axios.post(
      'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.1',
      {
        inputs: msgs.map(m => `<s>[${m.role.toUpperCase()}] ${m.content}`).join('\n') + '\n<s>[ASSISTANT]',
        parameters: { max_new_tokens: 500, temperature: 0.75, return_full_text: false, do_sample: true },
      },
      {
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        timeout: 30000,
      }
    );

    const raw      = response.data[0]?.generated_text || '';
    const cleaned  = raw.split('<s>[USER]')[0].split('<s>[SYSTEM]')[0].trim();
    const englishReply = cleaned || generateSmartFallbackResponse(englishMessage, history);

    if (language === 'en' || !isTranslationConfigured()) return englishReply;
    return translateText(englishReply, 'en', language);
  } catch {
    const fallback = generateSmartFallbackResponse(englishMessage, history);
    return language === 'en' ? fallback : translateText(fallback, 'en', language);
  }
};
