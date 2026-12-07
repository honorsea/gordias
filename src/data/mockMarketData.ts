import type {
  Asset,
  BrokerDistribution,
  DividendItem,
  IpoItem,
  MarketIndex,
  NewsItem,
  OptionContract,
  Order,
  Position,
  TefasFund,
  Timeframe,
  WorkspacePreset,
} from '../types/market';

export const USD_TRY_RATE = 35.42;

export const INITIAL_INDICES: MarketIndex[] = [
  { code: 'XU100', name: 'BIST 100', value: 10248.65, changePct: 1.42 },
  { code: 'XU030', name: 'BIST 30', value: 11384.20, changePct: 1.58 },
  { code: 'XBANK', name: 'Bankacılık', value: 14820.10, changePct: 2.14 },
  { code: 'SPX', name: 'S&P 500', value: 6084.35, changePct: 0.64 },
  { code: 'NDX', name: 'NASDAQ 100', value: 21492.80, changePct: 1.12 },
  { code: 'USDTRY', name: 'USD/TRY', value: USD_TRY_RATE, changePct: 0.08 },
];

export const INITIAL_ASSETS: Asset[] = [
  // BORSA İSTANBUL (BIST)
  {
    symbol: 'THYAO',
    name: 'Türk Hava Yolları',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Ulaştırma',
    price: 314.5,
    prevClose: 306.75,
    open: 308.0,
    high: 317.25,
    low: 307.5,
    volume: 14820450,
    marketCap: '434,0 Mlr ₺',
    peRatio: 4.18,
    pbRatio: 0.76,
    dividendYield: 2.15,
    sparkline: [302, 304.5, 303.8, 306.2, 309.0, 308.4, 311.5, 313.2, 314.5],
  },
  {
    symbol: 'ASELS',
    name: 'Aselsan Elektronik',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Savunma & Teknoloji',
    price: 78.45,
    prevClose: 75.8,
    open: 76.1,
    high: 79.15,
    low: 75.9,
    volume: 21340800,
    marketCap: '357,7 Mlr ₺',
    peRatio: 22.4,
    pbRatio: 2.65,
    dividendYield: 0.42,
    sparkline: [74.1, 74.8, 75.2, 75.8, 76.5, 77.1, 77.9, 78.0, 78.45],
  },
  {
    symbol: 'TUPRS',
    name: 'Tüpraş Türkiye Petrol Rafinerileri',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Enerji',
    price: 158.8,
    prevClose: 160.2,
    open: 160.5,
    high: 161.4,
    low: 157.9,
    volume: 9412600,
    marketCap: '306,0 Mlr ₺',
    peRatio: 8.6,
    pbRatio: 1.24,
    dividendYield: 8.95,
    sparkline: [162.1, 161.4, 160.8, 160.2, 160.9, 159.7, 159.1, 158.6, 158.8],
  },
  {
    symbol: 'GARAN',
    name: 'Garanti BBVA',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Bankacılık',
    price: 134.6,
    prevClose: 131.2,
    open: 131.8,
    high: 135.7,
    low: 131.4,
    volume: 18940200,
    marketCap: '565,3 Mlr ₺',
    peRatio: 5.9,
    pbRatio: 1.82,
    dividendYield: 2.4,
    sparkline: [128.5, 129.2, 130.0, 131.2, 132.1, 133.4, 133.8, 134.1, 134.6],
  },
  {
    symbol: 'KCHOL',
    name: 'Koç Holding',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Holding',
    price: 204.2,
    prevClose: 201.6,
    open: 202.0,
    high: 205.8,
    low: 201.3,
    volume: 7650300,
    marketCap: '517,8 Mlr ₺',
    peRatio: 9.2,
    pbRatio: 1.05,
    dividendYield: 3.8,
    sparkline: [199.4, 200.1, 200.8, 201.6, 202.4, 201.9, 203.1, 203.8, 204.2],
  },
  {
    symbol: 'BIMAS',
    name: 'BİM Birleşik Mağazalar',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Perakende',
    price: 542.0,
    prevClose: 536.5,
    open: 538.0,
    high: 546.5,
    low: 535.0,
    volume: 3120400,
    marketCap: '329,1 Mlr ₺',
    peRatio: 16.8,
    pbRatio: 3.12,
    dividendYield: 2.1,
    sparkline: [531, 533, 535, 536.5, 539, 538, 540.5, 541, 542],
  },
  {
    symbol: 'FROTO',
    name: 'Ford Otosan',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Otomotiv',
    price: 1024.0,
    prevClose: 1038.0,
    open: 1036.0,
    high: 1042.0,
    low: 1018.0,
    volume: 1185900,
    marketCap: '359,3 Mlr ₺',
    peRatio: 8.9,
    pbRatio: 3.64,
    dividendYield: 5.4,
    sparkline: [1048, 1044, 1041, 1038, 1034, 1031, 1029, 1026, 1024],
  },
  {
    symbol: 'SISE',
    name: 'Türkiye Şişe ve Cam Fabrikaları',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Cam & Sanayi',
    price: 43.18,
    prevClose: 42.64,
    open: 42.7,
    high: 43.62,
    low: 42.54,
    volume: 19450100,
    marketCap: '132,3 Mlr ₺',
    peRatio: 11.4,
    pbRatio: 0.72,
    dividendYield: 1.9,
    sparkline: [42.1, 42.3, 42.2, 42.64, 42.8, 43.0, 42.94, 43.1, 43.18],
  },
  {
    symbol: 'EREGL',
    name: 'Ereğli Demir ve Çelik',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Metal Ana',
    price: 52.85,
    prevClose: 53.4,
    open: 53.5,
    high: 53.95,
    low: 52.5,
    volume: 16210500,
    marketCap: '185,0 Mlr ₺',
    peRatio: 14.1,
    pbRatio: 0.84,
    dividendYield: 1.5,
    sparkline: [54.1, 53.9, 53.7, 53.4, 53.2, 53.3, 53.0, 52.9, 52.85],
  },
  {
    symbol: 'AKBNK',
    name: 'Akbank',
    market: 'BIST',
    exchange: 'BIST Yıldız Pazar',
    currency: 'TRY',
    sector: 'Bankacılık',
    price: 67.35,
    prevClose: 65.85,
    open: 66.0,
    high: 67.9,
    low: 65.9,
    volume: 28400300,
    marketCap: '350,2 Mlr ₺',
    peRatio: 5.6,
    pbRatio: 1.52,
    dividendYield: 2.85,
    sparkline: [64.4, 64.9, 65.2, 65.85, 66.2, 66.5, 66.9, 67.1, 67.35],
  },

  // ABD BORSALARI (NASDAQ / NYSE)
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    market: 'US',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Yarı İletkenler',
    price: 142.86,
    prevClose: 138.4,
    open: 139.25,
    high: 144.1,
    low: 138.9,
    volume: 48290400,
    marketCap: '$3,50 Tn',
    peRatio: 54.2,
    pbRatio: 46.8,
    dividendYield: 0.03,
    fractionalAllowed: true,
    sparkline: [135.4, 136.8, 137.2, 138.4, 139.9, 141.1, 140.8, 142.2, 142.86],
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    market: 'US',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Tüketici Teknolojisi',
    price: 238.45,
    prevClose: 236.1,
    open: 236.8,
    high: 239.9,
    low: 236.2,
    volume: 31480200,
    marketCap: '$3,61 Tn',
    peRatio: 35.8,
    pbRatio: 52.1,
    dividendYield: 0.42,
    fractionalAllowed: true,
    sparkline: [234.1, 234.8, 235.6, 236.1, 236.9, 237.4, 237.1, 238.0, 238.45],
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    market: 'US',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Yazılım & Bulut',
    price: 446.2,
    prevClose: 442.85,
    open: 443.4,
    high: 448.6,
    low: 442.1,
    volume: 16240900,
    marketCap: '$3,32 Tn',
    peRatio: 36.1,
    pbRatio: 11.4,
    dividendYield: 0.74,
    fractionalAllowed: true,
    sparkline: [439.5, 440.8, 441.2, 442.85, 443.6, 444.9, 445.1, 445.7, 446.2],
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    market: 'US',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Elektrikli Araç & AI',
    price: 358.9,
    prevClose: 365.4,
    open: 366.2,
    high: 368.8,
    low: 355.4,
    volume: 62140800,
    marketCap: '$1,15 Tn',
    peRatio: 96.4,
    pbRatio: 16.2,
    dividendYield: 0,
    fractionalAllowed: true,
    sparkline: [371.2, 369.5, 367.8, 365.4, 363.2, 364.1, 361.0, 359.6, 358.9],
  },
  {
    symbol: 'AMZN',
    name: 'Amazon.com, Inc.',
    market: 'US',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'E-Ticaret & Bulut',
    price: 218.74,
    prevClose: 215.3,
    open: 216.0,
    high: 220.15,
    low: 215.4,
    volume: 28940100,
    marketCap: '$2,30 Tn',
    peRatio: 44.5,
    pbRatio: 8.9,
    dividendYield: 0,
    fractionalAllowed: true,
    sparkline: [212.6, 213.4, 214.8, 215.3, 216.2, 217.1, 217.6, 218.1, 218.74],
  },
  {
    symbol: 'SPY',
    name: 'SPDR S&P 500 ETF Trust',
    market: 'US',
    exchange: 'NYSE Arca',
    currency: 'USD',
    sector: 'Endeks ETF',
    price: 606.15,
    prevClose: 602.3,
    open: 603.1,
    high: 607.4,
    low: 602.5,
    volume: 38120500,
    marketCap: '$632 Mlr',
    peRatio: 24.8,
    dividendYield: 1.24,
    fractionalAllowed: true,
    sparkline: [599.2, 600.1, 601.4, 602.3, 603.4, 604.2, 604.8, 605.5, 606.15],
  },

  // MIDAS KRİPTO
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    market: 'CRYPTO',
    exchange: 'Midas Kripto',
    currency: 'USD',
    sector: 'Kripto Varlık',
    price: 98420.0,
    prevClose: 96150.0,
    open: 96300.0,
    high: 99180.0,
    low: 95840.0,
    volume: 32410,
    marketCap: '$1,94 Tn',
    fractionalAllowed: true,
    sparkline: [94800, 95200, 95900, 96150, 96800, 97400, 97900, 98100, 98420],
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    market: 'CRYPTO',
    exchange: 'Midas Kripto',
    currency: 'USD',
    sector: 'Akıllı Sözleşme',
    price: 3718.5,
    prevClose: 3642.0,
    open: 3648.0,
    high: 3765.0,
    low: 3612.0,
    volume: 194500,
    marketCap: '$448 Mlr',
    fractionalAllowed: true,
    sparkline: [3580, 3605, 3628, 3642, 3670, 3690, 3685, 3704, 3718.5],
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    market: 'CRYPTO',
    exchange: 'Midas Kripto',
    currency: 'USD',
    sector: 'Katman 1',
    price: 236.4,
    prevClose: 241.8,
    open: 241.2,
    high: 244.5,
    low: 233.1,
    volume: 1840200,
    marketCap: '$112 Mlr',
    fractionalAllowed: true,
    sparkline: [245.0, 243.4, 242.6, 241.8, 240.1, 238.9, 237.8, 237.1, 236.4],
  },
];

