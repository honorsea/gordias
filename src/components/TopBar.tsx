import React, { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, Check, LayoutTemplate, Plus, RotateCcw, Save, Search } from 'lucide-react';
import { PERSONA_BY_ID } from '../modules/caseStudy';
import { APP_VIEWS } from '../modules/registry';
import { layoutActions, useLayout } from '../store/layoutStore';
import { useTrading } from '../store/TradingContext';
import { formatPrice } from '../utils/format';
import { Change, Money } from './Primitives';

const WorkspaceTabs: React.FC = () => {
  const { workspaces, activeWorkspace, selectWorkspace, createWorkspace } = useTrading();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) createWorkspace(name);
    setName('');
    setAdding(false);
  };

  return (
    <div className="ws-tabs" role="tablist" aria-label="Çalışma alanları">
      {workspaces.map((ws, i) => (
        <button
          key={ws.id}
          type="button"
          role="tab"
          aria-selected={ws.id === activeWorkspace.id}
          className={`ws-tab ${ws.id === activeWorkspace.id ? 'active' : ''}`}
          onClick={() => selectWorkspace(ws.id)}
        >
          <span className="ws-num">{i + 1}</span>
          {ws.name}
        </button>
      ))}
      {adding ? (
        <form onSubmit={submit}>
          <input
            className="ws-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => !name.trim() && setAdding(false)}
            placeholder="Strateji adı…"
            autoFocus
            aria-label="Yeni çalışma alanı adı"
          />
        </form>
      ) : (
        <button
          type="button"
          className="icon-btn sm"
          onClick={() => setAdding(true)}
          title="Yeni çalışma alanı (her strateji için ayrı alan)"
          aria-label="Yeni çalışma alanı"
        >
          <Plus size={16} />
        </button>
      )}
    </div>
  );
};

const LayoutMenu: React.FC = () => {
  const { activeWorkspace, pushToast } = useTrading();
  const layout = useLayout();
  const dirty = layout.dirty[activeWorkspace.id];
  const savedAt = layout.savedAt[activeWorkspace.id];

  return (
    <div className="row" style={{ gap: 2 }} data-tour="ws-save">
      <button
        type="button"
        className="icon-btn"
        onClick={() => layoutActions.resetLayout(activeWorkspace.id)}
        title="Varsayılan düzene dön"
        aria-label="Varsayılan düzene dön"
      >
        <RotateCcw size={15} />
      </button>
      <button
        type="button"
        className={`btn btn-sm ${dirty ? 'btn-secondary' : 'btn-ghost'}`}
        onClick={() => {
          layoutActions.save(activeWorkspace.id);
          pushToast({
            type: 'success',
            title: 'Düzen kaydedildi',
            detail: `${activeWorkspace.name} · panel boyutları ve yerleşimi profilinize kaydedildi.`,
          });
        }}
        title="Panel boyutlarını ve yerleşimini kaydet"
      >
        {dirty ? <Save size={13} /> : <Check size={13} />}
        {dirty ? 'Düzeni kaydet' : savedAt ? `Kaydedildi ${savedAt}` : 'Kaydedildi'}
      </button>
    </div>
  );
};

