import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ASSETS,
  INITIAL_INDICES,
  INITIAL_IPOS,
  INITIAL_ORDERS,
  INITIAL_POSITIONS,
  INITIAL_WORKSPACES,
  TEFAS_FUNDS,
  USD_TRY_RATE,
} from '../data/mockMarketData';
import {
  INITIAL_AGENTS,
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DERIVATIVES,
  INITIAL_NOTES,
  INITIAL_PENDING_APPROVALS,
  INITIAL_PORTFOLIO_SPACES,
} from '../data/personaData';
import type {
  AgentAuditEntry,
  AgentCheck,
  AgentCheckResult,
  AgentTestInput,
  AiAgent,
  AppViewId,
  Asset,
  FocusRequest,
  NotificationItem,
  CompanyNote,
  CurrencyType,
  DerivativePosition,
  IpoItem,
  LinkGroup,
  MarketIndex,
  Order,
  OrderSide,
  OrderType,
  PendingAgentApproval,
  PortfolioSpace,
  Position,
  PriceAlert,
  TefasFund,
  ThemeMode,
  ToastMessage,
  WorkspaceModuleId,
  WorkspacePreset,
} from '../types/market';
import { formatMoney } from '../utils/format';

export interface PlaceOrderInput {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  limitPrice?: number;
  stopPrice?: number;
  source?: 'MANUAL' | 'AGENT';
}

export interface PrefillOrderPayload {
  symbol: string;
  price: number;
  side?: OrderSide;
  timestamp: number;
}

interface TradingContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  activeView: AppViewId;
  setActiveView: (view: AppViewId) => void;

  // Broadcast Privacy Mode (Yağmur)
  broadcastMode: boolean;
  setBroadcastMode: (enabled: boolean) => void;
  toggleBroadcastMode: () => void;

  // Market data & live stream
  assets: Asset[];
  assetMap: Record<string, Asset>;
  indices: MarketIndex[];
  tefasFunds: TefasFund[];
  ipos: IpoItem[];
  liveStreamEnabled: boolean;
  toggleLiveStream: () => void;
  usdTryRate: number;

  // Favorites / Watchlist
  favorites: string[];
  toggleFavorite: (symbol: string) => void;

  // Workspaces & Midas Atlas color-linked modules
  workspaces: WorkspacePreset[];
  activeWorkspaceId: string;
  activeWorkspace: WorkspacePreset;
  selectWorkspace: (id: string) => void;
  createWorkspace: (name: string) => void;
  toggleWorkspaceModule: (moduleId: WorkspaceModuleId) => void;
  maximizedModule: WorkspaceModuleId | null;
  setMaximizedModule: (moduleId: WorkspaceModuleId | null) => void;

  moduleLinks: Record<WorkspaceModuleId, LinkGroup>;
  cycleModuleLink: (moduleId: WorkspaceModuleId) => void;
  groupSymbols: Record<LinkGroup, string>;
  independentSymbols: Partial<Record<WorkspaceModuleId, string>>;
  getSymbolForModule: (moduleId: WorkspaceModuleId) => string;
  selectSymbolForModule: (moduleId: WorkspaceModuleId, symbol: string) => void;
  openSymbolInTerminal: (symbol: string) => void;

  // Selim: Unified Risk, TP/SL on Open Positions, Unlimited Alerts, Company Notes
  derivatives: DerivativePosition[];
  alerts: PriceAlert[];
  addAlert: (alert: Omit<PriceAlert, 'id'>) => void;
  toggleAlert: (id: string) => void;
  deleteAlert: (id: string) => void;
  notes: CompanyNote[];
  saveCompanyNote: (symbol: string, content: string) => void;
  updatePositionRisk: (symbol: string, stopLoss?: number, takeProfit?: number) => void;

  // Yağmur: Labeled Portfolio Spaces
  portfolioSpaces: PortfolioSpace[];
  activeSpaceId: string;
  setActiveSpaceId: (id: string) => void;
  createPortfolioSpace: (name: string, visibility: 'PUBLIC_READY' | 'PRIVATE') => void;

  // Onur: AI Agent Console (MCP, Risk Limits, Approvals, Audit Log)
  agents: AiAgent[];
  pendingApprovals: PendingAgentApproval[];
  auditLogs: AgentAuditEntry[];
  updateAgent: (id: string, patch: Partial<AiAgent>) => void;
  createAgent: (name: string, client: string, scope: AiAgent['scope']) => void;
  approveAgentOrder: (approvalId: string) => void;
  rejectAgentOrder: (approvalId: string) => void;
  runAgentTest: (agentId: string, input: AgentTestInput) => AgentCheckResult | null;
  replayAgentTest: () => AgentCheckResult | null;
  lastAgentCheck: AgentCheckResult | null;
  appendAuditLog: (entry: Omit<AgentAuditEntry, 'id' | 'timestamp'>) => void;

  // Account, positions, orders
  cashTry: number;
  cashUsd: number;
  positions: Position[];
  fundHoldings: { code: string; units: number; avgCost: number }[];
  orders: Order[];
  placeOrder: (input: PlaceOrderInput) => boolean;
  cancelOrder: (orderId: string) => void;
  buyTefasFund: (code: string, amountTry: number) => boolean;
  requestIpo: (code: string, lots: number) => boolean;
  convertCurrency: (from: CurrencyType, amount: number) => boolean;
  transferCash: (currency: CurrencyType, amount: number, direction: 'DEPOSIT' | 'WITHDRAW') => boolean;

  // Order ticket prefill
  prefillOrder: PrefillOrderPayload | null;
  triggerPrefillOrder: (symbol: string, price: number, side?: OrderSide) => void;

  // Global modals
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  cashModalOpen: boolean;
  setCashModalOpen: (open: boolean) => void;
  moduleDrawerOpen: boolean;
  setModuleDrawerOpen: (open: boolean) => void;

  // Notifications
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  notifications: NotificationItem[];

  // Case tour (Sunum rehberi)
  tourOpen: boolean;
  setTourOpen: (open: boolean) => void;
  focusRequest: FocusRequest | null;
  requestFocus: (view: AppViewId, target: string) => void;
}