export const TEFAS_FUNDS: TefasFund[] = [
  {
    code: 'TI2',
    name: 'İş Portföy BIST 30 Endeksi Hisse Senedi Fonu',
    founder: 'İş Portföy',
    category: 'Hisse Senedi',
    price: 1.8426,
    return1M: 6.84,
    return1Y: 54.2,
    return3Y: 412.6,
    riskScore: 6,
    managementFee: 2.1,
    investorCount: 148920,
  },
  {
    code: 'AFT',
    name: 'Ak Portföy Yeni Teknolojiler Yabancı Hisse Fonu',
    founder: 'Ak Portföy',
    category: 'Teknoloji',
    price: 0.7184,
    return1M: 5.12,
    return1Y: 61.8,
    return3Y: 386.4,
    riskScore: 7,
    managementFee: 2.9,
    investorCount: 214310,
  },
  {
    code: 'MAC',
    name: 'Marmara Capital Portföy Hisse Senedi Fonu',
    founder: 'Marmara Capital',
    category: 'Hisse Senedi',
    price: 0.5419,
    return1M: 7.45,
    return1Y: 58.9,
    return3Y: 468.2,
    riskScore: 6,
    managementFee: 2.75,
    investorCount: 92450,
  },
  {
    code: 'YAY',
    name: 'Yapı Kredi Portföy Yabancı Teknoloji Sektörü Fonu',
    founder: 'Yapı Kredi Portföy',
    category: 'Teknoloji',
    price: 1246.8,
    return1M: 4.92,
    return1Y: 59.4,
    return3Y: 374.1,
    riskScore: 7,
    managementFee: 2.85,
    investorCount: 165800,
  },
  {
    code: 'KZL',
    name: 'Kuveyt Türk Portföy Altın Katılım Fonu',
    founder: 'Kuveyt Türk Portföy',
    category: 'Altın & Kıymetli Maden',
    price: 14.924,
    return1M: 3.18,
    return1Y: 64.5,
    return3Y: 348.0,
    riskScore: 6,
    managementFee: 1.95,
    investorCount: 194120,
  },
  {
    code: 'IPB',
    name: 'İstanbul Portföy Birinci Değişken Fon',
    founder: 'İstanbul Portföy',
    category: 'Değişken',
    price: 0.9125,
    return1M: 4.65,
    return1Y: 62.1,
    return3Y: 429.5,
    riskScore: 5,
    managementFee: 2.4,
    investorCount: 78340,
  },
  {
    code: 'PPN',
    name: 'Nurol Portföy Para Piyasası Fonu',
    founder: 'Nurol Portföy',
    category: 'Para Piyasası',
    price: 3.1482,
    return1M: 4.18,
    return1Y: 56.4,
    return3Y: 164.2,
    riskScore: 1,
    managementFee: 0.95,
    investorCount: 112600,
  },
];

