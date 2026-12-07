import React, { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowRight, LayoutGrid } from 'lucide-react';
import { Change, Money, SymbolLogo } from '../../components/Primitives';
import { usePrivacy } from '../../hooks/usePrivacy';
import { useTrading } from '../../store/TradingContext';
import type { CurrencyType, MarketType } from '../../types/market';
import { formatNumber, formatPrice, getChangePct } from '../../utils/format';

type Range = '1H' | '1A' | '3A' | '1Y';
type Filter = 'ALL' | MarketType;

const RANGE_POINTS: Record<Range, number> = { '1H': 7, '1A': 30, '3A': 64, '1Y': 120 };
const RANGE_DRIFT: Record<Range, number> = { '1H': 0.018, '1A': 0.046, '3A': 0.118, '1Y': 0.36 };

function valueSeries(end: number, range: Range): number[] {
  const n = RANGE_POINTS[range];
  const start = end / (1 + RANGE_DRIFT[range]);
  let seed = n * 7919;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280 - 0.5;
  };
  let noise = 0;
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    noise = noise * 0.82 + rnd() * 0.022;
    const v = start + (end - start) * t + end * noise * (1 - t * t);
    return i === n - 1 ? end : v;
  });
}

const AreaChart: React.FC<{ data: number[]; up: boolean }> = ({ data, up }) => {
  const W = 760;
  const H = 180;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 8 - ((v - min) / (max - min || 1)) * (H - 24)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const color = up ? 'var(--up)' : 'var(--down)';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: '100%', height: 180, display: 'block' }} aria-hidden="true">
      <defs>
        <linearGradient id="pf-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#pf-area)" />
      <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

