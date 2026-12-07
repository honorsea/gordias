import React, { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Search } from 'lucide-react';
import { Change, Chip, SymbolLogo } from '../../components/Primitives';
import { Sparkline } from '../../components/Sparkline';
import { UPCOMING_DIVIDENDS, US_OPTIONS_CHAIN } from '../../data/mockMarketData';
import { useTrading } from '../../store/TradingContext';
import type { MarketType } from '../../types/market';
import { formatCompactNumber, formatMoney, formatNumber, formatPrice, getChangePct, parseDecimal } from '../../utils/format';

type Tab = 'BIST' | 'US' | 'TEFAS' | 'IPO' | 'CRYPTO';

const TABS: { id: Tab; label: string }[] = [
  { id: 'BIST', label: 'Borsa İstanbul' },
  { id: 'US', label: 'ABD & opsiyon' },
  { id: 'TEFAS', label: 'TEFAS fonları' },
  { id: 'IPO', label: 'Halka arz & temettü' },
  { id: 'CRYPTO', label: 'Kripto' },
];

export const MarketsView: React.FC = () => {
  const { assets, indices, tefasFunds, ipos, openSymbolInTerminal, buyTefasFund, requestIpo } = useTrading();
  const [tab, setTab] = useState<Tab>('BIST');
  const [query, setQuery] = useState('');
  const [optSym, setOptSym] = useState<'NVDA' | 'AAPL'>('NVDA');
  const [fundCode, setFundCode] = useState<string | null>(null);
  const [fundAmt, setFundAmt] = useState('5000');
  const [fundCat, setFundCat] = useState('Tümü');
  const [ipoLots, setIpoLots] = useState<Record<string, string>>({});

  const q = query.trim().toLocaleLowerCase('tr');
  const match = (...f: string[]) => !q || f.some((x) => x.toLocaleLowerCase('tr').includes(q));

  const list = useMemo(() => {
    const m: MarketType = tab === 'US' ? 'US' : tab === 'CRYPTO' ? 'CRYPTO' : 'BIST';
    return assets.filter((a) => a.market === m && match(a.symbol, a.name, a.sector));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, tab, q]);

  const funds = tefasFunds.filter((f) => (fundCat === 'Tümü' || f.category === fundCat) && match(f.code, f.name, f.founder));
  const chain = US_OPTIONS_CHAIN[optSym] ?? [];
  const underlying = assets.find((a) => a.symbol === optSym);
  const movers = useMemo(
    () => [...assets].filter((a) => a.market === 'BIST').sort((a, b) => getChangePct(b.price, b.prevClose) - getChangePct(a.price, a.prevClose)),
    [assets]
  );

  return (
    <div className="page">
      <div className="page-inner">
        <div className="card" style={{ display: 'grid', gridTemplateColumns: `repeat(${indices.length}, minmax(0, 1fr))` }}>
          {indices.map((idx) => (
            <div key={idx.code} className="kpi">
              <div className="kpi-label">{idx.name}</div>
              <div className="row-between" style={{ alignItems: 'baseline' }}>
                <span className="kpi-value" style={{ fontSize: 'var(--fs-18)' }}>
                  {formatPrice(idx.value)}
                </span>
                <Change pct={idx.changePct} />
              </div>
            </div>
          ))}
        </div>

        <div className="row-between" style={{ borderBottom: '1px solid var(--line)' }}>
          <div className="utabs" style={{ border: 0, padding: 0 }}>
            {TABS.map((t) => (
              <button key={t.id} type="button" className={`utab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="input-wrap" style={{ width: 260 }}>
            <span className="input-icon">
              <Search size={14} />
            </span>
            <input className="input sm has-icon" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Bu listede ara" aria-label="Piyasalarda ara" />
          </div>
        </div>

        {(tab === 'BIST' || tab === 'US' || tab === 'CRYPTO') && (
          <div className="grid-2" style={{ gridTemplateColumns: tab === 'US' ? 'minmax(0,1fr) minmax(0,1fr)' : 'minmax(0,1fr) 320px' }}>
            <div className="card">
              <div className="card-head">
                <div className="col">
                  <span className="card-title">{tab === 'BIST' ? 'Hisseler' : tab === 'US' ? 'ABD hisseleri ve ETF' : 'Midas Kripto'}</span>
                  <span className="card-sub">
                    {tab === 'BIST' ? 'Komisyonsuz işlem · canlı derinlik' : tab === 'US' ? 'Parçalı hisse · işlem başı $1,50' : '%0,20 işlem ücreti · 7/24'}
                  </span>
                </div>
              </div>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Sembol</th>
                    <th />
                    <th className="num">Fiyat</th>
                    <th className="num">Günlük</th>
                    {tab !== 'US' && <th className="num">Hacim</th>}
                    <th className="num">Piyasa değeri</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {list.map((a) => (
                    <tr key={a.symbol} style={{ cursor: 'pointer' }} onClick={() => openSymbolInTerminal(a.symbol)}>
                      <td>
                        <span className="sym">
                          <SymbolLogo symbol={a.symbol} />
                          <span className="col">
                            <span className="sym-code">{a.symbol}</span>
                            <span className="sym-name ellipsis" style={{ maxWidth: 200 }}>
                              {a.name}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td>
                        <Sparkline data={a.sparkline} positive={a.price >= a.prevClose} width={72} height={24} />
                      </td>
                      <td className="num strong">{formatPrice(a.price, a.currency)}</td>
                      <td className="num">
                        <Change pct={getChangePct(a.price, a.prevClose)} />
                      </td>
                      {tab !== 'US' && <td className="num t2">{formatCompactNumber(a.volume)}</td>}
                      <td className="num t2">{a.marketCap}</td>
                      <td className="num">
                        <ArrowRight size={15} className="t3" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {tab === 'US' ? (
              <div className="card">
                <div className="card-head">
                  <div className="col">
                    <span className="card-title">Opsiyon zinciri</span>
                    <span className="card-sub">
                      Dayanak {optSym} · {underlying ? formatPrice(underlying.price, 'USD') : ''} · vade {chain[0]?.expiry}
                    </span>
                  </div>
                  <div className="seg">
                    {(['NVDA', 'AAPL'] as const).map((s) => (
                      <button key={s} type="button" className={`seg-item ${optSym === s ? 'active' : ''}`} onClick={() => setOptSym(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <table className="tbl dense">
                  <thead>
                    <tr>
                      <th className="num">Alış · Call</th>
                      <th className="num">Satış</th>
                      <th className="num">IV</th>
                      <th style={{ textAlign: 'center' }}>Kullanım</th>
                      <th className="num">Alış · Put</th>
                      <th className="num">Satış</th>
                      <th className="num">IV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chain.map((c) => {
                      const itm = underlying ? c.strike < underlying.price : false;
                      return (
                        <tr key={c.strike}>
                          <td className="num" style={{ background: itm ? 'var(--up-soft)' : undefined }}>
                            {formatNumber(c.callBid)}
                          </td>
                          <td className="num" style={{ background: itm ? 'var(--up-soft)' : undefined }}>
                            {formatNumber(c.callAsk)}
                          </td>
                          <td className="num t3" style={{ background: itm ? 'var(--up-soft)' : undefined }}>
                            %{formatNumber(c.callIv, 1)}
                          </td>
                          <td style={{ textAlign: 'center', fontWeight: 600 }}>{formatNumber(c.strike, 0)}</td>
                          <td className="num" style={{ background: !itm ? 'var(--down-soft)' : undefined }}>
                            {formatNumber(c.putBid)}
                          </td>
                          <td className="num" style={{ background: !itm ? 'var(--down-soft)' : undefined }}>
                            {formatNumber(c.putAsk)}
                          </td>
                          <td className="num t3" style={{ background: !itm ? 'var(--down-soft)' : undefined }}>
                            %{formatNumber(c.putIv, 1)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="card">
                <div className="card-head">
                  <span className="card-title">Günün hareketlileri</span>
                </div>
                <div className="card-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
                  {(tab === 'BIST' ? movers : list).slice(0, 8).map((a) => (
                    <button key={a.symbol} type="button" className="legend-row" style={{ width: '100%', gridTemplateColumns: 'auto minmax(0,1fr) auto auto' }} onClick={() => openSymbolInTerminal(a.symbol)}>
                      <SymbolLogo symbol={a.symbol} size="sm" />
                      <span className="strong" style={{ textAlign: 'left' }}>
                        {a.symbol}
                      </span>
                      <span className="num t2">{formatPrice(a.price, a.currency)}</span>
                      <Change pct={getChangePct(a.price, a.prevClose)} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'TEFAS' && (
          <div className="card">
            <div className="card-head">
              <div className="col">
                <span className="card-title">TEFAS fonları</span>
                <span className="card-sub">Midas’ta tüm TEFAS fonları komisyonsuz</span>
              </div>
              <div className="ptabs">
                {['Tümü', 'Hisse Senedi', 'Teknoloji', 'Altın & Kıymetli Maden', 'Değişken', 'Para Piyasası'].map((c) => (
                  <button key={c} type="button" className={`ptab ${fundCat === c ? 'active' : ''}`} onClick={() => setFundCat(c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <table className="tbl">
              <thead>
                <tr>
                  <th>Fon</th>
                  <th>Kategori</th>
                  <th className="num">Fiyat</th>
                  <th className="num">1 ay</th>
                  <th className="num">1 yıl</th>
                  <th className="num">3 yıl</th>
                  <th className="num">Risk</th>
                  <th className="num">Yatırımcı</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {funds.map((f) => (
                  <React.Fragment key={f.code}>
                    <tr>
                      <td>
                        <span className="sym">
                          <SymbolLogo symbol={f.code} />
                          <span className="col">
                            <span className="sym-code">{f.code}</span>
                            <span className="sym-name ellipsis" style={{ maxWidth: 280 }}>
                              {f.name}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className="t2">{f.category}</td>
                      <td className="num">{formatNumber(f.price, 4)}</td>
                      <td className="num">
                        <Change pct={f.return1M} />
                      </td>
                      <td className="num">
                        <Change pct={f.return1Y} />
                      </td>
                      <td className="num">
                        <Change pct={f.return3Y} />
                      </td>
                      <td className="num">
                        <span className="row" style={{ gap: 2, justifyContent: 'flex-end' }}>
                          {Array.from({ length: 7 }, (_, i) => (
                            <span key={i} style={{ width: 5, height: 12, borderRadius: 2, background: i < f.riskScore ? 'var(--accent)' : 'var(--bg-panel-3)' }} />
                          ))}
                        </span>
                      </td>
                      <td className="num t2">{formatCompactNumber(f.investorCount)}</td>
                      <td className="num">
                        <button type="button" className="btn btn-sm btn-secondary" onClick={() => setFundCode(fundCode === f.code ? null : f.code)}>
                          Al
                        </button>
                      </td>
                    </tr>
                    {fundCode === f.code && (
                      <tr>
                        <td colSpan={9} style={{ background: 'var(--bg-panel-2)', height: 'auto', padding: '12px 14px' }}>
                          <form
                            className="row"
                            style={{ gap: 10 }}
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (buyTefasFund(f.code, parseDecimal(fundAmt))) setFundCode(null);
                            }}
                          >
                            <span className="t2">Tutar</span>
                            <div className="input-wrap" style={{ width: 160 }}>
                              <input className="input sm num" value={fundAmt} onChange={(e) => setFundAmt(e.target.value)} aria-label="Tutar" />
                              <span className="input-affix">₺</span>
                            </div>
                            <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
                              ≈ {formatNumber(parseDecimal(fundAmt) / f.price, 2)} pay · yönetim ücreti %{formatNumber(f.managementFee, 2)} · valör T+1
                            </span>
                            <button type="submit" className="btn btn-sm btn-primary" style={{ marginLeft: 'auto' }}>
                              Alış talimatı ver
                            </button>
                          </form>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'IPO' && (
          <div className="grid-2">
            <div className="card">
              <div className="card-head">
                <span className="card-title">Halka arzlar</span>
              </div>
              <div>
                {ipos.map((ipo) => (
                  <div key={ipo.code} className="row" style={{ gap: 14, padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
                    <SymbolLogo symbol={ipo.code} size="lg" />
                    <div className="col grow" style={{ gap: 2, minWidth: 0 }}>
                      <span className="row" style={{ gap: 8 }}>
                        <strong>{ipo.code}</strong>
                        <Chip tone={ipo.status === 'Talep Toplanıyor' ? 'up' : ipo.status === 'Yakında' ? 'warn' : 'neutral'} dot>
                          {ipo.status}
                        </Chip>
                      </span>
                      <span className="t2 ellipsis">{ipo.company}</span>
                      <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
                        <CalendarDays size={11} style={{ verticalAlign: -1 }} /> {ipo.dates} · {ipo.method} · {formatMoney(ipo.price, 'TRY')}
                      </span>
                    </div>
                    {ipo.status === 'Talep Toplanıyor' &&
                      (ipo.requestedLots ? (
                        <Chip tone="accent">{ipo.requestedLots} lot talep edildi</Chip>
                      ) : (
                        <form
                          className="row"
                          style={{ gap: 6 }}
                          onSubmit={(e) => {
                            e.preventDefault();
                            requestIpo(ipo.code, Math.floor(parseDecimal(ipoLots[ipo.code] ?? String(ipo.minLot))));
                          }}
                        >
                          <div className="input-wrap" style={{ width: 96 }}>
                            <input
                              className="input sm num"
                              value={ipoLots[ipo.code] ?? String(ipo.minLot)}
                              onChange={(e) => setIpoLots((p) => ({ ...p, [ipo.code]: e.target.value }))}
                              aria-label="Lot"
                            />
                            <span className="input-affix">lot</span>
                          </div>
                          <button type="submit" className="btn btn-sm btn-primary">
                            Talep ver
                          </button>
                        </form>
                      ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <div className="card-head">
                <span className="card-title">Temettü takvimi</span>
              </div>
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Şirket</th>
                    <th>Hak kullanım</th>
                    <th className="num">Hisse başı</th>
                    <th className="num">Verim</th>
                  </tr>
                </thead>
                <tbody>
                  {UPCOMING_DIVIDENDS.map((d) => (
                    <tr key={d.symbol}>
                      <td>
                        <span className="sym">
                          <SymbolLogo symbol={d.symbol} size="sm" />
                          <span className="sym-code">{d.symbol}</span>
                        </span>
                      </td>
                      <td className="t2">{d.exDate}</td>
                      <td className="num">{formatMoney(d.amountPerShare, d.currency)}</td>
                      <td className="num up">%{formatNumber(d.yieldPct, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