const NotificationBell: React.FC = () => {
  const { notifications, broadcastMode } = useTrading();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const unread = notifications.length - seen > 0;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        className={`icon-btn ${open ? 'active' : ''}`}
        onClick={() => {
          setOpen((v) => !v);
          setSeen(notifications.length);
        }}
        aria-label="Bildirimler"
        title={broadcastMode ? 'Yayın modunda bildirimler sessiz' : 'Bildirimler'}
      >
        {broadcastMode ? <BellOff size={17} /> : <Bell size={17} />}
        {unread && !broadcastMode && <span className="dot-badge" />}
      </button>
      {open && (
        <div className="popover" style={{ right: 0, top: 40, width: 340 }}>
          <div className="menu-label row-between">
            <span>Bildirimler</span>
            {broadcastMode && <span className="chip solid-accent">Yayın modu · sessiz</span>}
          </div>
          {broadcastMode ? (
            <div className="panel-empty" style={{ padding: '22px 12px' }}>
              Yayın sırasında bildirim içerikleri gizlenir. Yayını kapattığınızda burada görünür.
            </div>
          ) : (
            <div className="scroll-y" style={{ maxHeight: 360 }}>
              {notifications.map((n) => (
                <div key={n.id} className="menu-item" style={{ height: 'auto', padding: '8px', alignItems: 'flex-start' }}>
                  <span
                    className="chip-dot"
                    style={{
                      marginTop: 6,
                      color: n.type === 'error' ? 'var(--down)' : n.type === 'success' ? 'var(--up)' : 'var(--accent)',
                    }}
                  />
                  <span className="grow">
                    <span style={{ display: 'block', fontWeight: 500 }}>{n.title}</span>
                    {n.detail && <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>{n.detail}</span>}
                  </span>
                  <span className="t3 num" style={{ fontSize: 'var(--fs-11)' }}>
                    {n.time}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const TopBar: React.FC = () => {
  const {
    activeView,
    broadcastMode,
    toggleBroadcastMode,
    cashTry,
    cashUsd,
    setSearchOpen,
    setCashModalOpen,
    setModuleDrawerOpen,
    indices,
  } = useTrading();

  const view = APP_VIEWS.find((v) => v.id === activeView)!;
  const persona = view.persona ? PERSONA_BY_ID[view.persona] : null;
  const bist = indices.find((i) => i.code === 'XU100');

  return (
    <header className="topbar">
      <div className="topbar-left">
        {activeView === 'terminal' ? (
          <WorkspaceTabs />
        ) : (
          <div className="crumb">
            <h1 className="crumb-title">{view.label}</h1>
            {persona && (
              <span className="persona-tag" title={`${persona.name} · ${persona.role}`}>
                <span className="persona-dot" style={{ background: persona.color }}>
                  {persona.name[0]}
                </span>
                {persona.name} için
              </span>
            )}
            <span className="crumb-sub">{view.description}</span>
          </div>
        )}
      </div>

      <div className="topbar-right">
        {activeView === 'terminal' && (
          <>
            <LayoutMenu />
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setModuleDrawerOpen(true)}>
              <LayoutTemplate size={13} />
              Modül ekle
            </button>
            <span style={{ width: 6 }} />
          </>
        )}

        {bist && (
          <span className={`tick-pill ${bist.changePct < 0 ? 'down' : ''}`} title="BIST 100 endeksi">
            <span className="tick-name">BIST 100</span>
            <span className="tick-val">{formatPrice(bist.value)}</span>
            <Change pct={bist.changePct} />
          </span>
        )}

        <button type="button" className="search-btn" onClick={() => setSearchOpen(true)} aria-label="Ara">
          <Search size={14} />
          <span>Hisse, fon, kripto ara</span>
          <span className="kbd">Ctrl K</span>
        </button>

        <button
          type="button"
          className={`bc-toggle ${broadcastMode ? 'on' : ''}`}
          onClick={toggleBroadcastMode}
          aria-pressed={broadcastMode}
          title="Yayın modu: tutarları, hesap bilgilerini ve bildirimleri gizler (Ctrl+Shift+Y)"
          data-tour="broadcast-toggle"
        >
          <span className="bc-dot" />
          {broadcastMode ? 'Yayında' : 'Yayın modu'}
        </button>

        <button type="button" className="acct-chip" onClick={() => setCashModalOpen(true)} title="Nakit ve döviz">
          <span className="acct-chip-label">Alım gücü</span>
          <span className="acct-chip-value">
            <Money value={cashTry} currency="TRY" decimals={0} />
          </span>
          <span className="acct-chip-sep" />
          <span className="acct-chip-value">
            <Money value={cashUsd} currency="USD" decimals={0} />
          </span>
        </button>

        <NotificationBell />
      </div>
    </header>
  );
};
