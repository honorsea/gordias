import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, Search, Star } from 'lucide-react';
import { ModuleFrame } from '../../components/ModuleFrame';
import { Change } from '../../components/Primitives';
import { Sparkline } from '../../components/Sparkline';
import { useTrading } from '../../store/TradingContext';
import type { Asset, MarketType } from '../../types/market';
import { formatPrice, getChangePct } from '../../utils/format';

type Filter = 'FAV' | MarketType;
type Mode = 'LIST' | 'HEATMAP';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'FAV', label: 'Takip ettiklerim' },
  { id: 'BIST', label: 'BIST' },
  { id: 'US', label: 'ABD' },
  { id: 'CRYPTO', label: 'Kripto' },
];

/** Diverging heat color: neutral → mint / coral, intensity by |%| (capped at 4%). */
function heatColor(pct: number, theme: 'dark' | 'light'): { bg: string; fg: string } {
  const t = Math.min(1, Math.abs(pct) / 4);
  const neutral = theme === 'light' ? [226, 230, 236] : [42, 44, 51];
  const target = theme === 'light' ? (pct >= 0 ? [18, 161, 91] : [226, 81, 47]) : pct >= 0 ? [31, 184, 107] : [214, 84, 56];
  const k = 0.3 + t * 0.7;
  const mix = neutral.map((n, i) => Math.round(n + (target[i] - n) * k));
  const fg = theme === 'light' && k < 0.6 ? '#16171C' : '#FFFFFF';
  return { bg: `rgb(${mix.join(',')})`, fg };
}

export const WatchlistModule: React.FC = () => {
  const { assets, favorites, toggleFavorite, getSymbolForModule, selectSymbolForModule, theme } = useTrading();
  const [filter, setFilter] = useState<Filter>('FAV');
  const [mode, setMode] = useState<Mode>('HEATMAP');
  const [query, setQuery] = useState('');
  const active = getSymbolForModule('watchlist');

  const list = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    return assets.filter((a) => {
      if (q) return [a.symbol, a.name, a.sector].some((f) => f.toLocaleLowerCase('tr').includes(q));
      return filter === 'FAV' ? favorites.includes(a.symbol) : a.market === filter;
    });
  }, [assets, favorites, filter, query]);

  // Heatmap: biggest absolute movers get the large tiles.
  const heat = useMemo(() => {
    const ranked = [...list].sort(
      (a, b) => Math.abs(getChangePct(b.price, b.prevClose)) - Math.abs(getChangePct(a.price, a.prevClose))
    );
    const bigSet = new Set(ranked.slice(0, list.length >= 7 ? 2 : list.length >= 4 ? 1 : 0).map((a) => a.symbol));
    return list.map((a) => ({ asset: a, big: bigSet.has(a.symbol) }));
  }, [list]);

  const select = (a: Asset) => selectSymbolForModule('watchlist', a.symbol);

  return (
    <ModuleFrame
      moduleId="watchlist"
      tourId="watchlist"
      controls={
        <div className="seg" role="group" aria-label="Görünüm">
          <button
            type="button"
            className={`seg-item ${mode === 'HEATMAP' ? 'active' : ''}`}
            style={{ width: 28, padding: 0, height: 22 }}
            onClick={() => setMode('HEATMAP')}
            title="Isı haritası"
            aria-label="Isı haritası"
          >
            <LayoutGrid size={13} />
          </button>
          <button
            type="button"
            className={`seg-item ${mode === 'LIST' ? 'active' : ''}`}
            style={{ width: 28, padding: 0, height: 22 }}
            onClick={() => setMode('LIST')}
            title="Liste"
            aria-label="Liste"
          >
            <List size={13} />
          </button>
        </div>
      }
    >
      <div className="panel-toolbar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
        <div className="input-wrap">
          <span className="input-icon">
            <Search size={13} />
          </span>
          <input
            className="input sm has-icon"
            placeholder="Sembol veya sektör ara"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Takip listesinde ara"
          />
        </div>
        <div className="ptabs" role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`ptab ${filter === f.id && !query ? 'active' : ''}`}
              onClick={() => {
                setFilter(f.id);
                setQuery('');
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="panel-empty">Eşleşen sembol yok.</div>
      ) : mode === 'HEATMAP' ? (
        <div className="scroll-y" style={{ flex: 1 }}>
          <div className="heatmap">
            {heat.map(({ asset: a, big }) => {
              const pct = getChangePct(a.price, a.prevClose);
              const hc = heatColor(pct, theme);
              return (
                <button
                  key={a.symbol}
                  type="button"
                  className={`heat-tile ${big ? 'big' : ''} ${a.symbol === active ? 'selected' : ''}`}
                  style={{ background: hc.bg, color: hc.fg }}
                  onClick={() => select(a)}
                  title={`${a.symbol} · ${a.name}`}
                >
                  <span className="heat-sym">{a.symbol}</span>
                  <span className="col">
                    <span className="heat-pct">
                      {pct < 0 ? '-' : ''}%{Math.abs(pct).toFixed(2).replace('.', ',')}
                    </span>
                    <span className="heat-price">{formatPrice(a.price, a.currency)}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="heat-legend">
            <span className="num">-%4</span>
            <span className="heat-scale" />
            <span className="num">+%4</span>
          </div>
        </div>
      ) : (
        <>
          <div className="wl-head">
            <span>Varlık</span>
            <span />
            <span style={{ textAlign: 'right' }}>Fiyat</span>
            <span style={{ textAlign: 'right' }}>Günlük</span>
          </div>
          <div className="scroll-y" style={{ flex: 1 }}>
            {list.map((a) => {
              const pct = getChangePct(a.price, a.prevClose);
              const fav = favorites.includes(a.symbol);
              const flash = a.lastTickDirection === 'up' ? 'flash-up' : a.lastTickDirection === 'down' ? 'flash-down' : '';
              return (
                <div
                  key={a.symbol}
                  className={`wl-row ${a.symbol === active ? 'selected' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => select(a)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      select(a);
                    }
                  }}
                >
                  <span className="wl-sym">
                    <button
                      type="button"
                      className={`star-btn ${fav ? 'on' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(a.symbol);
                      }}
                      aria-label={fav ? 'Takipten çıkar' : 'Takip et'}
                    >
                      <Star size={12} fill={fav ? 'currentColor' : 'none'} />
                    </button>
                    <span className="wl-sym-text">
                      <span className="sym-code">{a.symbol}</span>
                      <span className="sym-name ellipsis">{a.name}</span>
                    </span>
                  </span>
                  <Sparkline data={a.sparkline} positive={pct >= 0} width={50} height={18} />
                  <span className={`num ${flash}`} style={{ textAlign: 'right', borderRadius: 4, padding: '1px 2px' }}>
                    {formatPrice(a.price, a.currency)}
                  </span>
                  <span style={{ textAlign: 'right' }}>
                    <Change pct={pct} />
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </ModuleFrame>
  );
};