export const INITIAL_POSITIONS: Position[] = [
  { symbol: 'THYAO', market: 'BIST', currency: 'TRY', quantity: 240, avgCost: 289.4 },
  { symbol: 'ASELS', market: 'BIST', currency: 'TRY', quantity: 550, avgCost: 68.2 },
  { symbol: 'TUPRS', market: 'BIST', currency: 'TRY', quantity: 300, avgCost: 152.5 },
  { symbol: 'GARAN', market: 'BIST', currency: 'TRY', quantity: 400, avgCost: 118.9 },
  { symbol: 'NVDA', market: 'US', currency: 'USD', quantity: 18.5, avgCost: 119.4 },
  { symbol: 'AAPL', market: 'US', currency: 'USD', quantity: 9.25, avgCost: 214.8 },
  { symbol: 'BTC', market: 'CRYPTO', currency: 'USD', quantity: 0.045, avgCost: 84200 },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-98420',
    symbol: 'ASELS',
    market: 'BIST',
    currency: 'TRY',
    side: 'BUY',
    type: 'MARKET',
    quantity: 100,
    price: 78.2,
    commission: 0,
    status: 'FILLED',
    createdAt: 'Bugün 14:21',
    source: 'AGENT',
  },
  {
    id: 'ORD-98421',
    symbol: 'THYAO',
    market: 'BIST',
    currency: 'TRY',
    side: 'BUY',
    type: 'LIMIT',
    quantity: 100,
    price: 309.5,
    commission: 0,
    status: 'OPEN',
    createdAt: 'Bugün 14:22',
  },
  {
    id: 'ORD-98418',
    symbol: 'NVDA',
    market: 'US',
    currency: 'USD',
    side: 'SELL',
    type: 'LIMIT',
    quantity: 5,
    price: 148.0,
    commission: 1.5,
    status: 'OPEN',
    createdAt: 'Bugün 11:05',
  },
  {
    id: 'ORD-98390',
    symbol: 'ASELS',
    market: 'BIST',
    currency: 'TRY',
    side: 'BUY',
    type: 'MARKET',
    quantity: 150,
    price: 76.4,
    commission: 0,
    status: 'FILLED',
    createdAt: 'Dün 16:48',
  },
  {
    id: 'ORD-98374',
    symbol: 'AAPL',
    market: 'US',
    currency: 'USD',
    side: 'BUY',
    type: 'MARKET',
    quantity: 4.25,
    price: 234.1,
    commission: 1.5,
    status: 'FILLED',
    createdAt: '3 Ara 18:14',
  },
  {
    id: 'ORD-98341',
    symbol: 'GARAN',
    market: 'BIST',
    currency: 'TRY',
    side: 'BUY',
    type: 'LIMIT',
    quantity: 200,
    price: 129.0,
    commission: 0,
    status: 'FILLED',
    createdAt: '2 Ara 10:36',
  },
];

