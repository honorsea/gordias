import React from 'react';
import {
  Bot,
  Briefcase,
  Compass,
  LayoutGrid,
  ListChecks,
  Moon,
  Presentation,
  Radio,
  Sun,
} from 'lucide-react';
import { APP_VIEWS } from '../modules/registry';
import { useTrading } from '../store/TradingContext';
import type { AppViewId } from '../types/market';
import { GordiasMark } from './GordiasLogo';

const ICONS: Record<AppViewId, React.ReactNode> = {
  terminal: <LayoutGrid size={19} strokeWidth={1.75} />,
  studio: <Radio size={19} strokeWidth={1.75} />,
  agents: <Bot size={19} strokeWidth={1.75} />,
  portfolio: <Briefcase size={19} strokeWidth={1.75} />,
  markets: <Compass size={19} strokeWidth={1.75} />,
  orders: <ListChecks size={19} strokeWidth={1.75} />,
};

export const Rail: React.FC = () => {
  const { activeView, setActiveView, pendingApprovals, orders, theme, toggleTheme, tourOpen, setTourOpen } =
    useTrading();
  const openOrders = orders.filter((o) => o.status === 'OPEN').length;

  const renderItem = (id: AppViewId) => {
    const view = APP_VIEWS.find((v) => v.id === id)!;
    const badge =
      id === 'agents' && pendingApprovals.length > 0 ? (
        <span className="rail-badge">{pendingApprovals.length}</span>
      ) : id === 'orders' && openOrders > 0 ? (
        <span className="rail-badge accent">{openOrders}</span>
      ) : null;
    return (
      <button
        key={id}
        type="button"
        className={`rail-item ${activeView === id ? 'active' : ''}`}
        onClick={() => setActiveView(id)}
        title={`${view.label} — ${view.description}`}
        aria-current={activeView === id ? 'page' : undefined}
      >
        <span className="rail-icon">{ICONS[id]}</span>
        <span className="rail-label">{view.railLabel}</span>
        {badge}
      </button>
    );
  };

  return (
    <aside className="rail" aria-label="Ana gezinme">
      <button type="button" className="rail-logo" onClick={() => setActiveView('terminal')} title="Gordias">
        <GordiasMark size={36} radius={120} />
      </button>

      <nav className="rail-nav">
        {APP_VIEWS.filter((v) => v.group === 'gordias').map((v) => renderItem(v.id))}
        <div className="rail-group-label">Hesap</div>
        {APP_VIEWS.filter((v) => v.group === 'midas').map((v) => renderItem(v.id))}
      </nav>

      <div className="rail-spacer" />

      <div className="rail-bottom">
        <button
          type="button"
          className={`rail-btn ${tourOpen ? 'active' : ''}`}
          onClick={() => setTourOpen(!tourOpen)}
          title="Vaka turu — persona, problem ve özellik eşlemesi"
          aria-label="Vaka turunu aç"
        >
          <Presentation size={18} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          className="rail-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Açık tema' : 'Koyu tema'}
          aria-label="Tema değiştir"
        >
          {theme === 'dark' ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
        </button>
        <span className="avatar" title="Midas hesabı">
          MD
        </span>
      </div>
    </aside>
  );
};