const VALID_VIEWS: AppViewId[] = ['terminal', 'studio', 'agents', 'portfolio', 'markets', 'orders'];

/** Deep links for demos & mockup screenshots: ?view=studio&theme=light&broadcast=1&ws=dual-chart&tour=1&focus=dock:compare */
function readUrlParams() {
  if (typeof window === 'undefined') return new URLSearchParams();
  return new URLSearchParams(window.location.search);
}

const URL_PARAMS = readUrlParams();
const INITIAL_VIEW: AppViewId = VALID_VIEWS.includes(URL_PARAMS.get('view') as AppViewId)
  ? (URL_PARAMS.get('view') as AppViewId)
  : 'terminal';
const INITIAL_FOCUS: FocusRequest | null = URL_PARAMS.get('focus')
  ? { view: INITIAL_VIEW, target: URL_PARAMS.get('focus') as string, nonce: 0 }
  : null;
const INITIAL_THEME: ThemeMode = URL_PARAMS.get('theme') === 'light' ? 'light' : 'dark';

/** Instrument-permission tags used by the agent risk engine. */
function marketTagsFor(asset: Asset): string[] {
  if (asset.market === 'BIST') return ['BIST 30', 'BIST 100'];
  if (asset.market === 'US') return ['NASDAQ 100'];
  if (asset.market === 'CRYPTO') return ['Kripto'];
  return ['TEFAS'];
}

const TradingContext = createContext<TradingContextValue | null>(null);
const LINK_CYCLE: LinkGroup[] = ['indigo', 'emerald', 'amber', 'none'];

function currentTimeStr(): string {
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date());
}