export const INITIAL_IPOS: IpoItem[] = [
  {
    code: 'ARMGD',
    company: 'Armada Gıda Ticaret Sanayi A.Ş.',
    sector: 'Gıda & İhracat',
    price: 40.0,
    dates: '4 - 6 Aralık 2026',
    method: 'Borsada Satış · Sabit Fiyat',
    status: 'Talep Toplanıyor',
    minLot: 1,
  },
  {
    code: 'EGEGY',
    company: 'Egeyapı Avrupa GYO A.Ş.',
    sector: 'Gayrimenkul',
    price: 15.0,
    dates: '9 - 11 Aralık 2026',
    method: 'Bireysele Eşit Dağıtım',
    status: 'Yakında',
    minLot: 1,
  },
  {
    code: 'GLRMK',
    company: 'Gülermak Ağır Sanayi A.Ş.',
    sector: 'Altyapı & Mühendislik',
    price: 125.0,
    dates: '14 - 16 Aralık 2026',
    method: 'Bireysele Eşit Dağıtım',
    status: 'Yakında',
    minLot: 1,
  },
];

export const UPCOMING_DIVIDENDS: DividendItem[] = [
  {
    symbol: 'TUPRS',
    name: 'Tüpraş',
    market: 'BIST',
    currency: 'TRY',
    exDate: '12 Ara 2026',
    payDate: '16 Ara 2026',
    amountPerShare: 11.94,
    yieldPct: 7.52,
  },
  {
    symbol: 'FROTO',
    name: 'Ford Otosan',
    market: 'BIST',
    currency: 'TRY',
    exDate: '18 Ara 2026',
    payDate: '22 Ara 2026',
    amountPerShare: 14.25,
    yieldPct: 1.39,
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    market: 'US',
    currency: 'USD',
    exDate: '19 Ara 2026',
    payDate: '27 Ara 2026',
    amountPerShare: 0.01,
    yieldPct: 0.03,
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corp.',
    market: 'US',
    currency: 'USD',
    exDate: '22 Ara 2026',
    payDate: '10 Oca 2027',
    amountPerShare: 0.83,
    yieldPct: 0.74,
  },
  {
    symbol: 'BIMAS',
    name: 'BİM Birleşik Mağazalar',
    market: 'BIST',
    currency: 'TRY',
    exDate: '26 Ara 2026',
    payDate: '30 Ara 2026',
    amountPerShare: 4.0,
    yieldPct: 0.74,
  },
];