export const PortfolioView: React.FC = () => {
  const { positions, fundHoldings, tefasFunds, assetMap, cashTry, cashUsd, usdTryRate, openSymbolInTerminal, setCashModalOpen, setActiveView } =
    useTrading();
  const privacy = usePrivacy();
  const [ccy, setCcy] = useState<CurrencyType>('TRY');
  const [range, setRange] = useState<Range>('3A');
  const [filter, setFilter] = useState<Filter>('ALL');

  const conv = (v: number, from: CurrencyType) => (from === ccy ? v : from === 'USD' ? v * usdTryRate : v / usdTryRate);

  const rows = useMemo(() => {
    const spot = positions.map((p) => {
      const a = assetMap[p.symbol];
      const px = a?.price ?? p.avgCost;
      return {
        key: p.symbol,
        symbol: p.symbol,
        name: a?.name ?? p.symbol,
        market: p.market,
        currency: p.currency,
        qty: p.quantity,
        cost: p.avgCost,
        price: px,
        value: conv(px * p.quantity, p.currency),
        pnl: conv((px - p.avgCost) * p.quantity, p.currency),
        pnlPct: getChangePct(px, p.avgCost),
        dayPct: a ? getChangePct(a.price, a.prevClose) : 0,
        day: a ? conv((a.price - a.prevClose) * p.quantity, p.currency) : 0,
      };
    });
    const funds = fundHoldings.flatMap((fh) => {
      const f = tefasFunds.find((x) => x.code === fh.code);
      if (!f) return [];
      return [
        {
          key: f.code,
          symbol: f.code,
          name: f.name,
          market: 'TEFAS' as MarketType,
          currency: 'TRY' as CurrencyType,
          qty: fh.units,
          cost: fh.avgCost,
          price: f.price,
          value: conv(f.price * fh.units, 'TRY'),
          pnl: conv((f.price - fh.avgCost) * fh.units, 'TRY'),
          pnlPct: getChangePct(f.price, fh.avgCost),
          dayPct: f.return1M / 21,
          day: conv(f.price * fh.units * (f.return1M / 2100), 'TRY'),
        },
      ];
    });
    return [...spot, ...funds].sort((a, b) => b.value - a.value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positions, fundHoldings, tefasFunds, assetMap, ccy, usdTryRate]);

  const cash = conv(cashTry, 'TRY') + conv(cashUsd, 'USD');
  const invested = rows.reduce((s, r) => s + r.value, 0);
  const total = invested + cash;
  const pnl = rows.reduce((s, r) => s + r.pnl, 0);
  const cost = invested - pnl;
  const day = rows.reduce((s, r) => s + r.day, 0);
  const series = useMemo(() => valueSeries(total, range), [total, range]);

  const groups: { id: MarketType | 'CASH'; label: string; color: string; value: number }[] = [
    { id: 'BIST', label: 'BIST hisseleri', color: 'var(--viz-1)', value: rows.filter((r) => r.market === 'BIST').reduce((s, r) => s + r.value, 0) },
    { id: 'US', label: 'ABD hisseleri', color: 'var(--viz-2)', value: rows.filter((r) => r.market === 'US').reduce((s, r) => s + r.value, 0) },
    { id: 'TEFAS', label: 'TEFAS fonları', color: 'var(--viz-4)', value: rows.filter((r) => r.market === 'TEFAS').reduce((s, r) => s + r.value, 0) },
    { id: 'CRYPTO', label: 'Kripto', color: 'var(--viz-3)', value: rows.filter((r) => r.market === 'CRYPTO').reduce((s, r) => s + r.value, 0) },
    { id: 'CASH', label: 'Nakit', color: 'var(--viz-7)', value: cash },
  ];

  const shown = filter === 'ALL' ? rows : rows.filter((r) => r.market === filter);
  const rangeGain = series[series.length - 1] - series[0];

  return (
    <div className="page">
      <div className="page-inner">
        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px' }}>
          <div style={{ padding: '20px 22px 8px', minWidth: 0 }}>
            <div className="row-between">
              <span className="t2">Toplam varlık</span>
              <div className="row" style={{ gap: 8 }}>
                <div className="seg">
                  {(['TRY', 'USD'] as CurrencyType[]).map((c) => (
                    <button key={c} type="button" className={`seg-item ${ccy === c ? 'active' : ''}`} onClick={() => setCcy(c)}>
                      {c === 'TRY' ? '₺ TL' : '$ USD'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="hero-num" style={{ marginTop: 6 }}>
              <Money value={total} currency={ccy} />
            </div>
            <div className="row" style={{ gap: 16, marginTop: 6, fontSize: 'var(--fs-13)' }}>
              <span>
                <span className="t3">Bugün </span>
                <span className={day >= 0 ? 'up' : 'down'}>{privacy.signedMoney(day, ccy, true)}</span>{' '}
                <Change pct={invested ? (day / invested) * 100 : 0} />
              </span>
              <span>
                <span className="t3">Toplam getiri </span>
                <span className={pnl >= 0 ? 'up' : 'down'}>{privacy.signedMoney(pnl, ccy, true)}</span>{' '}
                <Change pct={cost ? (pnl / cost) * 100 : 0} />
              </span>
            </div>
            <div style={{ marginTop: 14, marginLeft: -4, marginRight: -4 }}>
              <AreaChart data={series} up={rangeGain >= 0} />
            </div>
            <div className="row-between" style={{ padding: '8px 0 12px' }}>
              <div className="row" style={{ gap: 2 }}>
                {(Object.keys(RANGE_POINTS) as Range[]).map((r) => (
                  <button key={r} type="button" className={`range-btn ${range === r ? 'active' : ''}`} onClick={() => setRange(r)}>
                    {r}
                  </button>
                ))}
              </div>
              <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
                Dönem: <span className={rangeGain >= 0 ? 'up' : 'down'}>{privacy.signedMoney(rangeGain, ccy, true, 0)}</span>
              </span>
            </div>
          </div>

          <div style={{ borderLeft: '1px solid var(--line)', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div className="strong" style={{ marginBottom: 10 }}>
                Varlık dağılımı
              </div>
              <div className="mix-bar" style={{ height: 10 }}>
                {groups.map((g) => (
                  <span key={g.id} style={{ width: `${(g.value / total) * 100}%`, background: g.color }} />
                ))}
              </div>
            </div>
            <div>
              {groups.map((g) => (
                <div key={g.id} className="legend-row">
                  <span className="legend-sw" style={{ background: g.color }} />
                  <span className="t2">{g.label}</span>
                  <span className="num">
                    <Money value={g.value} currency={ccy} decimals={0} />
                  </span>
                  <span className="num t3" style={{ width: 48, textAlign: 'right' }}>
                    %{formatNumber((g.value / total) * 100, 1)}
                  </span>
                </div>
              ))}
            </div>
            <div className="row" style={{ gap: 8, marginTop: 'auto' }}>
              <button type="button" className="btn btn-primary grow" onClick={() => setCashModalOpen(true)}>
                <ArrowDownToLine size={14} /> Para yatır
              </button>
              <button type="button" className="btn btn-secondary grow" onClick={() => setActiveView('terminal')}>
                <LayoutGrid size={14} /> Çalışma alanı
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div className="col">
              <span className="card-title">Varlıklarım</span>
              <span className="card-sub">{rows.length} varlık · fiyatlar canlı</span>
            </div>
            <div className="ptabs">
              {(
                [
                  ['ALL', 'Tümü'],
                  ['BIST', 'BIST'],
                  ['US', 'ABD'],
                  ['TEFAS', 'Fonlar'],
                  ['CRYPTO', 'Kripto'],
                ] as [Filter, string][]
              ).map(([id, label]) => (
                <button key={id} type="button" className={`ptab ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <table className="tbl airy">
            <thead>
              <tr>
                <th>Varlık</th>
                <th className="num">Adet</th>
                <th className="num">Ort. maliyet</th>
                <th className="num">Son fiyat</th>
                <th className="num">Günlük</th>
                <th className="num">Değer</th>
                <th className="num">Toplam getiri</th>
                <th className="num">Ağırlık</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.key}>
                  <td>
                    <span className="sym">
                      <SymbolLogo symbol={r.symbol} />
                      <span className="col">
                        <span className="sym-code">{r.symbol}</span>
                        <span className="sym-name">{r.name}</span>
                      </span>
                    </span>
                  </td>
                  <td className="num">{privacy.qty(r.qty)}</td>
                  <td className="num t2">{formatPrice(r.cost, r.currency)}</td>
                  <td className="num">{formatPrice(r.price, r.currency)}</td>
                  <td className="num">
                    <Change pct={r.dayPct} />
                  </td>
                  <td className="num strong">
                    <Money value={r.value} currency={ccy} />
                  </td>
                  <td className="num">
                    <span className={r.pnl >= 0 ? 'up' : 'down'}>{privacy.signedMoney(r.pnl, ccy, true)}</span>
                    <div>
                      <Change pct={r.pnlPct} className="t3" />
                    </div>
                  </td>
                  <td className="num">
                    <span className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
                      <span className="meter" style={{ width: 56 }}>
                        <span style={{ width: `${(r.value / invested) * 100 * 2.5}%`, background: 'var(--accent)' }} />
                      </span>
                      <span className="t2" style={{ width: 40 }}>
                        %{formatNumber((r.value / total) * 100, 1)}
                      </span>
                    </span>
                  </td>
                  <td className="num">
                    {r.market !== 'TEFAS' && (
                      <button type="button" className="icon-btn sm" onClick={() => openSymbolInTerminal(r.symbol)} title="Çalışma alanında aç">
                        <ArrowRight size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