export const TradingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(INITIAL_THEME);
  const [activeView, setActiveView] = useState<AppViewId>(INITIAL_VIEW);
  const [broadcastMode, setBroadcastMode] = useState<boolean>(URL_PARAMS.get('broadcast') === '1');
  const [tourOpen, setTourOpen] = useState<boolean>(URL_PARAMS.get('tour') === '1');
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(INITIAL_FOCUS);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n-seed-1',
      type: 'info',
      title: 'NVDA ajan emri onay bekliyor',
      detail: 'Bilanço Momentum Ajanı · 12 adet Limit Alış · eşik üstü',
      time: '14:38',
    },
    {
      id: 'n-seed-2',
      type: 'success',
      title: 'ASELS 100 lot gerçekleşti',
      detail: 'Ajan emri onay eşiğinin altında otomatik iletildi',
      time: '14:21',
    },
  ]);
  const [lastAgentCheck, setLastAgentCheck] = useState<AgentCheckResult | null>(null);
  const processedIdemKeys = useRef<Set<string>>(new Set(INITIAL_AUDIT_LOGS.map((l) => l.idempotencyKey)));
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [indices, setIndices] = useState<MarketIndex[]>(INITIAL_INDICES);
  const [ipos, setIpos] = useState<IpoItem[]>(INITIAL_IPOS);
  const [liveStreamEnabled, setLiveStreamEnabled] = useState(true);

  const [favorites, setFavorites] = useState<string[]>([
    'THYAO',
    'ASELS',
    'TUPRS',
    'GARAN',
    'KCHOL',
    'BIMAS',
    'NVDA',
    'AAPL',
    'MSFT',
    'TSLA',
    'BTC',
  ]);

  const [workspaces, setWorkspaces] = useState<WorkspacePreset[]>(INITIAL_WORKSPACES);
  const initialWs =
    INITIAL_WORKSPACES.find((w) => w.id === URL_PARAMS.get('ws')) ?? INITIAL_WORKSPACES[0];
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(initialWs.id);
  const [maximizedModule, setMaximizedModule] = useState<WorkspaceModuleId | null>(null);

  const [moduleLinks, setModuleLinks] = useState<Record<WorkspaceModuleId, LinkGroup>>({
    watchlist: 'indigo',
    chart: 'indigo',
    chartSecondary: 'emerald',
    orderTicket: 'indigo',
    depth: 'indigo',
    bottomDock: 'none',
  });

  const [groupSymbols, setGroupSymbols] = useState<Record<LinkGroup, string>>({
    indigo: initialWs.defaultSymbol,
    emerald: initialWs.secondarySymbol ?? 'NVDA',
    amber: 'BTC',
    none: 'THYAO',
  });

  const [independentSymbols, setIndependentSymbols] = useState<Partial<Record<WorkspaceModuleId, string>>>({
    chartSecondary: 'NVDA',
  });

  // Realistic balances & holdings (with initial Stop/TP attached to showcase Selim's risk tools)
  const [cashTry, setCashTry] = useState<number>(248250.0);
  const [cashUsd, setCashUsd] = useState<number>(9420.5);
  const [positions, setPositions] = useState<Position[]>(() =>
    INITIAL_POSITIONS.map((p) => {
      if (p.symbol === 'THYAO') return { ...p, stopLoss: 302.0, takeProfit: 332.0, heldMonths: 6 };
      if (p.symbol === 'NVDA') return { ...p, stopLoss: 134.0, takeProfit: 158.0, heldMonths: 9 };
      if (p.symbol === 'TUPRS') return { ...p, stopLoss: 150.0, heldMonths: 5 };
      return { ...p, heldMonths: 4 };
    })
  );
  const [fundHoldings, setFundHoldings] = useState<{ code: string; units: number; avgCost: number }[]>([
    { code: 'TI2', units: 28000, avgCost: 1.54 },
    { code: 'AFT', units: 42000, avgCost: 0.61 },
  ]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  // Selim state
  const [derivatives] = useState<DerivativePosition[]>(INITIAL_DERIVATIVES);
  const [alerts, setAlerts] = useState<PriceAlert[]>(INITIAL_ALERTS);
  const [notes, setNotes] = useState<CompanyNote[]>(INITIAL_NOTES);

  // Yağmur state
  const [portfolioSpaces, setPortfolioSpaces] = useState<PortfolioSpace[]>(INITIAL_PORTFOLIO_SPACES);
  const [activeSpaceId, setActiveSpaceId] = useState<string>(INITIAL_PORTFOLIO_SPACES[0].id);

  // Onur state
  const [agents, setAgents] = useState<AiAgent[]>(INITIAL_AGENTS);
  const [pendingApprovals, setPendingApprovals] = useState<PendingAgentApproval[]>(INITIAL_PENDING_APPROVALS);
  const [auditLogs, setAuditLogs] = useState<AgentAuditEntry[]>(INITIAL_AUDIT_LOGS);

  const [prefillOrder, setPrefillOrder] = useState<PrefillOrderPayload | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [moduleDrawerOpen, setModuleDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setCashModalOpen(false);
        setModuleDrawerOpen(false);
        setTourOpen(false);
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'y'
      ) {
        e.preventDefault();
        setBroadcastMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Broadcast Mode silences pop-up toasts so balances/notifications never leak on stream!
  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      // History is always kept; pop-ups are silenced while broadcasting so nothing leaks on stream.
      setNotifications((prev) =>
        [{ ...toast, id, time: currentTimeStr().slice(0, 5) }, ...prev].slice(0, 14)
      );
      if (broadcastMode) return;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    [broadcastMode]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleBroadcastMode = useCallback(() => {
    setBroadcastMode((prev) => !prev);
  }, []);

  // Entering broadcast mode immediately clears any visible pop-up so nothing leaks on stream.
  useEffect(() => {
    if (broadcastMode) setToasts([]);
  }, [broadcastMode]);

  // Simulated realistic live market feed (2.4s intervals)
  useEffect(() => {
    if (!liveStreamEnabled) return;
    const timer = window.setInterval(() => {
      setAssets((prev) => {
        const next = prev.map((a) => (a.lastTickDirection ? { ...a, lastTickDirection: null } : a));
        for (let k = 0; k < 3; k++) {
          const idx = Math.floor(Math.random() * next.length);
          const item = next[idx];
          const deltaPct = (Math.random() - 0.492) * 0.0042;
          const rawNew = item.price * (1 + deltaPct);
          const decimals = item.price >= 1000 ? 1 : 2;
          const newPrice = Math.max(0.01, Number(rawNew.toFixed(decimals)));
          if (newPrice !== item.price) {
            const dir = newPrice > item.price ? 'up' : 'down';
            next[idx] = {
              ...item,
              price: newPrice,
              high: Math.max(item.high, newPrice),
              low: Math.min(item.low, newPrice),
              volume: item.volume + Math.floor(Math.random() * 950),
              sparkline: [...item.sparkline.slice(1), newPrice],
              lastTickDirection: dir,
            };
          }
        }
        return next;
      });

      setIndices((prev) =>
        prev.map((idx) => {
          if (Math.random() > 0.35) return idx;
          const delta = (Math.random() - 0.49) * 0.06;
          return {
            ...idx,
            value: Number((idx.value * (1 + delta / 100)).toFixed(2)),
            changePct: Number((idx.changePct + delta).toFixed(2)),
          };
        })
      );
    }, 2400);

    return () => window.clearInterval(timer);
  }, [liveStreamEnabled]);

  const assetMap = useMemo(() => {
    const map: Record<string, Asset> = {};
    for (const a of assets) map[a.symbol] = a;
    return map;
  }, [assets]);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0],
    [workspaces, activeWorkspaceId]
  );

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLiveStream = useCallback(() => {
    setLiveStreamEnabled((prev) => !prev);
  }, []);

  const toggleFavorite = useCallback((symbol: string) => {
    setFavorites((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  }, []);

  const selectWorkspace = useCallback(
    (id: string) => {
      const target = workspaces.find((w) => w.id === id);
      if (!target) return;
      setActiveWorkspaceId(id);
      setMaximizedModule(null);
      setGroupSymbols((prev) => ({
        ...prev,
        indigo: target.defaultSymbol,
        emerald: target.secondarySymbol ?? prev.emerald,
      }));
    },
    [workspaces]
  );

  const createWorkspace = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newWs: WorkspacePreset = {
        id: `ws-${Date.now()}`,
        name: trimmed,
        layoutMode: 'standard',
        visibleModules: ['watchlist', 'chart', 'orderTicket', 'depth', 'bottomDock'],
        defaultSymbol: groupSymbols.indigo,
      };
      setWorkspaces((prev) => [...prev, newWs]);
      setActiveWorkspaceId(newWs.id);
      pushToast({
        type: 'info',
        title: 'Yeni çalışma alanı oluşturuldu',
        detail: `${trimmed} çalışma alanına geçildi.`,
      });
    },
    [groupSymbols.indigo, pushToast]
  );

  const toggleWorkspaceModule = useCallback(
    (moduleId: WorkspaceModuleId) => {
      setWorkspaces((prev) =>
        prev.map((ws) => {
          if (ws.id !== activeWorkspaceId) return ws;
          const exists = ws.visibleModules.includes(moduleId);
          const nextModules = exists
            ? ws.visibleModules.filter((m) => m !== moduleId)
            : [...ws.visibleModules, moduleId];
          return {
            ...ws,
            layoutMode: nextModules.includes('chartSecondary') ? 'multi-chart' : 'standard',
            visibleModules: nextModules,
          };
        })
      );
    },
    [activeWorkspaceId]
  );

  const cycleModuleLink = useCallback((moduleId: WorkspaceModuleId) => {
    setModuleLinks((prev) => {
      const current = prev[moduleId];
      const next = LINK_CYCLE[(LINK_CYCLE.indexOf(current) + 1) % LINK_CYCLE.length];
      return { ...prev, [moduleId]: next };
    });
  }, []);

  const getSymbolForModule = useCallback(
    (moduleId: WorkspaceModuleId): string => {
      const group = moduleLinks[moduleId];
      if (group === 'none') {
        return independentSymbols[moduleId] ?? groupSymbols.indigo;
      }
      return groupSymbols[group];
    },
    [groupSymbols, independentSymbols, moduleLinks]
  );

  const selectSymbolForModule = useCallback(
    (moduleId: WorkspaceModuleId, symbol: string) => {
      const group = moduleLinks[moduleId];
      if (group === 'none') {
        setIndependentSymbols((prev) => ({ ...prev, [moduleId]: symbol }));
      } else {
        setGroupSymbols((prev) => ({ ...prev, [group]: symbol }));
      }
    },
    [moduleLinks]
  );

  const openSymbolInTerminal = useCallback((symbol: string) => {
    setGroupSymbols((prev) => ({ ...prev, indigo: symbol }));
    setActiveView('terminal');
  }, []);

  const triggerPrefillOrder = useCallback((symbol: string, price: number, side?: OrderSide) => {
    setPrefillOrder({ symbol, price, side, timestamp: Date.now() });
  }, []);

  // Selim actions
  const addAlert = useCallback(
    (alert: Omit<PriceAlert, 'id'>) => {
      const id = `ALT-${Date.now().toString().slice(-4)}`;
      setAlerts((prev) => [{ ...alert, id }, ...prev]);
      pushToast({
        type: 'success',
        title: `${alert.symbol} fiyat alarmı eklendi`,
        detail: `${alert.condition === 'ABOVE' ? 'Üzerine çıkınca' : 'Altına inince'}: ${formatMoney(alert.targetPrice, alert.currency)}`,
      });
    },
    [pushToast]
  );

  const toggleAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  }, []);

  const deleteAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const saveCompanyNote = useCallback(
    (symbol: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const nowStr = `Bugün ${new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date())}`;
      setNotes((prev) => {
        const exists = prev.some((n) => n.symbol === symbol);
        if (exists) {
          return prev.map((n) => (n.symbol === symbol ? { ...n, content: trimmed, updatedAt: nowStr } : n));
        }
        return [{ id: `NT-${Date.now()}`, symbol, updatedAt: nowStr, content: trimmed }, ...prev];
      });
      pushToast({
        type: 'success',
        title: `${symbol} şirket notu kaydedildi`,
        detail: 'Analiz notunuz masaüstü çalışma alanınızla senkronize edildi.',
      });
    },
    [pushToast]
  );

  const updatePositionRisk = useCallback(
    (symbol: string, stopLoss?: number, takeProfit?: number) => {
      setPositions((prev) =>
        prev.map((p) => (p.symbol === symbol ? { ...p, stopLoss, takeProfit } : p))
      );
      pushToast({
        type: 'success',
        title: `${symbol} pozisyon risk sınırları güncellendi`,
        detail: `Stop: ${stopLoss ?? 'Yok'} · Kâr Al: ${takeProfit ?? 'Yok'}`,
      });
    },
    [pushToast]
  );

  // Yağmur actions
  const createPortfolioSpace = useCallback(
    (name: string, visibility: 'PUBLIC_READY' | 'PRIVATE') => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const id = `space-${Date.now()}`;
      const newSpace: PortfolioSpace = {
        id,
        name: trimmed,
        description:
          visibility === 'PUBLIC_READY'
            ? 'Yayın modu uyumlu etiketli portföy alanı'
            : 'Kişisel takip için gizli etiketli alan',
        visibility,
        return1M: 3.4,
        return3M: 10.2,
        return1Y: 36.8,
        holdings: [
          { symbol: 'THYAO', name: 'Türk Hava Yolları', category: 'BIST Hisse', weightPct: 40, returnPct: 14.2, heldMonths: 3, color: '#5B6BEE' },
          { symbol: 'NVDA', name: 'NVIDIA Corporation', category: 'ABD Hisse', weightPct: 35, returnPct: 28.6, heldMonths: 5, color: '#2FC4A0' },
          { symbol: 'KZL', name: 'Altın Katılım Fonu', category: 'Altın / TEFAS', weightPct: 25, returnPct: 41.0, heldMonths: 7, color: '#F2B53A' },
        ],
      };
      setPortfolioSpaces((prev) => [...prev, newSpace]);
      setActiveSpaceId(id);
      pushToast({
        type: 'success',
        title: 'Yeni portföy alanı oluşturuldu',
        detail: `${trimmed} alanı tek hesabınız üzerinde etiketlendi.`,
      });
    },
    [pushToast]
  );

  // Orders & execution engine
  const placeOrder = useCallback(
    (input: PlaceOrderInput): boolean => {
      const asset = assetMap[input.symbol];
      if (!asset || input.quantity <= 0) return false;

      const execPrice =
        input.type === 'MARKET' ? asset.price : (input.limitPrice ?? input.stopPrice ?? asset.price);
      const commission =
        asset.market === 'BIST'
          ? 0
          : asset.market === 'US'
            ? 1.5
            : Number((execPrice * input.quantity * 0.002).toFixed(2));
      const grossTotal = execPrice * input.quantity;
      const totalWithCommission = grossTotal + commission;

      if (input.side === 'BUY') {
        const available = asset.currency === 'TRY' ? cashTry : cashUsd;
        if (totalWithCommission > available) {
          pushToast({
            type: 'error',
            title: 'Yetersiz alım gücü',
            detail: `Gerekli tutar: ${formatMoney(totalWithCommission, asset.currency)}`,
          });
          return false;
        }
      } else {
        const holding = positions.find((p) => p.symbol === asset.symbol);
        if (!holding || holding.quantity < input.quantity) {
          pushToast({
            type: 'error',
            title: 'Yetersiz pozisyon adedi',
            detail: `${asset.symbol} için elinizde ${holding ? holding.quantity : 0} adet bulunuyor.`,
          });
          return false;
        }
      }

      const nowStr = new Intl.DateTimeFormat('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());

      const orderId = `ORD-${Math.floor(10000 + Math.random() * 89999)}`;

      if (input.type === 'MARKET') {
        if (asset.currency === 'TRY') {
          setCashTry((c) => Number((input.side === 'BUY' ? c - totalWithCommission : c + grossTotal - commission).toFixed(2)));
        } else {
          setCashUsd((c) => Number((input.side === 'BUY' ? c - totalWithCommission : c + grossTotal - commission).toFixed(2)));
        }

        setPositions((prev) => {
          const existing = prev.find((p) => p.symbol === asset.symbol);
          if (input.side === 'BUY') {
            if (existing) {
              const totalQty = Number((existing.quantity + input.quantity).toFixed(4));
              const newAvg = (existing.quantity * existing.avgCost + input.quantity * execPrice) / totalQty;
              return prev.map((p) =>
                p.symbol === asset.symbol
                  ? { ...p, quantity: totalQty, avgCost: Number(newAvg.toFixed(2)) }
                  : p
              );
            }
            return [
              ...prev,
              {
                symbol: asset.symbol,
                market: asset.market,
                currency: asset.currency,
                quantity: input.quantity,
                avgCost: execPrice,
                heldMonths: 1,
              },
            ];
          } else {
            if (!existing) return prev;
            const remaining = Number((existing.quantity - input.quantity).toFixed(4));
            if (remaining <= 0.00005) {
              return prev.filter((p) => p.symbol !== asset.symbol);
            }
            return prev.map((p) => (p.symbol === asset.symbol ? { ...p, quantity: remaining } : p));
          }
        });

        setOrders((prev) => [
          {
            id: orderId,
            symbol: asset.symbol,
            market: asset.market,
            currency: asset.currency,
            side: input.side,
            type: input.type,
            quantity: input.quantity,
            price: execPrice,
            commission,
            status: 'FILLED',
            createdAt: `Bugün ${nowStr}`,
            source: input.source ?? 'MANUAL',
          },
          ...prev,
        ]);

        pushToast({
          type: 'success',
          title: `${asset.symbol} ${input.side === 'BUY' ? 'alış' : 'satış'} emri gerçekleşti`,
          detail: `${input.quantity} adet · ${formatMoney(execPrice, asset.currency)} (Komisyon: ${formatMoney(commission, asset.currency)})`,
        });
        return true;
      } else {
        setOrders((prev) => [
          {
            id: orderId,
            symbol: asset.symbol,
            market: asset.market,
            currency: asset.currency,
            side: input.side,
            type: input.type,
            quantity: input.quantity,
            price: execPrice,
            stopPrice: input.stopPrice,
            commission,
            status: 'OPEN',
            createdAt: `Bugün ${nowStr}`,
            source: input.source ?? 'MANUAL',
          },
          ...prev,
        ]);
        pushToast({
          type: 'info',
          title: `${asset.symbol} ${input.type === 'LIMIT' ? 'Limit' : 'Stop'} emri iletildi`,
          detail: `${input.quantity} adet · Hedef: ${formatMoney(execPrice, asset.currency)}`,
        });
        return true;
      }
    },
    [assetMap, cashTry, cashUsd, positions, pushToast]
  );

  // Onur actions
  const appendAuditLog = useCallback((entry: Omit<AgentAuditEntry, 'id' | 'timestamp'>) => {
    setAuditLogs((prev) => [
      {
        ...entry,
        id: `AUD-${Date.now().toString().slice(-5)}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: currentTimeStr(),
      },
      ...prev,
    ]);
  }, []);

  const updateAgent = useCallback((id: string, patch: Partial<AiAgent>) => {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  const createAgent = useCallback(
    (name: string, client: string, scope: AiAgent['scope']) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const randHex = Math.random().toString(16).slice(2, 6);
      const newAgent: AiAgent = {
        id: `agt-${Date.now()}`,
        name: trimmed,
        client,
        keyPrefix: `mds_ppr_${randHex}`,
        status: 'ACTIVE',
        mode: 'PAPER',
        scope,
        maxOrderAmountTry: 20000,
        dailyLimitTry: 60000,
        dailyUsedTry: 0,
        humanApprovalThresholdTry: 15000,
        allowedMarkets: ['BIST 30'],
        requireIdempotencyKey: true,
        lastActive: 'Az önce',
      };
      setAgents((prev) => [newAgent, ...prev]);
      appendAuditLog({
        agentId: newAgent.id,
        agentName: newAgent.name,
        keyPrefix: newAgent.keyPrefix,
        idempotencyKey: `idem_oauth_${randHex}`,
        action: 'READ',
        summary: 'Yeni MCP ajanı OAuth 2.0 ile bağlandı (Paper Modu)',
        reasoning: `Başlangıç yetkisi: ${scope}. Canlı emir için risk onayı bekleniyor.`,
      });
      pushToast({
        type: 'success',
        title: `${trimmed} bağlandı`,
        detail: `OAuth anahtarı (${newAgent.keyPrefix}...) Paper Trading modunda oluşturuldu.`,
      });
    },
    [appendAuditLog, pushToast]
  );

  const approveAgentOrder = useCallback(
    (approvalId: string) => {
      const target = pendingApprovals.find((p) => p.id === approvalId);
      if (!target) return;
      setPendingApprovals((prev) => prev.filter((p) => p.id !== approvalId));
      placeOrder({
        symbol: target.symbol,
        side: target.side,
        type: 'LIMIT',
        quantity: target.quantity,
        limitPrice: target.price,
        source: 'AGENT',
      });
      setAgents((prev) =>
        prev.map((a) =>
          a.id === target.agentId
            ? { ...a, dailyUsedTry: a.dailyUsedTry + target.estimatedTry, lastActive: 'Şimdi' }
            : a
        )
      );
      appendAuditLog({
        agentId: target.agentId,
        agentName: target.agentName,
        keyPrefix: target.keyPrefix,
        idempotencyKey: target.idempotencyKey,
        action: 'APPROVED',
        symbol: target.symbol,
        summary: `İnsan onayı verildi: ${target.quantity} adet ${target.symbol} Limit ${target.side === 'BUY' ? 'Alış' : 'Satış'}`,
        reasoning: target.reason,
      });
    },
    [pendingApprovals, placeOrder, appendAuditLog]
  );

  const rejectAgentOrder = useCallback(
    (approvalId: string) => {
      const target = pendingApprovals.find((p) => p.id === approvalId);
      if (!target) return;
      setPendingApprovals((prev) => prev.filter((p) => p.id !== approvalId));
      appendAuditLog({
        agentId: target.agentId,
        agentName: target.agentName,
        keyPrefix: target.keyPrefix,
        idempotencyKey: target.idempotencyKey,
        action: 'REJECTED',
        symbol: target.symbol,
        summary: `İnsan onayı reddedildi: ${target.symbol} (${target.quantity} adet)`,
        reasoning: 'Kullanıcı eşik üstü emri Ajan Konsolu üzerinden iptal etti.',
      });
      pushToast({
        type: 'info',
        title: 'Ajan emri reddedildi',
        detail: `${target.symbol} emri denetim kaydına işlendi.`,
      });
    },
    [pendingApprovals, appendAuditLog, pushToast]
  );

  /**
   * Gordias pre-trade risk engine for agent orders.
   * Every agent request passes the same guardrails a live MCP call would:
   * key status, permission scope, instrument allow-list, per-order and daily limits,
   * idempotency key and the human-approval threshold.
   */
  const evaluateAgentOrder = useCallback(
    (agent: AiAgent, input: AgentTestInput, idempotencyKey: string, replay: boolean): AgentCheckResult | null => {
      const asset = assetMap[input.symbol];
      if (!asset) return null;
      const estimatedTry = Math.round(
        input.quantity * asset.price * (asset.currency === 'USD' ? USD_TRY_RATE : 1)
      );
      const fmt = (v: number) => formatMoney(v, 'TRY', 0);
      const tags = marketTagsFor(asset);
      const marketOk = tags.some((t) => agent.allowedMarkets.includes(t));
      const alreadySeen = processedIdemKeys.current.has(idempotencyKey);

      const checks: AgentCheck[] = [
        {
          id: 'key',
          label: 'OAuth anahtarı ve ajan durumu',
          detail: agent.status === 'ACTIVE' ? `${agent.keyPrefix}… geçerli · ajan aktif` : 'Ajan duraklatılmış',
          status: agent.status === 'ACTIVE' ? 'PASS' : 'FAIL',
        },
        {
          id: 'scope',
          label: 'Yetki kapsamı',
          detail:
            agent.scope === 'READ_ONLY'
              ? 'Salt okuma: emir yetkisi yok'
              : agent.scope === 'PREPARE_ORDER'
                ? 'Emir hazırlama: yalnızca önizleme üretilir'
                : 'Emir gönderme yetkisi var',
          status: agent.scope === 'READ_ONLY' ? 'FAIL' : 'PASS',
        },
        {
          id: 'market',
          label: 'Enstrüman izin listesi',
          detail: marketOk
            ? `${asset.symbol} · ${tags.find((t) => agent.allowedMarkets.includes(t))} izinli`
            : `${asset.symbol} (${tags[0]}) izin listesinde değil`,
          status: marketOk ? 'PASS' : 'FAIL',
        },
        {
          id: 'single',
          label: 'Emir başı azami tutar',
          detail: `${fmt(estimatedTry)} / ${fmt(agent.maxOrderAmountTry)}`,
          status: estimatedTry <= agent.maxOrderAmountTry ? 'PASS' : 'FAIL',
        },
        {
          id: 'daily',
          label: 'Günlük toplam limit',
          detail: `${fmt(agent.dailyUsedTry + estimatedTry)} / ${fmt(agent.dailyLimitTry)}`,
          status: agent.dailyUsedTry + estimatedTry <= agent.dailyLimitTry ? 'PASS' : 'FAIL',
        },
        {
          id: 'idem',
          label: 'Tekil emir anahtarı',
          detail: !agent.requireIdempotencyKey
            ? alreadySeen
              ? 'Zorunlu değil · aynı istek ikinci kez işlenecek!'
              : 'Zorunlu değil · tekrar gönderimler korunmuyor'
            : alreadySeen
              ? `${idempotencyKey} daha önce işlendi · tekrar engellendi`
              : `${idempotencyKey} ilk kez görüldü`,
          status: agent.requireIdempotencyKey ? (alreadySeen ? 'FAIL' : 'PASS') : 'SKIP',
        },
        {
          id: 'human',
          label: 'İnsan onayı eşiği',
          detail:
            estimatedTry > agent.humanApprovalThresholdTry
              ? `${fmt(estimatedTry)} > ${fmt(agent.humanApprovalThresholdTry)} · mobil onay gerekir`
              : `${fmt(estimatedTry)} ≤ ${fmt(agent.humanApprovalThresholdTry)} · onaysız iletilebilir`,
          status: estimatedTry > agent.humanApprovalThresholdTry ? 'HOLD' : 'PASS',
        },
      ];

      const failed = checks.find((c) => c.status === 'FAIL');
      const duplicate = failed?.id === 'idem';
      const sideLabel = input.side === 'BUY' ? 'Alış' : 'Satış';
      const unit = asset.market === 'BIST' ? 'lot' : 'adet';
      const base = {
        agentId: agent.id,
        agentName: agent.name,
        keyPrefix: agent.keyPrefix,
        idempotencyKey,
        symbol: asset.symbol,
      };

      let outcome: AgentCheckResult['outcome'];
      if (failed) {
        outcome = duplicate ? 'DUPLICATE' : 'BLOCKED';
        appendAuditLog({
          ...base,
          action: 'RISK_BLOCKED',
          summary: duplicate
            ? `Tekrarlanan istek engellendi: ${input.quantity} ${unit} ${asset.symbol}`
            : `Emir engellendi: ${failed.label}`,
          reasoning: duplicate
            ? 'Bağlantı kopması sonrası aynı Idempotency-Key ile gelen istek ikinci kez işlenmedi.'
            : failed.detail,
        });
        pushToast({
          type: 'error',
          title: duplicate ? 'Çift emir engellendi' : 'Risk kuralı emri engelledi',
          detail: duplicate ? `${idempotencyKey} zaten işlenmişti.` : `${agent.name}: ${failed.detail}`,
        });
      } else if (agent.mode === 'PAPER' || agent.scope === 'PREPARE_ORDER') {
        outcome = 'PAPER';
        processedIdemKeys.current.add(idempotencyKey);
        appendAuditLog({
          ...base,
          action: 'PREVIEW',
          summary: `${agent.mode === 'PAPER' ? 'Paper Trading' : 'Emir önizleme'}: ${input.quantity} ${unit} ${asset.symbol} ${sideLabel}`,
          reasoning:
            agent.mode === 'PAPER'
              ? 'Sanal portföyde simüle edildi; gerçek bakiye etkilenmedi.'
              : 'Ajan yalnızca emir hazırlayabilir; kullanıcı onayı için taslak oluşturuldu.',
        });
        pushToast({
          type: 'info',
          title: agent.mode === 'PAPER' ? 'Paper Trading emri simüle edildi' : 'Emir taslağı hazırlandı',
          detail: `${agent.name}: ${input.quantity} ${unit} ${asset.symbol}`,
        });
      } else if (checks.some((c) => c.status === 'HOLD')) {
        outcome = 'HELD';
        processedIdemKeys.current.add(idempotencyKey);
        setPendingApprovals((prev) => [
          {
            id: `APR-${Date.now().toString().slice(-4)}`,
            agentId: agent.id,
            agentName: agent.name,
            keyPrefix: agent.keyPrefix,
            idempotencyKey,
            symbol: asset.symbol,
            side: input.side,
            quantity: input.quantity,
            price: asset.price,
            currency: asset.currency,
            estimatedTry,
            reason: 'Konsoldan tetiklenen test sinyali · kademe alış ağırlığı ve momentum teyidi.',
            triggerRule: `İnsan onayı eşiği (${fmt(agent.humanApprovalThresholdTry)}) aşıldı · Mobil onay bildirimi gönderildi`,
            createdAt: `Bugün ${currentTimeStr().slice(0, 5)}`,
          },
          ...prev,
        ]);
        appendAuditLog({
          ...base,
          action: 'PREVIEW',
          summary: `${input.quantity} ${unit} ${asset.symbol} insan onay kuyruğuna alındı`,
          reasoning: `Tahmini tutar ${fmt(estimatedTry)} onay eşiğini aşıyor. Midas mobil uygulamasına push bildirimi gönderildi.`,
        });
        pushToast({
          type: 'info',
          title: 'Ajan emri onayınızı bekliyor',
          detail: `${asset.symbol} · ${input.quantity} ${unit} · mobil bildirim gönderildi`,
        });
      } else {
        outcome = 'EXECUTED';
        processedIdemKeys.current.add(idempotencyKey);
        placeOrder({
          symbol: asset.symbol,
          side: input.side,
          type: 'MARKET',
          quantity: input.quantity,
          source: 'AGENT',
        });
        setAgents((prev) =>
          prev.map((a) =>
            a.id === agent.id ? { ...a, dailyUsedTry: a.dailyUsedTry + estimatedTry, lastActive: 'Şimdi' } : a
          )
        );
        appendAuditLog({
          ...base,
          action: 'EXECUTED',
          summary: `${input.quantity} ${unit} ${asset.symbol} ${sideLabel} otomatik iletildi`,
          reasoning: replay && !agent.requireIdempotencyKey
            ? 'Uyarı: Tekil anahtar zorunlu olmadığı için tekrarlanan istek ikinci bir emir olarak iletildi.'
            : 'Tüm risk ve onay sınırları içinde kaldığı için doğrudan borsaya iletildi.',
        });
      }

      const result: AgentCheckResult = {
        agentId: agent.id,
        agentName: agent.name,
        idempotencyKey,
        symbol: asset.symbol,
        side: input.side,
        quantity: input.quantity,
        price: asset.price,
        currency: asset.currency,
        estimatedTry,
        checks,
        outcome,
        replay,
        timestamp: currentTimeStr(),
      };
      setLastAgentCheck(result);
      return result;
    },
    [assetMap, appendAuditLog, pushToast, placeOrder]
  );

  const runAgentTest = useCallback(
    (agentId: string, input: AgentTestInput) => {
      const agent = agents.find((a) => a.id === agentId);
      if (!agent) return null;
      const idem = `idem_${Date.now().toString().slice(-6)}_${input.symbol.toLowerCase()}`;
      return evaluateAgentOrder(agent, input, idem, false);
    },
    [agents, evaluateAgentOrder]
  );

  /** Simulates a dropped connection: the agent retries the exact same request with the same Idempotency-Key. */
  const replayAgentTest = useCallback(() => {
    if (!lastAgentCheck) return null;
    const agent = agents.find((a) => a.id === lastAgentCheck.agentId);
    if (!agent) return null;
    return evaluateAgentOrder(
      agent,
      { symbol: lastAgentCheck.symbol, side: lastAgentCheck.side, quantity: lastAgentCheck.quantity },
      lastAgentCheck.idempotencyKey,
      true
    );
  }, [agents, evaluateAgentOrder, lastAgentCheck]);

  const requestFocus = useCallback((view: AppViewId, target: string) => {
    setActiveView(view);
    setFocusRequest({ view, target, nonce: Date.now() });
  }, []);

  const cancelOrder = useCallback(
    (orderId: string) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'CANCELLED' } : o)));
      pushToast({
        type: 'info',
        title: 'Emir iptal edildi',
        detail: `${orderId} numaralı bekleyen emir iptal edildi.`,
      });
    },
    [pushToast]
  );

  const buyTefasFund = useCallback(
    (code: string, amountTry: number): boolean => {
      const fund = TEFAS_FUNDS.find((f) => f.code === code);
      if (!fund || amountTry <= 0) return false;
      if (amountTry > cashTry) {
        pushToast({
          type: 'error',
          title: 'Yetersiz TL bakiyesi',
          detail: `Mevcut TL bakiye: ${formatMoney(cashTry, 'TRY')}`,
        });
        return false;
      }
      const units = Math.floor(amountTry / fund.price);
      if (units <= 0) return false;
      const actualCost = Number((units * fund.price).toFixed(2));
      setCashTry((c) => Number((c - actualCost).toFixed(2)));
      setFundHoldings((prev) => {
        const existing = prev.find((h) => h.code === code);
        if (existing) {
          const totalUnits = existing.units + units;
          const avg = (existing.units * existing.avgCost + actualCost) / totalUnits;
          return prev.map((h) =>
            h.code === code ? { ...h, units: totalUnits, avgCost: Number(avg.toFixed(4)) } : h
          );
        }
        return [...prev, { code, units, avgCost: fund.price }];
      });
      pushToast({
        type: 'success',
        title: `${code} fon alım talebi oluşturuldu`,
        detail: `${units.toLocaleString('tr-TR')} pay · ${formatMoney(actualCost, 'TRY')} (Komisyon: 0,00 ₺)`,
      });
      return true;
    },
    [cashTry, pushToast]
  );

  const requestIpo = useCallback(
    (code: string, lots: number): boolean => {
      const ipo = ipos.find((i) => i.code === code);
      if (!ipo || lots < ipo.minLot) return false;
      const cost = lots * ipo.price;
      if (cost > cashTry) {
        pushToast({
          type: 'error',
          title: 'Yetersiz TL bakiyesi',
          detail: `Halka arz talebi için ${formatMoney(cost, 'TRY')} gerekiyor.`,
        });
        return false;
      }
      setCashTry((c) => Number((c - cost).toFixed(2)));
      setIpos((prev) =>
        prev.map((i) =>
          i.code === code ? { ...i, requestedLots: (i.requestedLots ?? 0) + lots } : i
        )
      );
      pushToast({
        type: 'success',
        title: `${code} halka arz talebi alındı`,
        detail: `${lots} lot · ${formatMoney(cost, 'TRY')} bloke edildi.`,
      });
      return true;
    },
    [cashTry, ipos, pushToast]
  );

  const convertCurrency = useCallback(
    (from: CurrencyType, amount: number): boolean => {
      if (amount <= 0) return false;
      if (from === 'TRY') {
        if (amount > cashTry) {
          pushToast({ type: 'error', title: 'Yetersiz TL bakiyesi' });
          return false;
        }
        const receivedUsd = Number((amount / USD_TRY_RATE).toFixed(2));
        setCashTry((c) => Number((c - amount).toFixed(2)));
        setCashUsd((c) => Number((c + receivedUsd).toFixed(2)));
        pushToast({
          type: 'success',
          title: 'Döviz çevrimi tamamlandı',
          detail: `${formatMoney(amount, 'TRY')} -> ${formatMoney(receivedUsd, 'USD')}`,
        });
        return true;
      } else {
        if (amount > cashUsd) {
          pushToast({ type: 'error', title: 'Yetersiz USD bakiyesi' });
          return false;
        }
        const receivedTry = Number((amount * USD_TRY_RATE).toFixed(2));
        setCashUsd((c) => Number((c - amount).toFixed(2)));
        setCashTry((c) => Number((c + receivedTry).toFixed(2)));
        pushToast({
          type: 'success',
          title: 'Döviz çevrimi tamamlandı',
          detail: `${formatMoney(amount, 'USD')} -> ${formatMoney(receivedTry, 'TRY')}`,
        });
        return true;
      }
    },
    [cashTry, cashUsd, pushToast]
  );

  const transferCash = useCallback(
    (currency: CurrencyType, amount: number, direction: 'DEPOSIT' | 'WITHDRAW'): boolean => {
      if (amount <= 0) return false;
      if (direction === 'WITHDRAW') {
        const avail = currency === 'TRY' ? cashTry : cashUsd;
        if (amount > avail) {
          pushToast({ type: 'error', title: 'Çekim için yetersiz bakiye' });
          return false;
        }
      }
      const signed = direction === 'DEPOSIT' ? amount : -amount;
      if (currency === 'TRY') {
        setCashTry((c) => Number((c + signed).toFixed(2)));
      } else {
        setCashUsd((c) => Number((c + signed).toFixed(2)));
      }
      pushToast({
        type: 'success',
        title: direction === 'DEPOSIT' ? 'Bakiye hesabına aktarıldı' : 'Para çekme talebi iletildi',
        detail: `${formatMoney(amount, currency)}`,
      });
      return true;
    },
    [cashTry, cashUsd, pushToast]
  );

  const value: TradingContextValue = {
    theme,
    toggleTheme,
    activeView,
    setActiveView,
    broadcastMode,
    setBroadcastMode,
    toggleBroadcastMode,
    assets,
    assetMap,
    indices,
    tefasFunds: TEFAS_FUNDS,
    ipos,
    liveStreamEnabled,
    toggleLiveStream,
    usdTryRate: USD_TRY_RATE,
    favorites,
    toggleFavorite,
    workspaces,
    activeWorkspaceId,
    activeWorkspace,
    selectWorkspace,
    createWorkspace,
    toggleWorkspaceModule,
    maximizedModule,
    setMaximizedModule,
    moduleLinks,
    cycleModuleLink,
    groupSymbols,
    independentSymbols,
    getSymbolForModule,
    selectSymbolForModule,
    openSymbolInTerminal,
    derivatives,
    alerts,
    addAlert,
    toggleAlert,
    deleteAlert,
    notes,
    saveCompanyNote,
    updatePositionRisk,
    portfolioSpaces,
    activeSpaceId,
    setActiveSpaceId,
    createPortfolioSpace,
    agents,
    pendingApprovals,
    auditLogs,
    updateAgent,
    createAgent,
    approveAgentOrder,
    rejectAgentOrder,
    runAgentTest,
    replayAgentTest,
    lastAgentCheck,
    appendAuditLog,
    cashTry,
    cashUsd,
    positions,
    fundHoldings,
    orders,
    placeOrder,
    cancelOrder,
    buyTefasFund,
    requestIpo,
    convertCurrency,
    transferCash,
    prefillOrder,
    triggerPrefillOrder,
    searchOpen,
    setSearchOpen,
    cashModalOpen,
    setCashModalOpen,
    moduleDrawerOpen,
    setModuleDrawerOpen,
    toasts,
    dismissToast,
    pushToast,
    notifications,
    tourOpen,
    setTourOpen,
    focusRequest,
    requestFocus,
  };

  return <TradingContext.Provider value={value}>{children}</TradingContext.Provider>;
};

export function useTrading(): TradingContextValue {
  const ctx = useContext(TradingContext);
  if (!ctx) throw new Error('useTrading must be used inside TradingProvider');
  return ctx;
}