export const US_OPTIONS_CHAIN: Record<string, OptionContract[]> = {
  NVDA: [
    { strike: 135, expiry: '18 Ara 2026', callBid: 9.45, callAsk: 9.65, callIv: 46.2, callVolume: 18420, putBid: 1.82, putAsk: 1.9, putIv: 47.1, putVolume: 9240 },
    { strike: 140, expiry: '18 Ara 2026', callBid: 5.8, callAsk: 5.95, callIv: 45.4, callVolume: 34110, putBid: 3.1, putAsk: 3.22, putIv: 46.0, putVolume: 21500 },
    { strike: 145, expiry: '18 Ara 2026', callBid: 3.15, callAsk: 3.25, callIv: 44.8, callVolume: 51890, putBid: 5.4, putAsk: 5.55, putIv: 45.6, putVolume: 17320 },
    { strike: 150, expiry: '18 Ara 2026', callBid: 1.48, callAsk: 1.56, callIv: 44.5, callVolume: 42910, putBid: 8.7, putAsk: 8.9, putIv: 45.9, putVolume: 8410 },
    { strike: 155, expiry: '18 Ara 2026', callBid: 0.64, callAsk: 0.7, callIv: 45.1, callVolume: 24300, putBid: 12.85, putAsk: 13.1, putIv: 46.4, putVolume: 3120 },
  ],
  AAPL: [
    { strike: 230, expiry: '18 Ara 2026', callBid: 10.2, callAsk: 10.4, callIv: 24.1, callVolume: 11200, putBid: 1.55, putAsk: 1.64, putIv: 25.0, putVolume: 7800 },
    { strike: 235, expiry: '18 Ara 2026', callBid: 6.35, callAsk: 6.5, callIv: 23.6, callVolume: 22450, putBid: 2.74, putAsk: 2.85, putIv: 24.2, putVolume: 14900 },
    { strike: 240, expiry: '18 Ara 2026', callBid: 3.45, callAsk: 3.55, callIv: 23.1, callVolume: 38900, putBid: 4.85, putAsk: 4.98, putIv: 23.8, putVolume: 16200 },
    { strike: 245, expiry: '18 Ara 2026', callBid: 1.62, callAsk: 1.7, callIv: 22.9, callVolume: 29100, putBid: 8.0, putAsk: 8.15, putIv: 23.5, putVolume: 6400 },
  ],
};

