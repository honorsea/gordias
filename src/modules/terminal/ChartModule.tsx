import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  createChart,
} from 'lightweight-charts';
import type { IChartApi, IPriceLine, ISeriesApi, MouseEventParams, Time } from 'lightweight-charts';
import {
  CandlestickChart,
  Check,
  ChevronDown,
  Crosshair,
  FunctionSquare,
  LineChart,
  Minus,
  MousePointer2,
  ScanLine,
  Search,
  Trash2,
} from 'lucide-react';
import { ModuleFrame } from '../../components/ModuleFrame';
import { Change, SymbolLogo } from '../../components/Primitives';
import { generateCandles } from '../../data/mockMarketData';
import type { CandlePoint } from '../../data/mockMarketData';
import { useTrading } from '../../store/TradingContext';
import type { Timeframe, WorkspaceModuleId } from '../../types/market';
import { formatCompactNumber, formatPrice, getChangePct } from '../../utils/format';

const RANGES: { id: Timeframe; label: string }[] = [
  { id: '1G', label: '1G' },
  { id: '1H', label: '1H' },
  { id: '1A', label: '1A' },
  { id: '3A', label: '3A' },
  { id: '1Y', label: '1Y' },
];

type Tool = 'CURSOR' | 'LEVEL' | 'ORDER';
type IndicatorId = 'ema' | 'sma' | 'bb' | 'vol';

const INDICATORS: { id: IndicatorId; label: string; color: string }[] = [
  { id: 'ema', label: 'EMA 14', color: '#F2B53A' },
  { id: 'sma', label: 'SMA 28', color: '#A78BFA' },
  { id: 'bb', label: 'Bollinger (20, 2)', color: '#4CB7E8' },
  { id: 'vol', label: 'Hacim', color: '#6C7280' },
];

const PALETTE = {
  dark: { bg: '#121319', grid: '#191A21', text: '#6C7280', border: '#1E1F26', up: '#40E58D', down: '#F76E4F', cross: '#464A55', accent: '#6D7AEE' },
  light: { bg: '#FFFFFF', grid: '#F1F3F6', text: '#8A91A0', border: '#E8EBF0', up: '#18B868', down: '#EE5E3C', cross: '#C6CBD3', accent: '#4959EA' },
};

type Pt = { time: Time; value: number };

function ema(values: Pt[], period: number): Pt[] {
  const k = 2 / (period + 1);
  const out: Pt[] = [];
  let prev = values[0]?.value ?? 0;
  values.forEach((v, i) => {
    prev = i === 0 ? v.value : v.value * k + prev * (1 - k);
    if (i >= period - 1) out.push({ time: v.time, value: Number(prev.toFixed(2)) });
  });
  return out;
}

function sma(values: Pt[], period: number): Pt[] {
  const out: Pt[] = [];
  for (let i = period - 1; i < values.length; i++) {
    let s = 0;
    for (let j = i - period + 1; j <= i; j++) s += values[j].value;
    out.push({ time: values[i].time, value: Number((s / period).toFixed(2)) });
  }
  return out;
}

function bollinger(values: Pt[], period = 20, mult = 2) {
  const upper: Pt[] = [];
  const lower: Pt[] = [];
  for (let i = period - 1; i < values.length; i++) {
    let s = 0;
    for (let j = i - period + 1; j <= i; j++) s += values[j].value;
    const mean = s / period;
    let sq = 0;
    for (let j = i - period + 1; j <= i; j++) sq += (values[j].value - mean) ** 2;
    const sd = Math.sqrt(sq / period);
    upper.push({ time: values[i].time, value: Number((mean + mult * sd).toFixed(2)) });
    lower.push({ time: values[i].time, value: Number((mean - mult * sd).toFixed(2)) });
  }
  return { upper, lower };
}

const SymbolMenu: React.FC<{ onPick: (s: string) => void; onClose: () => void }> = ({ onPick, onClose }) => {
  const { assets } = useTrading();
  const [q, setQ] = useState('');
  const list = assets.filter(
    (a) => !q || a.symbol.toLowerCase().includes(q.toLowerCase()) || a.name.toLowerCase().includes(q.toLowerCase())
  );
  return (
    <div className="popover" style={{ top: 44, left: 8, width: 300 }} onMouseLeave={onClose}>
      <div className="input-wrap" style={{ marginBottom: 6 }}>
        <span className="input-icon">
          <Search size={13} />
        </span>
        <input className="input sm has-icon" placeholder="Sembol ara" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      </div>
      <div className="scroll-y" style={{ maxHeight: 300 }}>
        {list.map((a) => (
          <button key={a.symbol} type="button" className="menu-item" onClick={() => onPick(a.symbol)}>
            <SymbolLogo symbol={a.symbol} size="sm" />
            <span className="grow">
              <strong>{a.symbol}</strong> <span className="t3">{a.name}</span>
            </span>
            <Change pct={getChangePct(a.price, a.prevClose)} />
          </button>
        ))}
      </div>
    </div>
  );
};

