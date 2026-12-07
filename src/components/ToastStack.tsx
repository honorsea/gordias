import React from 'react';
import { AlertCircle, Check, Info, X } from 'lucide-react';
import { useTrading } from '../store/TradingContext';

const ICON = {
  success: <Check size={13} strokeWidth={2.5} />,
  error: <AlertCircle size={13} strokeWidth={2.5} />,
  info: <Info size={13} strokeWidth={2.5} />,
};

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useTrading();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span className="toast-ico">{ICON[t.type]}</span>
          <div style={{ minWidth: 0 }}>
            <div className="toast-title">{t.title}</div>
            {t.detail && <div className="toast-detail">{t.detail}</div>}
          </div>
          <button type="button" className="icon-btn xs" onClick={() => dismissToast(t.id)} aria-label="Kapat">
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
};