export const MARKET_NEWS: NewsItem[] = [
  {
    id: 'n1',
    symbol: 'THYAO',
    source: 'KAP',
    time: '14:15',
    title: 'THYAO: Kasım ayı toplam yolcu sayısı yıllık bazda %9,4 artışla 6,8 milyona ulaştı.',
  },
  {
    id: 'n2',
    symbol: 'ASELS',
    source: 'KAP',
    time: '13:42',
    title: 'ASELS: Uluslararası bir müşteri ile 84,6 milyon dolar tutarında savunma sistemleri sözleşmesi imzalandı.',
  },
  {
    id: 'n3',
    symbol: 'NVDA',
    source: 'Bloomberg',
    time: '12:55',
    title: 'NVIDIA Blackwell sunucu sevkiyatları 4. çeyrekte veri merkezi talebiyle beklentileri aştı.',
  },
  {
    id: 'n4',
    symbol: 'GARAN',
    source: 'Midas Kulakları',
    time: '11:30',
    title: 'Bankacılık endeksi TCMB faiz patikası beklentileriyle gün içi %2 üzerinde primlendi.',
  },
  {
    id: 'n5',
    symbol: 'TUPRS',
    source: 'KAP',
    time: '10:18',
    title: 'TUPRS: Ürün marjları güncellemesi ve Aralık temettü dağıtım takvimi duyuruldu.',
  },
  {
    id: 'n6',
    symbol: 'AAPL',
    source: 'Reuters',
    time: '09:45',
    title: 'Apple servis gelirlerinde yeni çeyrek rekoru ve yapay zeka donanım yenileme döngüsü öne çıktı.',
  },
];

export const INITIAL_WORKSPACES: WorkspacePreset[] = [
  {
    id: 'bist-pro',
    name: 'BIST aktif',
    layoutMode: 'standard',
    visibleModules: ['watchlist', 'chart', 'orderTicket', 'depth', 'bottomDock'],
    defaultSymbol: 'THYAO',
  },
  {
    id: 'us-desk',
    name: 'ABD parçalı',
    layoutMode: 'standard',
    visibleModules: ['watchlist', 'chart', 'orderTicket', 'depth', 'bottomDock'],
    defaultSymbol: 'NVDA',
  },
  {
    id: 'dual-chart',
    name: 'Çoklu grafik',
    layoutMode: 'multi-chart',
    visibleModules: ['watchlist', 'chart', 'chartSecondary', 'bottomDock'],
    defaultSymbol: 'THYAO',
    secondarySymbol: 'NVDA',
  },
];

/**
 * Deterministic realistic OHLCV candlestick generator for TradingView Lightweight Charts.
 */
export interface CandlePoint {
  time: number; // UNIX seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function generateCandles(asset: Asset, timeframe: Timeframe): CandlePoint[] {
  const countMap: Record<Timeframe, { bars: number; stepSec: number; vol: number }> = {
    '1G': { bars: 78, stepSec: 300, vol: 0.0045 },
    '1H': { bars: 84, stepSec: 3600, vol: 0.0095 },
    '1A': { bars: 90, stepSec: 14400, vol: 0.015 },
    '3A': { bars: 90, stepSec: 86400, vol: 0.022 },
    '1Y': { bars: 180, stepSec: 86400, vol: 0.025 },
  };

