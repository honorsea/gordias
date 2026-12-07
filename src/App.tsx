import React, { useEffect } from 'react';
import { CashConverterModal } from './components/CashConverterModal';
import { ModuleManagerModal } from './components/ModuleManagerModal';
import { Rail } from './components/Rail';
import { SearchPalette } from './components/SearchPalette';
import { StatusBar } from './components/StatusBar';
import { ToastStack } from './components/ToastStack';
import { TopBar } from './components/TopBar';
import { TourDrawer } from './components/TourDrawer';
import { WelcomeModal } from './components/WelcomeModal';
import { AgentConsoleView } from './modules/agents/AgentConsoleView';
import { MarketsView } from './modules/markets/MarketsView';
import { OrdersView } from './modules/orders/OrdersView';
import { PortfolioView } from './modules/portfolio/PortfolioView';
import { BroadcastStudioView } from './modules/studio/BroadcastStudioView';
import { TerminalView } from './modules/terminal/TerminalView';
import { TradingProvider, useTrading } from './store/TradingContext';

/** Spotlights the element a case-tour step points at (data-tour="…"). */
function useTourSpotlight() {
  const { focusRequest } = useTrading();
  useEffect(() => {
    if (!focusRequest) return;
    const timer = window.setTimeout(() => {
      const { target } = focusRequest;
      const el =
        document.querySelector<HTMLElement>(`[data-tour="${target}"]`) ??
        document.querySelector<HTMLElement>(`[data-tour="${target.split(':')[0]}"]`);
      if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el.classList.remove('tour-pulse');
      void el.offsetWidth;
      el.classList.add('tour-pulse');
      window.setTimeout(() => el.classList.remove('tour-pulse'), 2700);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [focusRequest]);
}

const GordiasShell: React.FC = () => {
  const { activeView, broadcastMode } = useTrading();
  useTourSpotlight();

  return (
    <div className={`app ${broadcastMode ? 'is-broadcast' : ''}`}>
      <Rail />
      <div className="main-col">
        <TopBar />
        <div className="view">
          {activeView === 'terminal' && <TerminalView />}
          {activeView === 'studio' && <BroadcastStudioView />}
          {activeView === 'agents' && <AgentConsoleView />}
          {activeView === 'portfolio' && <PortfolioView />}
          {activeView === 'markets' && <MarketsView />}
          {activeView === 'orders' && <OrdersView />}
        </div>
        <StatusBar />
      </div>

      <TourDrawer />
      <SearchPalette />
      <CashConverterModal />
      <ModuleManagerModal />
      <WelcomeModal />
      <ToastStack />
    </div>
  );
};

export function App() {
  return (
    <TradingProvider>
      <GordiasShell />
    </TradingProvider>
  );
}

export default App;
