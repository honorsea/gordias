export type MarketType = 'BIST' | 'US' | 'TEFAS' | 'CRYPTO';
export type CurrencyType = 'TRY' | 'USD';
export type ThemeMode = 'dark' | 'light';
export type LinkGroup = 'indigo' | 'emerald' | 'amber' | 'none';
export type AppViewId = 'terminal' | 'studio' | 'agents' | 'portfolio' | 'markets' | 'orders';
export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP' | 'STOP_LIMIT';
export type OrderStatus = 'OPEN' | 'FILLED' | 'CANCELLED';
export type Timeframe = '1G' | '1H' | '1A' | '3A' | '1Y';

export interface Asset {
  symbol: string;
  name: string;
  market: MarketType;
  exchange: string;
  currency: CurrencyType;
  sector: string;
  price: number;
  prevClose: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  marketCap: string;
  peRatio?: number;
  pbRatio?: number;
  dividendYield?: number;
  fractionalAllowed?: boolean;
  sparkline: number[];
  lastTickDirection?: 'up' | 'down' | null;
}

export interface MarketIndex {
  code: string;
  name: string;
  value: number;
  changePct: number;
}

export interface Position {
  symbol: string;
  market: MarketType;
  currency: CurrencyType;
  quantity: number;
  avgCost: number;
  stopLoss?: number;
  takeProfit?: number;
  heldMonths?: number;
}

export interface DerivativePosition {
  id: string;
  contract: string;
  underlying: string;
  type: 'VIOP' | 'OPTION';
  direction: 'LONG' | 'SHORT';
  currency: CurrencyType;
  contracts: number;
  entryPrice: number;
  markPrice: number;
  marginUsed: number;
  delta: number;
  expiry: string;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  condition: 'ABOVE' | 'BELOW';
  targetPrice: number;
  currency: CurrencyType;
  active: boolean;
  note?: string;
}

export interface CompanyNote {
  id: string;
  symbol: string;
  updatedAt: string;
  content: string;
}

export interface PortfolioSpace {
  id: string;
  name: string;
  description: string;
  visibility: 'PUBLIC_READY' | 'PRIVATE';
  return1M: number;
  return3M: number;
  return1Y: number;
  holdings: {
    symbol: string;
    name: string;
    category: string;
    weightPct: number;
    returnPct: number;
    heldMonths: number;
    color: string;
  }[];
}

export type AgentScope = 'READ_ONLY' | 'PREPARE_ORDER' | 'EXECUTE_ORDER';
export type AgentMode = 'PAPER' | 'LIVE';

export interface AiAgent {
  id: string;
  name: string;
  client: string;
  keyPrefix: string;
  status: 'ACTIVE' | 'PAUSED';
  mode: AgentMode;
  scope: AgentScope;
  maxOrderAmountTry: number;
  dailyLimitTry: number;
  dailyUsedTry: number;
  humanApprovalThresholdTry: number;
  allowedMarkets: string[];
  requireIdempotencyKey: boolean;
  lastActive: string;
}

export interface PendingAgentApproval {
  id: string;
  agentId: string;
  agentName: string;
  keyPrefix: string;
  idempotencyKey: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  currency: CurrencyType;
  estimatedTry: number;
  reason: string;
  triggerRule: string;
  createdAt: string;
}

export interface AgentAuditEntry {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  keyPrefix: string;
  idempotencyKey: string;
  action: 'EXECUTED' | 'APPROVED' | 'REJECTED' | 'RISK_BLOCKED' | 'PREVIEW' | 'READ';
  symbol?: string;
  summary: string;
  reasoning: string;
}

export interface Order {
  id: string;
  symbol: string;
  market: MarketType;
  currency: CurrencyType;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price: number;
  stopPrice?: number;
  commission: number;
  status: OrderStatus;
  createdAt: string;
  source?: 'MANUAL' | 'AGENT';
}

export interface TefasFund {
  code: string;
  name: string;
  founder: string;
  category: 'Hisse Senedi' | 'Teknoloji' | 'Altın & Kıymetli Maden' | 'Değişken' | 'Para Piyasası';
  price: number;
  return1M: number;
  return1Y: number;
  return3Y: number;
  riskScore: number;
  managementFee: number;
  investorCount: number;
}

export interface IpoItem {
  code: string;
  company: string;
  sector: string;
  price: number;
  dates: string;
  method: string;
  status: 'Talep Toplanıyor' | 'Yakında' | 'İşlem Görüyor';
  minLot: number;
  requestedLots?: number;
}

export interface DividendItem {
  symbol: string;
  name: string;
  market: 'BIST' | 'US';
  currency: CurrencyType;
  exDate: string;
  payDate: string;
  amountPerShare: number;
  yieldPct: number;
}

export interface OptionContract {
  strike: number;
  expiry: string;
  callBid: number;
  callAsk: number;
  callIv: number;
  callVolume: number;
  putBid: number;
  putAsk: number;
  putIv: number;
  putVolume: number;
}

export interface NewsItem {
  id: string;
  symbol?: string;
  source: 'KAP' | 'Midas Kulakları' | 'Bloomberg' | 'Reuters';
  time: string;
  title: string;
}

export interface BrokerDistribution {
  broker: string;
  netVolume: number;
  sharePct: number;
  avgPrice: number;
  side: 'BUY' | 'SELL';
}

export type WorkspaceModuleId =
  | 'watchlist'
  | 'chart'
  | 'chartSecondary'
  | 'orderTicket'
  | 'depth'
  | 'bottomDock';

export interface WorkspacePreset {
  id: string;
  name: string;
  layoutMode: 'standard' | 'multi-chart';
  visibleModules: WorkspaceModuleId[];
  defaultSymbol: string;
  secondarySymbol?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  detail?: string;
}

export interface NotificationItem extends ToastMessage {
  time: string;
}

export type AgentCheckStatus = 'PASS' | 'FAIL' | 'HOLD' | 'SKIP';

export interface AgentCheck {
  id: string;
  label: string;
  detail: string;
  status: AgentCheckStatus;
}

export interface AgentTestInput {
  symbol: string;
  side: OrderSide;
  quantity: number;
}

export interface AgentCheckResult {
  agentId: string;
  agentName: string;
  idempotencyKey: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  price: number;
  currency: CurrencyType;
  estimatedTry: number;
  checks: AgentCheck[];
  outcome: 'EXECUTED' | 'PAPER' | 'HELD' | 'BLOCKED' | 'DUPLICATE';
  replay: boolean;
  timestamp: string;
}

/** Case-tour focus request: navigate to a view and spotlight an element tagged with data-tour. */
export interface FocusRequest {
  view: AppViewId;
  target: string;
  nonce: number;
}
