import React, { useEffect, useRef, useState } from 'react';
import { Monitor, Pause, Play } from 'lucide-react';
import { useTrading } from '../store/TradingContext';
import { formatPrice } from '../utils/format';
import { Change } from './Primitives';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

/** Keeps the screen awake during a session (a Google Play request: "ekranın kapanmaması"). */
function useWakeLock(enabled: boolean) {
  const sentinel = useRef<WakeLockSentinelLike | null>(null);
  useEffect(() => {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    if (!enabled || !nav.wakeLock) return;
    let cancelled = false;
    nav.wakeLock
      .request('screen')
      .then((s) => {
        if (cancelled) s.release().catch(() => {});
        else sentinel.current = s;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      sentinel.current?.release().catch(() => {});
      sentinel.current = null;
    };
  }, [enabled]);
}

export const StatusBar: React.FC = () => {
  const { indices, liveStreamEnabled, toggleLiveStream, broadcastMode } = useTrading();
  const [awake, setAwake] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  useWakeLock(awake);

  useEffect(() => {
    const t = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <footer className="statusbar" aria-label="Durum çubuğu">
      <span className="sb-item">
        <span className={`live-dot ${liveStreamEnabled ? '' : 'off'}`} />
        <strong>{liveStreamEnabled ? 'Canlı veri' : 'Veri akışı duraklatıldı'}</strong>
      </span>
      <span className="sb-item">BIST · Sürekli işlem</span>

      <div className="sb-ticker">
        {indices.map((idx) => (
          <span key={idx.code} className="sb-item">
            <span>{idx.name}</span>
            <strong>{formatPrice(idx.value)}</strong>
            <Change pct={idx.changePct} />
          </span>
        ))}
      </div>

      {broadcastMode && (
        <span className="sb-item" style={{ color: 'var(--accent-text)' }}>
          ● Yayın modu · tutarlar ve bildirimler gizli
        </span>
      )}

      <button
        type="button"
        className="sb-item"
        onClick={() => setAwake((v) => !v)}
        title="Seans boyunca ekranın kapanmasını engeller"
        style={{ color: awake ? 'var(--accent-text)' : undefined }}
      >
        <Monitor size={12} />
        {awake ? 'Ekran açık tutuluyor' : 'Ekranı açık tut'}
      </button>
      <button
        type="button"
        className="sb-item"
        onClick={toggleLiveStream}
        title={liveStreamEnabled ? 'Veri akışını duraklat' : 'Veri akışını başlat'}
      >
        {liveStreamEnabled ? <Pause size={12} /> : <Play size={12} />}
        {liveStreamEnabled ? 'Duraklat' : 'Başlat'}
      </button>
      <span className="sb-item num">
        {new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(clock)}
      </span>
      <span className="sb-item">Gordias 1.0 · Midas Menkul Değerler</span>
    </footer>
  );
};
