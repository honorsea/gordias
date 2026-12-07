import React from 'react';
import { CandlestickChart, Check, Layers, List, Rows3, ShieldHalf, Ticket, X } from 'lucide-react';
import { LINK_GROUPS, WORKSPACE_MODULES } from '../modules/registry';
import { useTrading } from '../store/TradingContext';
import type { WorkspaceModuleId } from '../types/market';

const ICONS: Record<WorkspaceModuleId, React.ReactNode> = {
  watchlist: <List size={17} />,
  chart: <CandlestickChart size={17} />,
  chartSecondary: <Layers size={17} />,
  orderTicket: <Ticket size={17} />,
  depth: <Rows3 size={17} />,
  bottomDock: <ShieldHalf size={17} />,
};

export const ModuleManagerModal: React.FC = () => {
  const { moduleDrawerOpen, setModuleDrawerOpen, activeWorkspace, toggleWorkspaceModule } = useTrading();
  if (!moduleDrawerOpen) return null;
  const close = () => setModuleDrawerOpen(false);

  return (
    <div className="modal-backdrop" onClick={close} role="dialog" aria-modal="true" aria-label="Modüller">
      <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="col">
            <span className="modal-title">Modül ekle</span>
            <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
              {activeWorkspace.name} çalışma alanı
            </span>
          </div>
          <button type="button" className="icon-btn sm" onClick={close} aria-label="Kapat">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="col" style={{ gap: 8 }}>
            {Object.values(WORKSPACE_MODULES).map((mod) => {
              const on = activeWorkspace.visibleModules.includes(mod.id);
              const locked = mod.id === 'chart';
              return (
                <button
                  key={mod.id}
                  type="button"
                  className={`mod-item ${on ? 'on' : ''}`}
                  disabled={locked}
                  onClick={() => toggleWorkspaceModule(mod.id)}
                >
                  <span className="mod-icon">{ICONS[mod.id]}</span>
                  <span className="grow col">
                    <strong>{mod.title}</strong>
                    <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
                      {mod.description}
                    </span>
                  </span>
                  <span className={`menu-check ${on ? 'on' : ''}`}>{on && <Check size={11} strokeWidth={3} />}</span>
                </button>
              );
            })}
          </div>

          <div className="card" style={{ padding: 14 }}>
            <div className="strong" style={{ marginBottom: 4 }}>
              Modülleri birbirine bağlayın
            </div>
            <p className="t2" style={{ fontSize: 'var(--fs-12)', lineHeight: 1.5 }}>
              Panel başlığındaki renkli kareye tıklayarak modülün grubunu değiştirin. Aynı renkteki modüller aynı
              sembolü izler. Paneli başlığından sürükleyip başka bir panelin üzerine bırakarak yerlerini değiştirin;
              aralardaki çizgileri sürükleyerek boyutlandırın.
            </p>
            <div className="row" style={{ gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
              {LINK_GROUPS.map((g) => (
                <span key={g.id} className="row t2" style={{ gap: 6, fontSize: 'var(--fs-12)' }}>
                  <span className={`link-sq ${g.id === 'none' ? 'none' : ''}`} style={{ background: g.color }} />
                  {g.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
