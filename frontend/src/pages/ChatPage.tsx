import React, { useState, useRef, useEffect, useCallback } from 'react';
import { chatAPI } from '../services/api';
import { useGeolocation } from '../hooks/useGeolocation';
import { useLanguage } from '../context/LanguageContext';
import type { Message } from '../types';
import Navbar from '../components/Navbar';

// ── Voice Assistant (item 3) — browser-native Web Speech API ────────────────
// No paid API/key required: SpeechRecognition for mic input, speechSynthesis
// for spoken responses. Reuses the exact same chat pipeline/UI — this is
// purely an alternate way to fill the existing input box and read out the
// existing response, not a separate interface.
// Minimal ambient types (Web Speech API isn't in TS's default DOM lib).
interface MinimalSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
}

const getSpeechRecognition = (): (new () => MinimalSpeechRecognition) | null => {
  const w = window as unknown as {
    SpeechRecognition?: new () => MinimalSpeechRecognition;
    webkitSpeechRecognition?: new () => MinimalSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

// Maps this app's language codes to BCP-47 tags the Web Speech API expects.
const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US', hi: 'hi-IN', kn: 'kn-IN', bn: 'bn-IN', ne: 'ne-NP',
  ur: 'ur-PK', si: 'si-LK', ta: 'ta-IN', zh: 'zh-CN',
};

const ChatPage: React.FC = () => {
  const { language, t, tRaw } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: t('chat.welcome'),
      timestamp: new Date().toISOString(),
    },
  ]);

  // Keep the initial welcome message synced if the user switches language before sending a message.
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].role === 'assistant'
        ? [{ ...prev[0], content: t('chat.welcome') }]
        : prev
    );
  }, [language, t]);
  const [input, setInput]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [sessionId, setSessionId]       = useState<string | undefined>();
  const [emergencyAlert, setEmergencyAlert] = useState<string | null>(null);
  const [locationSharing, setLocationSharing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [speakReplies, setSpeakReplies] = useState(false);
  const recognitionRef = useRef<MinimalSpeechRecognition | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const {
    getLocation,
    latitude, longitude,
    shortName, displayName,
    loading: locLoading,
  } = useGeolocation();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── share location into chat ──────────────────────────────────────────────
  const shareLocationInChat = useCallback(async () => {
    setLocationSharing(true);
    try {
      const pos = await getLocation();
      const locMsg = shortName || displayName || `${pos.latitude.toFixed(5)}, ${pos.longitude.toFixed(5)}`;

      // Inject user message with location
      const userMsg: Message = {
        role     : 'user',
        content  : `My current location is: ${locMsg}`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, userMsg]);
      setLoading(true);

      const res = await chatAPI.sendMessage(userMsg.content, sessionId);
      setSessionId(res.data.sessionId);
      setMessages(prev => [...prev, {
        role     : 'assistant',
        content  : res.data.message,
        timestamp: new Date().toISOString(),
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role     : 'assistant',
        content  : '📍 I could not get your location. Please allow location access in your browser and try again.',
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setLocationSharing(false);
      setLoading(false);
    }
  }, [getLocation, sessionId, shortName, displayName]);

  // ── Voice Assistant: speak → speech-to-text → same chat pipeline → optional text-to-speech ─
  const speak = useCallback((text: string) => {
    if (!speakReplies || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LANG_MAP[language] || 'en-US';
      window.speechSynthesis.speak(utterance);
    } catch { /* text-to-speech is optional/best-effort */ }
  }, [speakReplies, language]);

  const handleVoiceInput = () => {
    setVoiceError('');
    const SpeechRecognitionCtor = getSpeechRecognition();
    if (!SpeechRecognitionCtor) {
      setVoiceError('Voice input is not supported in this browser. Try Chrome on desktop or Android.');
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = SPEECH_LANG_MAP[language] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: unknown) => {
      const e = event as { results: { [index: number]: { [index: number]: { transcript: string } } } };
      const transcript = e.results[0]?.[0]?.transcript;
      if (transcript) {
        setInput(transcript);
        sendMessage(transcript);
      }
    };
    recognition.onerror = () => {
      setVoiceError('Could not hear you clearly. Please try again or type your message.');
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  // ── send message ──────────────────────────────────────────────────────────
  const sendMessage = async (overrideInput?: string) => {
    const text = (overrideInput ?? input).trim();
    if (!text || loading) return;

    const userMsg: Message = { role: 'user', content: text, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setEmergencyAlert(null);

    try {
      const res = await chatAPI.sendMessage(text, sessionId, language);
      setSessionId(res.data.sessionId);

      if (res.data.emergencyDetected && res.data.emergencyLevel && res.data.emergencyLevel !== 'LOW') {
        setEmergencyAlert(
          `⚠️ Emergency detected (${res.data.emergencyLevel} priority). Our team has been alerted and will respond shortly.`
        );
      }

      setMessages(prev => [...prev, {
        role     : 'assistant',
        content  : res.data.message,
        timestamp: new Date().toISOString(),
      }]);
      speak(res.data.message);
    } catch {
      setMessages(prev => [...prev, {
        role     : 'assistant',
        content  : '❌ Connection issue. Please try again. If this is an emergency, call 911 / 999 / 112 immediately.',
        timestamp: new Date().toISOString(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  const quickMessages = tRaw<string[]>('chat.quickMessages') || [];

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Navbar />

      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col px-4 py-6">
        {/* Header */}
        <div className="card p-4 mb-4 border-l-4 border-primary">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-lg">AI</div>
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">{t('chat.title')}</h2>
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full inline-block animate-pulse" />
                  {t('chat.status')}
                </p>
              </div>
            </div>
            {/* Location in header */}
            {latitude && longitude ? (
              <div className="text-right hidden sm:block">
                <p className="text-xs text-green-700 font-bold">📍 {shortName || displayName || t('chat.locationDetected')}</p>
                <p className="text-xs text-gray-400">{latitude.toFixed(4)}, {longitude.toFixed(4)}</p>
              </div>
            ) : (
              <button
                onClick={shareLocationInChat}
                disabled={locLoading || locationSharing}
                className="text-xs border border-primary text-primary px-3 py-1.5 hover:bg-primary hover:text-white transition-colors uppercase font-bold"
              >
                {locLoading || locationSharing ? t('chat.getting') : t('chat.shareLocation')}
              </button>
            )}
          </div>
        </div>

        {/* Emergency alert */}
        {emergencyAlert && (
          <div className="bg-red-100 border-l-4 border-red-600 text-red-800 px-4 py-3 mb-4 text-sm font-bold animate-pulse">
            {emergencyAlert}
          </div>
        )}

        {/* Messages area */}
        <div className="flex-1 card p-4 mb-4 overflow-y-auto max-h-[420px] min-h-64 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-1">AI</div>
              )}
              <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-primary text-white'
                  : 'bg-white border border-gray-200 text-charcoal'
              }`}>
                {msg.content}
                <div className={`text-xs mt-2 ${msg.role === 'user' ? 'text-red-200' : 'text-gray-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
              {msg.role === 'user' && (
                <div className="w-7 h-7 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-bold ml-2 flex-shrink-0 mt-1">U</div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex justify-start">
              <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0">AI</div>
              <div className="bg-white border border-gray-200 px-4 py-3 rounded">
                <div className="flex gap-1 items-center">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                  <span className="text-xs text-gray-400 ml-2">{t('chat.thinking')}</span>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick suggestions */}
        <div className="flex flex-wrap gap-2 mb-3">
          {quickMessages.map(qm => (
            <button
              key={qm}
              onClick={() => sendMessage(qm)}
              disabled={loading}
              className="text-xs border border-primary text-primary px-3 py-1 hover:bg-primary hover:text-white transition-colors uppercase tracking-wide disabled:opacity-40"
            >
              {qm}
            </button>
          ))}
          <button
            onClick={shareLocationInChat}
            disabled={locLoading || locationSharing || loading}
            className="text-xs border border-green-600 text-green-700 px-3 py-1 hover:bg-green-600 hover:text-white transition-colors uppercase tracking-wide disabled:opacity-40"
          >
            {t('chat.shareMyLocation')}
          </button>
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            className="input-field flex-1"
            placeholder={t('chat.inputPlaceholder')}
            disabled={loading}
          />
          <button
            onClick={handleVoiceInput}
            disabled={loading}
            title="Voice input"
            className={`px-4 border font-bold transition-colors ${isListening ? 'bg-red-600 text-white border-red-600 animate-pulse' : 'border-primary text-primary hover:bg-primary hover:text-white'}`}
          >
            🎤
          </button>
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="btn-primary px-6"
          >
            {loading ? '...' : t('chat.send')}
          </button>
        </div>

        <div className="flex items-center justify-between mt-2">
          <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
            <input type="checkbox" checked={speakReplies} onChange={e => setSpeakReplies(e.target.checked)} />
            {t('chat.readAloud')}
          </label>
          {voiceError && <p className="text-xs text-red-600">{voiceError}</p>}
        </div>

        <p className="text-xs text-gray-400 mt-2 text-center">
          {t('chat.privacyNote')}
        </p>
      </div>
    </div>
  );
};

export default ChatPage;