  const cfg = countMap[timeframe];
  let seed = hashSeed(`${asset.symbol}-${timeframe}`);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Walk backwards from current price so the last candle aligns seamlessly with live asset.price
  const closes: number[] = new Array(cfg.bars);
  closes[cfg.bars - 1] = asset.price;

  for (let i = cfg.bars - 2; i >= 0; i--) {
    const drift = (rand() - 0.485) * cfg.vol;
    closes[i] = Math.max(asset.price * 0.45, closes[i + 1] / (1 + drift));
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const alignedEnd = nowSec - (nowSec % cfg.stepSec);
  const startSec = alignedEnd - (cfg.bars - 1) * cfg.stepSec;

  const candles: CandlePoint[] = [];
  for (let i = 0; i < cfg.bars; i++) {
    const close = Number(closes[i].toFixed(asset.price > 1000 ? 1 : 2));
    const open = i === 0 ? Number((close * (1 + (rand() - 0.5) * 0.006)).toFixed(2)) : candles[i - 1].close;
    const wickUp = Math.max(open, close) * (1 + rand() * cfg.vol * 0.55);
    const wickDown = Math.min(open, close) * (1 - rand() * cfg.vol * 0.55);
    const baseVol = Math.max(1000, Math.floor((asset.volume / cfg.bars) * (0.65 + rand() * 1.1)));

    candles.push({
      time: startSec + i * cfg.stepSec,
      open,
      high: Number(wickUp.toFixed(asset.price > 1000 ? 1 : 2)),
      low: Number(wickDown.toFixed(asset.price > 1000 ? 1 : 2)),
      close,
      volume: baseVol,
    });
  }

  return candles;
}

export function generateOrderBook(asset: Asset) {
  const tick = asset.price >= 500 ? 0.5 : asset.price >= 100 ? 0.1 : asset.price >= 20 ? 0.02 : 0.01;
  let seed = hashSeed(`${asset.symbol}-${Math.round(asset.price * 10)}`);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const asks: { price: number; qty: number; total: number }[] = [];
  const bids: { price: number; qty: number; total: number }[] = [];

  let askCum = 0;
  let bidCum = 0;

  for (let i = 1; i <= 10; i++) {
    const askP = Number((asset.price + tick * i).toFixed(2));
    const askQ = Math.floor(80 + rand() * 1450);
    askCum += askQ;
    asks.push({ price: askP, qty: askQ, total: askCum });

    const bidP = Number(Math.max(tick, asset.price - tick * i).toFixed(2));
    const bidQ = Math.floor(80 + rand() * 1450);
    bidCum += bidQ;
    bids.push({ price: bidP, qty: bidQ, total: bidCum });
  }

  return {
    asks: asks.reverse(), // highest ask on top, best ask right above spread
    bids,
    maxAskTotal: askCum,
    maxBidTotal: bidCum,
    spread: Number((tick * 2).toFixed(2)),
  };
}

export function generateBrokerDistribution(asset: Asset): BrokerDistribution[] {
  const buyers = [
    { broker: 'Bank of America', share: 28.4 },
    { broker: 'İş Yatırım', share: 21.6 },
    { broker: 'Yapı Kredi Yatırım', share: 15.8 },
    { broker: 'Midas Menkul', share: 12.1 },
    { broker: 'Diğer', share: 22.1 },
  ];
  const sellers = [
    { broker: 'Info Yatırım', share: 25.2 },
    { broker: 'Garanti BBVA Yatırım', share: 19.7 },
    { broker: 'Ziraat Yatırım', share: 16.4 },
    { broker: 'Deniz Yatırım', share: 13.5 },
    { broker: 'Diğer', share: 25.2 },
  ];

  const base = Math.max(50000, Math.round(asset.volume * 0.08));
  return [
    ...buyers.map((b) => ({
      broker: b.broker,
      netVolume: Math.round((base * b.share) / 100),
      sharePct: b.share,
      avgPrice: Number((asset.price * 0.996).toFixed(2)),
      side: 'BUY' as const,
    })),
    ...sellers.map((s) => ({
      broker: s.broker,
      netVolume: Math.round((base * s.share) / 100),
      sharePct: s.share,
      avgPrice: Number((asset.price * 1.003).toFixed(2)),
      side: 'SELL' as const,
    })),
  ];
}
