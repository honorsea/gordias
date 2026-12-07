import React, { useEffect, useMemo, useState } from 'react';
import { NotebookPen } from 'lucide-react';
import { ModuleFrame } from '../../components/ModuleFrame';
import { MARKET_NEWS, generateBrokerDistribution, generateOrderBook } from '../../data/mockMarketData';
import { useTrading } from '../../store/TradingContext';
import { formatCompactNumber, formatNumber, formatPrice } from '../../utils/format';

type Tab = 'BOOK' | 'AKD' | 'NOTES' | 'NEWS';

const TABS: { id: Tab; label: string }[] = [
  { id: 'BOOK', label: 'Kademe' },
  { id: 'AKD', label: 'AKD' },
  { id: 'NOTES', label: 'Notlarım' },
  { id: 'NEWS', label: 'KAP & haber' },
];

export const DepthModule: React.FC = () => {
  const { assetMap, getSymbolForModule, triggerPrefillOrder, notes, saveCompanyNote, focusRequest } = useTrading();
  const asset = assetMap[getSymbolForModule('depth')] ?? Object.values(assetMap)[0];
  const [tab, setTab] = useState<Tab>('BOOK');

  useEffect(() => {
    if (focusRequest?.target === 'depth:notes') setTab('NOTES');
  }, [focusRequest]);

  const note = useMemo(() => notes.find((n) => n.symbol === asset.symbol), [notes, asset.symbol]);
  const [draft, setDraft] = useState(note?.content ?? '');
  useEffect(() => setDraft(note?.content ?? ''), [note, asset.symbol]);

  const book = useMemo(() => generateOrderBook(asset), [asset]);
  const brokers = useMemo(() => generateBrokerDistribution(asset), [asset]);
  const news = useMemo(() => {
    const own = MARKET_NEWS.filter((n) => n.symbol === asset.symbol);
    return [...own, ...MARKET_NEWS.filter((n) => n.symbol !== asset.symbol)].slice(0, 6);
  }, [asset.symbol]);

  const bidRatio = Math.round((book.maxBidTotal / (book.maxAskTotal + book.maxBidTotal || 1)) * 100);
  const maxQty = Math.max(...book.bids.slice(0, 7).map((b) => b.qty), ...book.asks.slice(-7).map((a) => a.qty));

  return (
    <ModuleFrame moduleId="depth" title="Derinlik" sub={asset.symbol} tourId="depth">
      <div className="panel-toolbar" style={{ padding: '6px 8px' }}>
        <div className="ptabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`ptab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.id === 'NOTES' && <NotebookPen size={12} />}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'BOOK' && (
        <>
          <div className="book-ratio">
            <div className="row-between" style={{ fontSize: 'var(--fs-11)' }}>
              <span className="up num strong">Alış %{bidRatio}</span>
              <span className="t3 num">Makas {formatPrice(book.spread)}</span>
              <span className="down num strong">Satış %{100 - bidRatio}</span>
            </div>
            <div className="book-bar">
              <span style={{ width: `${bidRatio}%`, background: 'var(--up)' }} />
              <span style={{ width: `${100 - bidRatio}%`, background: 'var(--down)' }} />
            </div>
          </div>
          <div className="book-head">
            <span>Adet</span>
            <span style={{ textAlign: 'right', paddingRight: 12 }}>Alış</span>
            <span style={{ paddingLeft: 12 }}>Satış</span>
            <span style={{ textAlign: 'right' }}>Adet</span>
          </div>
          <div className="scroll-y" style={{ flex: 1 }}>
            {book.bids.slice(0, 7).map((bid, i) => {
              const ask = book.asks[book.asks.length - 1 - i];
              if (!ask) return null;
              return (
                <div key={i} className="book-row">
                  <button
                    type="button"
                    className="book-cell bid"
                    onClick={() => triggerPrefillOrder(asset.symbol, bid.price, 'SELL')}
                    title="Bu fiyattan satış emri hazırla"
                  >
                    <span className="bar" style={{ width: `${(bid.qty / maxQty) * 100}%` }} />
                    <span className="t2">{formatNumber(bid.qty, 0)}</span>
                    <span className="up strong">{formatPrice(bid.price)}</span>
                  </button>
                  <button
                    type="button"
                    className="book-cell ask"
                    onClick={() => triggerPrefillOrder(asset.symbol, ask.price, 'BUY')}
                    title="Bu fiyattan alış emri hazırla"
                  >
                    <span className="bar" style={{ width: `${(ask.qty / maxQty) * 100}%` }} />
                    <span className="down strong">{formatPrice(ask.price)}</span>
                    <span className="t2">{formatNumber(ask.qty, 0)}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'AKD' && (
        <div className="scroll-y" style={{ flex: 1, padding: '6px 12px 12px' }}>
          {(['BUY', 'SELL'] as const).map((side) => {
            const rows = brokers.filter((b) => b.side === side);
            const max = Math.max(...rows.map((r) => r.sharePct));
            return (
              <div key={side} style={{ marginTop: 8 }}>
                <div className={`strong ${side === 'BUY' ? 'up' : 'down'}`} style={{ fontSize: 'var(--fs-11)', marginBottom: 4 }}>
                  {side === 'BUY' ? 'Net alıcı kurumlar' : 'Net satıcı kurumlar'}
                </div>
                {rows.map((b) => (
                  <div key={b.broker} className="kv" style={{ position: 'relative' }}>
                    <span className="row" style={{ gap: 8 }}>
                      <span
                        style={{
                          width: 36,
                          height: 4,
                          borderRadius: 4,
                          background: 'var(--bg-panel-3)',
                          overflow: 'hidden',
                          display: 'inline-block',
                        }}
                      >
                        <span
                          style={{
                            display: 'block',
                            height: '100%',
                            width: `${(b.sharePct / max) * 100}%`,
                            background: side === 'BUY' ? 'var(--up)' : 'var(--down)',
                          }}
                        />
                      </span>
                      <span className="t1">{b.broker}</span>
                    </span>
                    <span>
                      {formatCompactNumber(b.netVolume)} <span className="t3">%{formatNumber(b.sharePct, 1)}</span>
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'NOTES' && (
        <div className="col" style={{ flex: 1, padding: 12, gap: 8, minHeight: 0 }} data-tour="depth:notes">
          <div className="note-meta">
            <span>
              <strong className="t1">{asset.symbol}</strong> yatırım tezi
            </span>
            <span>{note ? `Son düzenleme ${note.updatedAt}` : 'Yeni not'}</span>
          </div>
          <textarea
            className="textarea"
            style={{ flex: 1, minHeight: 80 }}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`${asset.symbol} için bilanço beklentisi, hedef fiyat veya risk notu…`}
          />
          <div className="row-between">
            <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
              Notlar şirket bazında saklanır, tüm cihazlarda görünür.
            </span>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={draft.trim() === (note?.content ?? '').trim()}
              onClick={() => saveCompanyNote(asset.symbol, draft)}
            >
              Kaydet
            </button>
          </div>
        </div>
      )}

      {tab === 'NEWS' && (
        <div className="scroll-y" style={{ flex: 1 }}>
          <div className="row" style={{ gap: 16, padding: '10px 12px', borderBottom: '1px solid var(--line)', fontSize: 'var(--fs-12)' }}>
            <span className="t3">
              F/K <span className="t1 num">{asset.peRatio ?? '—'}</span>
            </span>
            <span className="t3">
              PD/DD <span className="t1 num">{asset.pbRatio ?? '—'}</span>
            </span>
            <span className="t3">
              Temettü <span className="t1 num">{asset.dividendYield !== undefined ? `%${asset.dividendYield}` : '—'}</span>
            </span>
            <span className="t3">
              PD <span className="t1 num">{asset.marketCap}</span>
            </span>
          </div>
          {news.map((n) => (
            <div key={n.id} className="news-item">
              <div className="row-between">
                <span className="news-src">{n.source}</span>
                <span className="t3 num" style={{ fontSize: 'var(--fs-11)' }}>
                  {n.time}
                </span>
              </div>
              <span style={{ fontSize: 'var(--fs-12)', lineHeight: 1.45 }}>{n.title}</span>
            </div>
          ))}
        </div>
      )}
    </ModuleFrame>
  );
};