export const ChartModule: React.FC<{ moduleId?: WorkspaceModuleId }> = ({ moduleId = 'chart' }) => {
  const { theme, assetMap, getSymbolForModule, selectSymbolForModule, positions, orders, triggerPrefillOrder, pushToast } =
    useTrading();

  const symbol = getSymbolForModule(moduleId);
  const asset = assetMap[symbol] ?? Object.values(assetMap)[0];

  const [timeframe, setTimeframe] = useState<Timeframe>('1G');
  const [chartType, setChartType] = useState<'candle' | 'area'>('candle');
  const [indicators, setIndicators] = useState<Record<IndicatorId, boolean>>({ ema: true, sma: false, bb: false, vol: true });
  const [tool, setTool] = useState<Tool>('CURSOR');
  const [levels, setLevels] = useState<Record<string, number[]>>({ THYAO: [307.5], NVDA: [138] });
  const [legend, setLegend] = useState<CandlePoint | null>(null);
  const [indMenu, setIndMenu] = useState(false);
  const [symMenu, setSymMenu] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | ISeriesApi<'Area'> | null>(null);
  const linesRef = useRef<IPriceLine[]>([]);
  const assetRef = useRef(asset);
  const toolRef = useRef(tool);
  assetRef.current = asset;
  toolRef.current = tool;

  // Candles are generated once per symbol/timeframe; live ticks update the last bar in place.
  const candles = useMemo(
    () => generateCandles(assetRef.current, timeframe),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [asset.symbol, timeframe]
  );
  const candleByTime = useMemo(() => new Map(candles.map((c) => [c.time, c])), [candles]);

  const position = positions.find((p) => p.symbol === asset.symbol);
  const openOrders = useMemo(
    () => orders.filter((o) => o.symbol === asset.symbol && o.status === 'OPEN'),
    [orders, asset.symbol]
  );
  const symbolLevels = useMemo(() => levels[asset.symbol] ?? [], [levels, asset.symbol]);

  /* ---------- Build chart (only when structure changes — not on every tick) ---------- */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const c = PALETTE[theme];

    const chart = createChart(el, {
      width: el.clientWidth,
      height: el.clientHeight,
      layout: {
        background: { type: ColorType.Solid, color: c.bg },
        textColor: c.text,
        fontFamily: "'Inter', sans-serif",
        fontSize: 11,
        attributionLogo: false,
      },
      grid: { vertLines: { color: c.grid }, horzLines: { color: c.grid } },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: c.cross, width: 1, style: LineStyle.Dashed, labelBackgroundColor: c.accent },
        horzLine: { color: c.cross, width: 1, style: LineStyle.Dashed, labelBackgroundColor: c.accent },
      },
      rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.14, bottom: indicators.vol ? 0.2 : 0.08 } },
      timeScale: {
        borderVisible: false,
        timeVisible: timeframe === '1G' || timeframe === '1H',
        secondsVisible: false,
        rightOffset: 6,
      },
      localization: { locale: 'tr-TR' },
    });
    chartRef.current = chart;

    let main: ISeriesApi<'Candlestick'> | ISeriesApi<'Area'>;
    if (chartType === 'candle') {
      main = chart.addSeries(CandlestickSeries, {
        upColor: c.up,
        downColor: c.down,
        borderVisible: false,
        wickUpColor: c.up,
        wickDownColor: c.down,
        priceLineColor: c.accent,
      });
      main.setData(candles.map((k) => ({ time: k.time as Time, open: k.open, high: k.high, low: k.low, close: k.close })));
    } else {
      main = chart.addSeries(AreaSeries, {
        lineColor: c.accent,
        topColor: theme === 'dark' ? 'rgba(109,122,238,0.28)' : 'rgba(73,89,234,0.16)',
        bottomColor: 'rgba(109,122,238,0)',
        lineWidth: 2,
        priceLineColor: c.accent,
      });
      main.setData(candles.map((k) => ({ time: k.time as Time, value: k.close })));
    }
    seriesRef.current = main;

    if (indicators.vol) {
      const vol = chart.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'vol', lastValueVisible: false, priceLineVisible: false });
      vol.priceScale().applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
      vol.setData(
        candles.map((k) => ({
          time: k.time as Time,
          value: k.volume,
          color: k.close >= k.open ? `${c.up}38` : `${c.down}38`,
        }))
      );
    }

    const closes = candles.map((k) => ({ time: k.time as Time, value: k.close }));
    const line = (color: string, style = LineStyle.Solid) =>
      chart.addSeries(LineSeries, { color, lineWidth: 1, lineStyle: style, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
    if (indicators.ema) line('#F2B53A').setData(ema(closes, 14));
    if (indicators.sma) line('#A78BFA').setData(sma(closes, 28));
    if (indicators.bb) {
      const bb = bollinger(closes);
      line('#4CB7E8', LineStyle.Dotted).setData(bb.upper);
      line('#4CB7E8', LineStyle.Dotted).setData(bb.lower);
    }

    chart.timeScale().fitContent();

    const onClick = (param: MouseEventParams) => {
      const mode = toolRef.current;
      const a = assetRef.current;
      if (mode === 'CURSOR' || !param.point || !seriesRef.current) return;
      const p = seriesRef.current.coordinateToPrice(param.point.y);
      if (!p || p <= 0) return;
      const price = Number(p.toFixed(a.price >= 1000 ? 1 : 2));
      if (mode === 'ORDER') {
        const side = price <= a.price ? 'BUY' : 'SELL';
        triggerPrefillOrder(a.symbol, price, side);
        pushToast({
          type: 'info',
          title: 'Grafikten emir hazırlandı',
          detail: `${a.symbol} · ${side === 'BUY' ? 'Alış' : 'Satış'} limit ${formatPrice(price, a.currency)} · Hızlı emir paneline aktarıldı`,
        });
      } else {
        setLevels((prev) => ({ ...prev, [a.symbol]: [...(prev[a.symbol] ?? []), price] }));
      }
      setTool('CURSOR');
    };
    chart.subscribeClick(onClick);

    const onMove = (param: MouseEventParams) => {
      if (!param.time) {
        setLegend(null);
        return;
      }
      setLegend(candleByTime.get(param.time as number) ?? null);
    };
    chart.subscribeCrosshairMove(onMove);

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) chart.applyOptions({ width: Math.floor(width), height: Math.floor(height) });
    });
    ro.observe(el);

    return () => {
      chart.unsubscribeClick(onClick);
      chart.unsubscribeCrosshairMove(onMove);
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      linesRef.current = [];
    };
  }, [theme, chartType, candles, candleByTime, indicators, timeframe, triggerPrefillOrder, pushToast]);

  /* ---------- Live tick: update the last bar only ---------- */
  useEffect(() => {
    const s = seriesRef.current;
    const last = candles[candles.length - 1];
    if (!s || !last) return;
    if (chartType === 'candle') {
      (s as ISeriesApi<'Candlestick'>).update({
        time: last.time as Time,
        open: last.open,
        high: Math.max(last.high, asset.price),
        low: Math.min(last.low, asset.price),
        close: asset.price,
      });
    } else {
      (s as ISeriesApi<'Area'>).update({ time: last.time as Time, value: asset.price });
    }
  }, [asset.price, candles, chartType]);

  /* ---------- Price lines: cost, SL/TP, open orders, drawn levels ---------- */
  useEffect(() => {
    const s = seriesRef.current;
    if (!s) return;
    const c = PALETTE[theme];
    linesRef.current.forEach((l) => {
      try {
        s.removePriceLine(l);
      } catch {
        /* chart already disposed */
      }
    });
    linesRef.current = [];
    const add = (price: number, color: string, title: string, style = LineStyle.Dashed) =>
      linesRef.current.push(s.createPriceLine({ price, color, lineWidth: 1, lineStyle: style, axisLabelVisible: true, title }));

    if (position) {
      add(position.avgCost, c.accent, `Maliyet · ${position.quantity}`);
      if (position.stopLoss) add(position.stopLoss, c.down, 'Zarar durdur');
      if (position.takeProfit) add(position.takeProfit, c.up, 'Kâr al');
    }
    openOrders.forEach((o) => add(o.price, o.side === 'BUY' ? c.up : c.down, `${o.side === 'BUY' ? 'Alış' : 'Satış'} limit · ${o.quantity}`, LineStyle.Dotted));
    symbolLevels.forEach((lv) => add(lv, '#F2B53A', 'Seviye', LineStyle.Solid));
  }, [position, openOrders, symbolLevels, theme, chartType, candles, indicators]);

  const changePct = getChangePct(asset.price, asset.prevClose);
  const changeAbs = asset.price - asset.prevClose;
  const shown = legend ?? candles[candles.length - 1];
  const legendUp = shown ? shown.close >= shown.open : true;
  const activeIndicators = INDICATORS.filter((i) => indicators[i.id] && i.id !== 'vol');
  const isPrimary = moduleId === 'chart';

  return (
    <ModuleFrame
      moduleId={moduleId}
      title={isPrimary ? 'Grafik' : 'İkinci grafik'}
      tourId={isPrimary ? 'chart-tools' : undefined}
      controls={
        <div className="row" style={{ gap: 2, position: 'relative' }}>
          <button
            type="button"
            className={`icon-btn sm ${chartType === 'candle' ? 'active' : ''}`}
            onClick={() => setChartType('candle')}
            title="Mum grafik"
            aria-label="Mum grafik"
          >
            <CandlestickChart size={15} />
          </button>
          <button
            type="button"
            className={`icon-btn sm ${chartType === 'area' ? 'active' : ''}`}
            onClick={() => setChartType('area')}
            title="Alan grafik"
            aria-label="Alan grafik"
          >
            <LineChart size={15} />
          </button>
          <button type="button" className={`btn btn-sm btn-ghost ${indMenu ? 'active' : ''}`} onClick={() => setIndMenu((v) => !v)}>
            <FunctionSquare size={14} />
            Göstergeler
            <ChevronDown size={12} />
          </button>
          {indMenu && (
            <div className="popover" style={{ right: 0, top: 32 }} onMouseLeave={() => setIndMenu(false)}>
              <div className="menu-label">Teknik göstergeler</div>
              {INDICATORS.map((ind) => (
                <button
                  key={ind.id}
                  type="button"
                  className="menu-item"
                  onClick={() => setIndicators((prev) => ({ ...prev, [ind.id]: !prev[ind.id] }))}
                >
                  <span className={`menu-check ${indicators[ind.id] ? 'on' : ''}`}>
                    {indicators[ind.id] && <Check size={11} strokeWidth={3} />}
                  </span>
                  <span className="grow">{ind.label}</span>
                  <span style={{ width: 14, height: 2, borderRadius: 2, background: ind.color }} />
                </button>
              ))}
            </div>
          )}
        </div>
      }
    >
      <div className="chart-head" style={{ position: 'relative' }}>
        <button type="button" className="sym-switch" onClick={() => setSymMenu((v) => !v)} title="Sembol değiştir">
          <SymbolLogo symbol={asset.symbol} />
          <span className="col" style={{ alignItems: 'flex-start', lineHeight: 1.2 }}>
            <span className="row" style={{ gap: 4 }}>
              <strong>{asset.symbol}</strong>
              <ChevronDown size={12} className="t3" />
            </span>
            <span className="t3 ellipsis" style={{ fontSize: 'var(--fs-11)', maxWidth: 160 }}>
              {asset.name} · {asset.exchange}
            </span>
          </span>
        </button>
        {symMenu && (
          <SymbolMenu
            onPick={(s) => {
              selectSymbolForModule(moduleId, s);
              setSymMenu(false);
            }}
            onClose={() => setSymMenu(false)}
          />
        )}
        <span className="row" style={{ gap: 8, alignItems: 'baseline' }}>
          <span className="chart-price">{formatPrice(asset.price, asset.currency)}</span>
          <span className={`num strong ${changePct >= 0 ? 'up' : 'down'}`} style={{ fontSize: 'var(--fs-12)' }}>
            {formatPrice(changeAbs)} ({changePct < 0 ? '-' : ''}%{Math.abs(changePct).toFixed(2).replace('.', ',')})
          </span>
        </span>
        <span className="row t3" style={{ gap: 14, fontSize: 'var(--fs-12)', marginLeft: 'auto' }}>
          <span>
            Yüksek <span className="t1 num">{formatPrice(asset.high)}</span>
          </span>
          <span>
            Düşük <span className="t1 num">{formatPrice(asset.low)}</span>
          </span>
          <span>
            Hacim <span className="t1 num">{formatCompactNumber(asset.volume)}</span>
          </span>
        </span>
      </div>

      <div className="chart-body">
        <div className="draw-bar" role="toolbar" aria-label="Çizim araçları">
          <button type="button" className={`icon-btn sm ${tool === 'CURSOR' ? 'active' : ''}`} onClick={() => setTool('CURSOR')} title="İmleç">
            <MousePointer2 size={15} />
          </button>
          <button type="button" className={`icon-btn sm ${tool === 'LEVEL' ? 'active' : ''}`} onClick={() => setTool('LEVEL')} title="Yatay seviye çiz (destek / direnç)">
            <Minus size={15} />
          </button>
          <button type="button" className={`icon-btn sm ${tool === 'ORDER' ? 'active' : ''}`} onClick={() => setTool('ORDER')} title="Grafikten emir: fiyat seviyesine tıklayın">
            <Crosshair size={15} />
          </button>
          <span className="sep" />
          <button
            type="button"
            className="icon-btn sm"
            onClick={() => chartRef.current?.timeScale().fitContent()}
            title="Grafiği ortala"
          >
            <ScanLine size={15} />
          </button>
          <button
            type="button"
            className="icon-btn sm"
            onClick={() => setLevels((prev) => ({ ...prev, [asset.symbol]: [] }))}
            title="Çizimleri temizle"
            disabled={symbolLevels.length === 0}
            style={{ opacity: symbolLevels.length === 0 ? 0.35 : 1 }}
          >
            <Trash2 size={15} />
          </button>
        </div>

        <div className="chart-canvas" style={{ cursor: tool === 'CURSOR' ? 'default' : 'crosshair' }}>
          <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
          <div className="chart-overlay">
            <div className="row" style={{ gap: 6 }}>
              <button type="button" className="pill-trade" onClick={() => triggerPrefillOrder(asset.symbol, asset.price, 'BUY')}>
                Al
              </button>
              <button type="button" className="pill-trade" onClick={() => triggerPrefillOrder(asset.symbol, asset.price, 'SELL')}>
                Sat
              </button>
              {shown && (
                <span className="ohlc" style={{ marginLeft: 6 }}>
                  <span>
                    A <b className={legendUp ? 'up' : 'down'}>{formatPrice(shown.open)}</b>
                  </span>
                  <span>
                    Y <b className={legendUp ? 'up' : 'down'}>{formatPrice(shown.high)}</b>
                  </span>
                  <span>
                    D <b className={legendUp ? 'up' : 'down'}>{formatPrice(shown.low)}</b>
                  </span>
                  <span>
                    K <b className={legendUp ? 'up' : 'down'}>{formatPrice(shown.close)}</b>
                  </span>
                  <span>
                    H <b className="t2">{formatCompactNumber(shown.volume)}</b>
                  </span>
                </span>
              )}
            </div>
            {activeIndicators.length > 0 && (
              <div className="row" style={{ gap: 4 }}>
                {activeIndicators.map((i) => (
                  <span key={i.id} className="legend-chip">
                    <i style={{ background: i.color }} />
                    {i.label}
                  </span>
                ))}
              </div>
            )}
          </div>
          {tool !== 'CURSOR' && (
            <div className="chart-hint">
              {tool === 'ORDER' ? <Crosshair size={13} className="accent" /> : <Minus size={13} className="warn" />}
              {tool === 'ORDER'
                ? 'Emir fiyatı için grafikte bir seviyeye tıklayın'
                : 'Destek / direnç seviyesi için grafiğe tıklayın'}
              <button type="button" className="btn-link btn" onClick={() => setTool('CURSOR')}>
                Vazgeç
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="chart-foot">
        <div className="row" style={{ gap: 2 }}>
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`range-btn ${timeframe === r.id ? 'active' : ''}`}
              onClick={() => setTimeframe(r.id)}
            >
              {r.label}
            </button>
          ))}
          <span className="t3" style={{ fontSize: 'var(--fs-11)', marginLeft: 8 }}>
            {timeframe === '1G' ? '5 dk' : timeframe === '1H' ? '1 saat' : timeframe === '1A' ? '4 saat' : '1 gün'}
          </span>
        </div>
        <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
          {position ? (
            <>
              Pozisyon <span className="t1 num">{position.quantity}</span> · maliyet{' '}
              <span className="t1 num">{formatPrice(position.avgCost, position.currency)}</span>
            </>
          ) : (
            'Pozisyon yok'
          )}
        </span>
      </div>
    </ModuleFrame>
  );
};
