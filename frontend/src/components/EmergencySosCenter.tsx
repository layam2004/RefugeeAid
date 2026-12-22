import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getSocket, disconnectSocket } from '../services/socket';
import { emergencyAPI } from '../services/api';
import { EMERGENCY_TYPE_KEYS } from '../i18n/translations';
import type { Emergency } from '../types';

const RESPONDER_ROLES = ['ngo', 'ngo_volunteer', 'admin'];

// Mounted once near the app root. For NGO/Volunteer/Admin accounts it listens
// for 'sos:new' / 'sos:acknowledged' over the existing Socket.IO connection
// and plays a repeating alarm until the alert is acknowledged or muted.
const EmergencySosCenter: React.FC = () => {
  const { user, token } = useAuth();
  const { t } = useLanguage();
  const [alerts, setAlerts] = useState<Emergency[]>([]);
  const [alarmEnabled, setAlarmEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);

  const isResponder = !!user && RESPONDER_ROLES.includes(user.role);

  const beep = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 880;
      gain.gain.value = 0.18;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch { /* browser blocked audio — ignore */ }
  }, []);

  const startAlarm = useCallback(() => {
    if (intervalRef.current) return;
    beep();
    intervalRef.current = window.setInterval(beep, 900);
  }, [beep]);

  const stopAlarm = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const hasActive = (list: Emergency[]) => list.some((a) => a.status === 'ACTIVE');

  useEffect(() => {
    if (!isResponder || !token) {
      stopAlarm();
      return;
    }

    const socket = getSocket(token);

    const onNew = (payload: Emergency) => {
      setAlerts((prev) => [payload, ...prev.filter((a) => a._id !== payload._id)]);
      if (alarmEnabled) startAlarm();
    };
    const onAck = (payload: Emergency) => {
      setAlerts((prev) => {
        const next = prev.map((a) => (a._id === payload._id ? payload : a));
        if (!hasActive(next)) stopAlarm();
        return next;
      });
    };

    socket.on('sos:new', onNew);
    socket.on('sos:acknowledged', onAck);

    // Load any already-active alerts (e.g. sent before this dashboard was open).
    emergencyAPI.getAll().then((r) => {
      setAlerts(r.data);
      if (hasActive(r.data) && alarmEnabled) startAlarm();
    }).catch(() => {});

    return () => {
      socket.off('sos:new', onNew);
      socket.off('sos:acknowledged', onAck);
    };
  }, [isResponder, token, alarmEnabled, startAlarm, stopAlarm]);

  // Clean up the socket when logging out entirely.
  useEffect(() => {
    if (!user) disconnectSocket();
  }, [user]);

  const handleAcknowledge = async (id: string) => {
    try {
      const res = await emergencyAPI.acknowledge(id);
      setAlerts((prev) => {
        const next = prev.map((a) => (a._id === id ? res.data : a));
        if (!hasActive(next)) stopAlarm();
        return next;
      });
    } catch { /* ignore */ }
  };

  if (!isResponder) return null;

  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');

  return (
    <>
      {!alarmEnabled && (
        <div className="fixed bottom-4 right-4 z-[60]">
          <button
            onClick={() => setAlarmEnabled(true)}
            className="bg-red-700 text-white px-4 py-3 font-bold uppercase text-xs shadow-lg hover:bg-red-800 rounded"
          >
            🔊 {t('sos.enableAlerts')}
          </button>
        </div>
      )}

      {activeAlerts.length > 0 && (
        <div className="fixed inset-x-0 top-0 z-[60] bg-red-800 text-white shadow-lg max-h-[70vh] overflow-y-auto">
          {activeAlerts.map((em) => (
            <div key={em._id} className="border-b border-red-600 px-4 py-3 flex flex-col md:flex-row md:items-center gap-2">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm">🚨 {t('sos.newSosAlert')} — {em.emergencyType ? t(EMERGENCY_TYPE_KEYS[em.emergencyType] || '') || em.emergencyType : ''}</p>
                <p className="text-xs">
                  {em.userName}
                  {em.groupSize ? ` · ${t('sos.groupOf')} ${em.groupSize}` : ''}
                  {em.location ? ` · ${em.location.fullAddress || em.location.city || `${em.location.latitude?.toFixed(4)}, ${em.location.longitude?.toFixed(4)}`}` : ''}
                  {' · '}{new Date(em.createdAt).toLocaleTimeString()} · {t('sos.status')}: {em.status}
                </p>
                {em.aiAnalysis && (
                  <p className="text-xs text-red-100 mt-0.5">
                    🤖 AI: {em.aiAnalysis.category} / {em.aiAnalysis.severity} — {em.aiAnalysis.recommendedAssistance}
                  </p>
                )}
              </div>
              <div className="flex gap-2 flex-shrink-0 flex-wrap">
                {em.location && (
                  <a
                    className="bg-white text-red-800 text-xs font-bold px-3 py-1.5 uppercase"
                    href={`https://www.google.com/maps/search/?api=1&query=${em.location.latitude},${em.location.longitude}`}
                    target="_blank" rel="noopener noreferrer"
                  >
                    {t('sos.viewLocation')}
                  </a>
                )}
                <button onClick={() => handleAcknowledge(em._id)} className="bg-green-600 text-white text-xs font-bold px-3 py-1.5 uppercase hover:bg-green-700">
                  {t('sos.acknowledge')}
                </button>
                <button onClick={stopAlarm} className="bg-gray-700 text-white text-xs font-bold px-3 py-1.5 uppercase hover:bg-gray-600">
                  {t('sos.mute')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default EmergencySosCenter;
