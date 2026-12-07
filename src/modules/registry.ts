import type { AppViewId, LinkGroup, WorkspaceModuleId } from '../types/market';

/**
 * GORDIAS — VIEW & WORKSPACE MODULE REGISTRY
 * Gordias views (one per persona) + core Midas screens, and the Atlas-style
 * terminal modules that can be shown, linked, resized and rearranged.
 */

export type PersonaId = 'selim' | 'yagmur' | 'onur';

export interface AppViewConfig {
  id: AppViewId;
  label: string;
  railLabel: string;
  description: string;
  group: 'gordias' | 'midas';
  persona?: PersonaId;
}

export interface WorkspaceModuleMeta {
  id: WorkspaceModuleId;
  title: string;
  description: string;
  defaultLink: LinkGroup;
  supportsLinking: boolean;
}

export const APP_VIEWS: AppViewConfig[] = [
  {
    id: 'terminal',
    label: 'Çalışma Alanı',
    railLabel: 'Çalışma',
    description: 'Çoklu panel, ısı haritası, indikatörlü grafik ve birleşik risk',
    group: 'gordias',
    persona: 'selim',
  },
  {
    id: 'studio',
    label: 'Yayın Stüdyosu',
    railLabel: 'Stüdyo',
    description: 'Yayın modu, etiketli portföy alanları ve doğrulanmış kart',
    group: 'gordias',
    persona: 'yagmur',
  },
  {
    id: 'agents',
    label: 'Ajan Konsolu',
    railLabel: 'Ajanlar',
    description: 'Uzak MCP sunucusu, risk sınırları, insan onayı ve denetim kaydı',
    group: 'gordias',
    persona: 'onur',
  },
  {
    id: 'portfolio',
    label: 'Portföy',
    railLabel: 'Portföy',
    description: 'Varlık dağılımı, toplam getiri ve nakit',
    group: 'midas',
  },
  {
    id: 'markets',
    label: 'Piyasalar',
    railLabel: 'Piyasalar',
    description: 'BIST, ABD, opsiyonlar, TEFAS, halka arz, temettü ve kripto',
    group: 'midas',
  },
  {
    id: 'orders',
    label: 'Emirler',
    railLabel: 'Emirler',
    description: 'Bekleyen emirler, gerçekleşen işlemler ve komisyon',
    group: 'midas',
  },
];

export const WORKSPACE_MODULES: Record<WorkspaceModuleId, WorkspaceModuleMeta> = {
  watchlist: {
    id: 'watchlist',
    title: 'Takip listesi',
    description: 'Liste ve ısı haritası görünümüyle BIST, ABD ve kripto takibi',
    defaultLink: 'indigo',
    supportsLinking: true,
  },
  chart: {
    id: 'chart',
    title: 'Grafik',
    description: 'İndikatörler, seviye çizimi, OHLC göstergesi ve grafikten emir',
    defaultLink: 'indigo',
    supportsLinking: true,
  },
  chartSecondary: {
    id: 'chartSecondary',
    title: 'İkinci grafik',
    description: 'Farklı bir sembolü yan yana karşılaştırmak için bağımsız grafik',
    defaultLink: 'emerald',
    supportsLinking: true,
  },
  orderTicket: {
    id: 'orderTicket',
    title: 'Hızlı emir',
    description: 'Piyasa, limit, stop ve ABD parçalı hisse emirleri',
    defaultLink: 'indigo',
    supportsLinking: true,
  },
  depth: {
    id: 'depth',
    title: 'Derinlik & notlar',
    description: 'Kademe, AKD, şirket notları ve KAP akışı',
    defaultLink: 'indigo',
    supportsLinking: true,
  },
  bottomDock: {
    id: 'bottomDock',
    title: 'Birleşik risk',
    description: 'Spot + VİOP + opsiyon riski, TP/SL, alarmlar ve şirket karşılaştırma',
    defaultLink: 'none',
    supportsLinking: false,
  },
};

export const LINK_GROUPS: { id: LinkGroup; label: string; color: string }[] = [
  { id: 'indigo', label: 'Grup 1 · Mavi', color: 'var(--link-indigo)' },
  { id: 'emerald', label: 'Grup 2 · Yeşil', color: 'var(--link-emerald)' },
  { id: 'amber', label: 'Grup 3 · Sarı', color: 'var(--link-amber)' },
  { id: 'none', label: 'Bağımsız', color: 'transparent' },
];
