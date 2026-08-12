import React, { createContext, useContext, useEffect, useState } from 'react';

interface RealtimeContextType {
  lastEvent: { type: string; data: any } | null;
  unreadNotificationsCount: number;
  clearNotifications: () => void;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lastEvent, setLastEvent] = useState<{ type: string; data: any } | null>(null);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(1);

  useEffect(() => {
    const eventSource = new EventSource('/api/events');

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type && payload.type !== 'CONNECTED') {
          setLastEvent(payload);
          setUnreadNotificationsCount((prev) => prev + 1);

          // Play subtle Web Audio chime on new order or event
          if (payload.type === 'ORDER_CREATED') {
            try {
              const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 note
              osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3); // A5 note
              gain.gain.setValueAtTime(0.15, ctx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start();
              osc.stop(ctx.currentTime + 0.3);
            } catch (e) {
              // ignore audio restrictions
            }
          }
        }
      } catch (e) {
        // ignore parse error
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <RealtimeContext.Provider
      value={{
        lastEvent,
        unreadNotificationsCount,
        clearNotifications: () => setUnreadNotificationsCount(0),
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime deve ser usado dentro de RealtimeProvider');
  }
  return context;
};
