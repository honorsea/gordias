import React, { useEffect, useMemo, useState } from 'react';
import { Bell, BellOff, Pencil, Plus, ShieldCheck, ShieldAlert, Trash2, X } from 'lucide-react';
import { ModuleFrame } from '../../components/ModuleFrame';
import { Change, Chip, Money, PhaseChip, SymbolLogo } from '../../components/Primitives';
import { usePrivacy } from '../../hooks/usePrivacy';
import { useTrading } from '../../store/TradingContext';
import type { CurrencyType } from '../../types/market';
import { formatCompactNumber, formatNumber, formatPrice, getChangePct, parseDecimal } from '../../utils/format';

type DockTab = 'RISK' | 'POSITIONS' | 'ORDERS' | 'ALERTS' | 'COMPARE';

const MIX_COLORS = { spot: 'var(--viz-1)', viop: 'var(--viz-2)', option: 'var(--viz-4)', cash: 'var(--viz-7)' };

export const BottomDockModule: React.FC = () => {
  const {
    positions,
    derivatives,
    orders,
    assets,
    assetMap,
    alerts,
    addAlert,
    toggleAlert,
    deleteAlert,
    updatePositionRisk,
    usdTryRate,
    cancelOrder,
    selectSymbolForModule,
    cashTry,
    cashUsd,
    focusRequest,
    setCashModalOpen,
  } = useTrading();
  const privacy = usePrivacy();

  const [tab, setTab] = useState<DockTab>('RISK');
  const [editing, setEditing] = useState<string | null>(null);
  const [slStr, setSlStr] = useState('');
  const [tpStr, setTpStr] = useState('');
  const [compare, setCompare] = useState<string[]>(['THYAO', 'ASELS', 'TUPRS', 'GARAN', 'FROTO']);
  const [alertSym, setAlertSym] = useState('THYAO');
  const [alertCond, setAlertCond] = useState<'ABOVE' | 'BELOW'>('ABOVE');
  const [alertPrice, setAlertPrice] = useState('');

  useEffect(() => {
    if (!focusRequest || focusRequest.view !== 'terminal') return;
    const map: Record<string, DockTab> = {
      'dock:risk': 'RISK',
      'dock:compare': 'COMPARE',
      'dock:alerts': 'ALERTS',
      'dock:positions': 'POSITIONS',
    };
    const next = map[focusRequest.target];
    if (next) setTab(next);
  }, [focusRequest]);

  const openOrders = orders.filter((o) => o.status === 'OPEN');
  const toTry = (v: number, c: CurrencyType) => (c === 'USD' ? v * usdTryRate : v);

  /* ---------- Unified risk: spot + VİOP + options, delta-adjusted in TRY ---------- */
  const risk = useMemo(() => {
    let spot = 0;
    let spotPnl = 0;
    let protectedCount = 0;
    for (const p of positions) {
      const px = assetMap[p.symbol]?.price ?? p.avgCost;
      spot += toTry(px * p.quantity, p.currency);
      spotPnl += toTry((px - p.avgCost) * p.quantity, p.currency);
      if (p.stopLoss) protectedCount++;
    }
    let viop = 0;
    let option = 0;
    let margin = 0;
    let derivPnl = 0;
    for (const d of derivatives) {
      const mult = d.type === 'VIOP' ? 10 : 100;
      const sign = d.direction === 'LONG' ? 1 : -1;
      const notional = toTry(d.markPrice * d.contracts * mult, d.currency);
      const delta = notional * d.delta * sign;
      if (d.type === 'VIOP') viop += delta;
      else option += delta;
      margin += toTry(d.marginUsed, d.currency);
      derivPnl += toTry((d.markPrice - d.entryPrice) * d.contracts * mult * sign, d.currency);
    }
    const net = spot + viop + option;
    const cash = cashTry + cashUsd * usdTryRate;
    const equity = spot + cash;
    const var95 = Math.abs(net) * 0.0235;
    const leverage = equity > 0 ? Math.abs(net) / equity : 0;
    const gross = Math.abs(spot) + Math.abs(viop) + Math.abs(option) + cash;
    return { spot, viop, option, net, margin, var95, leverage, protectedCount, pnl: spotPnl + derivPnl, cash, gross, equity };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positions, derivatives, assetMap, usdTryRate, cashTry, cashUsd]);

  const riskRows = useMemo(() => {
    const spotRows = positions.map((p) => {
      const a = assetMap[p.symbol];
      const px = a?.price ?? p.avgCost;
      return {
        key: p.symbol,
        symbol: p.symbol,
        label: a?.name ?? p.symbol,
        kind: 'Spot' as const,
        dir: 'Uzun',
        qty: p.quantity,
        entry: p.avgCost,
        mark: px,
        currency: p.currency,
        exposure: toTry(px * p.quantity, p.currency),
        pnlPct: getChangePct(px, p.avgCost),
        pnl: (px - p.avgCost) * p.quantity,
        protected: Boolean(p.stopLoss),
        expiry: '—',
      };
    });
    const dRows = derivatives.map((d) => {
      const mult = d.type === 'VIOP' ? 10 : 100;
      const sign = d.direction === 'LONG' ? 1 : -1;
      return {
        key: d.id,
        symbol: d.underlying,
        label: d.contract,
        kind: d.type === 'VIOP' ? ('VİOP' as const) : ('Opsiyon' as const),
        dir: d.direction === 'LONG' ? 'Uzun' : 'Kısa',
        qty: d.contracts,
        entry: d.entryPrice,
        mark: d.markPrice,
        currency: d.currency,
        exposure: toTry(d.markPrice * d.contracts * mult, d.currency) * d.delta * sign,
        pnlPct: getChangePct(d.markPrice, d.entryPrice) * sign,
        pnl: (d.markPrice - d.entryPrice) * d.contracts * mult * sign,
        protected: true,
        expiry: d.expiry,
      };
    });
    return [...spotRows, ...dRows].sort((a, b) => Math.abs(b.exposure) - Math.abs(a.exposure));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positions, derivatives, assetMap, usdTryRate]);

  const startEdit = (symbol: string, sl?: number, tp?: number) => {
    setEditing(symbol);
    setSlStr(sl ? String(sl) : '');
    setTpStr(tp ? String(tp) : '');
  };
  const commitEdit = (symbol: string) => {
    const sl = parseDecimal(slStr);
    const tp = parseDecimal(tpStr);
    updatePositionRisk(symbol, sl > 0 ? sl : undefined, tp > 0 ? tp : undefined);
    setEditing(null);
  };

  const mixPct = (v: number) => (risk.gross > 0 ? (Math.abs(v) / risk.gross) * 100 : 0);

  const TABS: { id: DockTab; label: string; count?: number }[] = [
    { id: 'RISK', label: 'Birleşik risk' },
    { id: 'POSITIONS', label: 'Pozisyonlar', count: positions.length },
    { id: 'ORDERS', label: 'Emirler', count: openOrders.length },
    { id: 'ALERTS', label: 'Alarmlar', count: alerts.filter((a) => a.active).length },
    { id: 'COMPARE', label: 'Karşılaştır' },
  ];

  return (
    <ModuleFrame
      moduleId="bottomDock"
      title="Portföy & risk"
      tourId="dock"
      controls={
        <div className="ptabs" role="tablist" style={{ marginRight: 6 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`ptab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
              {t.count !== undefined && t.count > 0 && <span className="count">{t.count}</span>}
            </button>
          ))}
        </div>
      }
    >
      <div className="dock">
        <div className="dock-main" data-tour={`dock:${tab.toLowerCase()}`}>
          {tab === 'RISK' && (
            <>
              <div className="risk-strip">
                <div className="risk-kpi">
                  <div className="risk-kpi-label">Net maruziyet (delta)</div>
                  <div className="risk-kpi-value">
                    <Money value={risk.net} currency="TRY" decimals={0} />
                  </div>
                </div>
                <div className="risk-kpi">
                  <div className="risk-kpi-label">Günlük VaR · %95</div>
                  <div className="risk-kpi-value down">
                    <Money value={risk.var95} currency="TRY" decimals={0} />
                  </div>
                </div>
                <div className="risk-kpi">
                  <div className="risk-kpi-label">Kullanılan teminat</div>
                  <div className="risk-kpi-value">
                    <Money value={risk.margin} currency="TRY" decimals={0} />
                  </div>
                </div>
                <div className="risk-kpi">
                  <div className="risk-kpi-label">Kaldıraç · Koruma</div>
                  <div className="risk-kpi-value">
                    {formatNumber(risk.leverage, 2)}x{' '}
                    <span className={risk.protectedCount < positions.length ? 'warn' : 'up'} style={{ fontSize: 'var(--fs-12)', fontWeight: 500 }}>
                      · {risk.protectedCount}/{positions.length} stoplu
                    </span>
                  </div>
                </div>
                <div className="risk-mix">
                  <div className="mix-bar" aria-label="Maruziyet dağılımı">
                    <span style={{ width: `${mixPct(risk.spot)}%`, background: MIX_COLORS.spot }} />
                    <span style={{ width: `${mixPct(risk.viop)}%`, background: MIX_COLORS.viop }} />
                    <span style={{ width: `${mixPct(risk.option)}%`, background: MIX_COLORS.option }} />
                    <span style={{ width: `${mixPct(risk.cash)}%`, background: MIX_COLORS.cash }} />
                  </div>
                  <div className="mix-legend">
                    <span>
                      <i style={{ background: MIX_COLORS.spot }} />
                      Spot %{formatNumber(mixPct(risk.spot), 0)}
                    </span>
                    <span>
                      <i style={{ background: MIX_COLORS.viop }} />
                      VİOP %{formatNumber(mixPct(risk.viop), 0)}
                    </span>
                    <span>
                      <i style={{ background: MIX_COLORS.option }} />
                      Opsiyon %{formatNumber(mixPct(risk.option), 0)}
                    </span>
                    <span>
                      <i style={{ background: MIX_COLORS.cash }} />
                      Nakit %{formatNumber(mixPct(risk.cash), 0)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="scroll-y" style={{ flex: 1 }}>
                <table className="tbl dense">
                  <thead>
                    <tr>
                      <th>Enstrüman</th>
                      <th>Tür</th>
                      <th>Yön</th>
                      <th className="num">Miktar</th>
                      <th className="num">Maliyet</th>
                      <th className="num">Son</th>
                      <th className="num">Delta maruziyet</th>
                      <th className="num">K/Z</th>
                      <th>Vade</th>
                      <th>Koruma</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riskRows.map((r) => (
                      <tr key={r.key} onClick={() => assetMap[r.symbol] && selectSymbolForModule('chart', r.symbol)} style={{ cursor: 'pointer' }}>
                        <td>
                          <span className="sym">
                            <SymbolLogo symbol={r.symbol} size="sm" />
                            <span className="col">
                              <span className="sym-code">{r.kind === 'Spot' ? r.symbol : r.label}</span>
                            </span>
                          </span>
                        </td>
                        <td>
                          <Chip tone={r.kind === 'Spot' ? 'neutral' : r.kind === 'VİOP' ? 'accent' : 'warn'}>{r.kind}</Chip>
                        </td>
                        <td className={r.dir === 'Uzun' ? 'up' : 'down'}>{r.dir}</td>
                        <td className="num">{privacy.qty(r.qty)}</td>
                        <td className="num t2">{formatPrice(r.entry, r.currency)}</td>
                        <td className="num">{formatPrice(r.mark, r.currency)}</td>
                        <td className="num">
                          <Money value={r.exposure} currency="TRY" decimals={0} />
                        </td>
                        <td className="num">
                          <span className={r.pnl >= 0 ? 'up' : 'down'}>{privacy.signedMoney(r.pnl, r.currency, true, 0)}</span>{' '}
                          <Change pct={r.pnlPct} className="t3" />
                        </td>
                        <td className="t2">{r.expiry}</td>
                        <td>
                          {r.protected ? (
                            <span className="row up" style={{ gap: 4, fontSize: 'var(--fs-12)' }}>
                              <ShieldCheck size={13} /> {r.kind === 'Spot' ? 'Stop var' : 'Teminatlı'}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-ghost warn"
                              style={{ height: 24, padding: '0 6px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setTab('POSITIONS');
                                const p = positions.find((x) => x.symbol === r.symbol);
                                startEdit(r.symbol, p?.stopLoss, p?.takeProfit);
                              }}
                            >
                              <ShieldAlert size={13} /> Stop ekle
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'POSITIONS' && (
            <div className="scroll-y" style={{ flex: 1 }}>
              <table className="tbl dense">
                <thead>
                  <tr>
                    <th>Varlık</th>
                    <th className="num">Adet</th>
                    <th className="num">Maliyet</th>
                    <th className="num">Son fiyat</th>
                    <th className="num">Piyasa değeri</th>
                    <th className="num">K/Z</th>
                    <th className="num">Zarar durdur</th>
                    <th className="num">Kâr al</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {positions.map((p) => {
                    const px = assetMap[p.symbol]?.price ?? p.avgCost;
                    const pct = getChangePct(px, p.avgCost);
                    const isEdit = editing === p.symbol;
                    return (
                      <tr key={p.symbol}>
                        <td>
                          <button type="button" className="sym" onClick={() => selectSymbolForModule('chart', p.symbol)}>
                            <SymbolLogo symbol={p.symbol} size="sm" />
                            <span className="sym-code">{p.symbol}</span>
                          </button>
                        </td>
                        <td className="num">{privacy.qty(p.quantity)}</td>
                        <td className="num t2">{formatPrice(p.avgCost, p.currency)}</td>
                        <td className="num">{formatPrice(px, p.currency)}</td>
                        <td className="num">
                          <Money value={px * p.quantity} currency={p.currency} />
                        </td>
                        <td className="num">
                          <Change pct={pct} />
                        </td>
                        {isEdit ? (
                          <>
                            <td className="num">
                              <input className="input sm num" style={{ width: 84 }} value={slStr} onChange={(e) => setSlStr(e.target.value)} placeholder="Stop" autoFocus aria-label="Zarar durdur" />
                            </td>
                            <td className="num">
                              <input className="input sm num" style={{ width: 84 }} value={tpStr} onChange={(e) => setTpStr(e.target.value)} placeholder="Hedef" aria-label="Kâr al" />
                            </td>
                            <td className="num">
                              <span className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-sm btn-primary" style={{ height: 26 }} onClick={() => commitEdit(p.symbol)}>
                                  Kaydet
                                </button>
                                <button type="button" className="icon-btn xs" onClick={() => setEditing(null)} aria-label="Vazgeç">
                                  <X size={13} />
                                </button>
                              </span>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="num">
                              {p.stopLoss ? <span className="down">{formatPrice(p.stopLoss, p.currency)}</span> : <span className="t3">—</span>}
                            </td>
                            <td className="num">
                              {p.takeProfit ? <span className="up">{formatPrice(p.takeProfit, p.currency)}</span> : <span className="t3">—</span>}
                            </td>
                            <td className="num">
                              <button type="button" className="btn btn-sm btn-ghost" style={{ height: 26 }} onClick={() => startEdit(p.symbol, p.stopLoss, p.takeProfit)}>
                                <Pencil size={12} /> TP / SL
                              </button>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'ORDERS' && (
            <div className="scroll-y" style={{ flex: 1 }}>
              {openOrders.length === 0 ? (
                <div className="panel-empty">Bekleyen emriniz yok. Grafikten veya kademeden emir hazırlayabilirsiniz.</div>
              ) : (
                <table className="tbl dense">
                  <thead>
                    <tr>
                      <th>Varlık</th>
                      <th>Yön</th>
                      <th>Tip</th>
                      <th className="num">Adet</th>
                      <th className="num">Fiyat</th>
                      <th className="num">Son</th>
                      <th>Kaynak</th>
                      <th>Durum</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {openOrders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <span className="sym">
                            <SymbolLogo symbol={o.symbol} size="sm" />
                            <span className="sym-code">{o.symbol}</span>
                          </span>
                        </td>
                        <td className={o.side === 'BUY' ? 'up' : 'down'}>{o.side === 'BUY' ? 'Alış' : 'Satış'}</td>
                        <td className="t2">{o.type === 'LIMIT' ? 'Limit' : o.type === 'STOP' ? 'Stop' : o.type === 'STOP_LIMIT' ? 'Stop limit' : 'Piyasa'}</td>
                        <td className="num">{privacy.qty(o.quantity)}</td>
                        <td className="num">{formatPrice(o.price, o.currency)}</td>
                        <td className="num t2">{formatPrice(assetMap[o.symbol]?.price ?? o.price, o.currency)}</td>
                        <td>{o.source === 'AGENT' ? <Chip tone="accent">Ajan</Chip> : <span className="t2">Manuel</span>}</td>
                        <td>
                          <Chip tone="warn" dot>
                            Bekliyor
                          </Chip>
                        </td>
                        <td className="num">
                          <button type="button" className="btn btn-sm btn-danger-ghost" style={{ height: 26 }} onClick={() => cancelOrder(o.id)}>
                            İptal
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'ALERTS' && (
            <div className="col" style={{ flex: 1, minHeight: 0 }}>
              <form
                className="row"
                style={{ gap: 8, padding: '8px 14px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const price = parseDecimal(alertPrice);
                  const a = assetMap[alertSym];
                  if (!a || !(price > 0)) return;
                  addAlert({ symbol: alertSym, condition: alertCond, targetPrice: price, currency: a.currency, active: true });
                  setAlertPrice('');
                }}
              >
                <select className="select sm" value={alertSym} onChange={(e) => setAlertSym(e.target.value)} aria-label="Sembol" style={{ width: 110 }}>
                  {assets.map((a) => (
                    <option key={a.symbol} value={a.symbol}>
                      {a.symbol}
                    </option>
                  ))}
                </select>
                <div className="seg">
                  <button type="button" className={`seg-item ${alertCond === 'ABOVE' ? 'active' : ''}`} onClick={() => setAlertCond('ABOVE')}>
                    Üstüne çıkarsa
                  </button>
                  <button type="button" className={`seg-item ${alertCond === 'BELOW' ? 'active' : ''}`} onClick={() => setAlertCond('BELOW')}>
                    Altına inerse
                  </button>
                </div>
                <input
                  className="input sm num"
                  style={{ width: 110 }}
                  placeholder={formatPrice(assetMap[alertSym]?.price ?? 0)}
                  value={alertPrice}
                  onChange={(e) => setAlertPrice(e.target.value)}
                  aria-label="Hedef fiyat"
                />
                <button type="submit" className="btn btn-sm btn-primary">
                  <Plus size={13} /> Alarm kur
                </button>
                <span className="t3" style={{ marginLeft: 'auto', fontSize: 'var(--fs-11)' }}>
                  Sınırsız alarm · mobil + web bildirimi
                </span>
              </form>
              <div className="scroll-y" style={{ flex: 1 }}>
                <table className="tbl dense">
                  <thead>
                    <tr>
                      <th>Varlık</th>
                      <th>Koşul</th>
                      <th className="num">Hedef</th>
                      <th className="num">Son</th>
                      <th className="num">Uzaklık</th>
                      <th>Not</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {alerts.map((al) => {
                      const px = assetMap[al.symbol]?.price ?? al.targetPrice;
                      const dist = getChangePct(al.targetPrice, px);
                      return (
                        <tr key={al.id} style={{ opacity: al.active ? 1 : 0.5 }}>
                          <td>
                            <span className="sym">
                              <SymbolLogo symbol={al.symbol} size="sm" />
                              <span className="sym-code">{al.symbol}</span>
                            </span>
                          </td>
                          <td className="t2">{al.condition === 'ABOVE' ? 'Üstüne çıkarsa' : 'Altına inerse'}</td>
                          <td className="num strong">{formatPrice(al.targetPrice, al.currency)}</td>
                          <td className="num t2">{formatPrice(px, al.currency)}</td>
                          <td className="num">
                            <Change pct={dist} />
                          </td>
                          <td className="t2 ellipsis" style={{ maxWidth: 220 }}>
                            {al.note ?? '—'}
                          </td>
                          <td className="num">
                            <span className="row" style={{ gap: 2, justifyContent: 'flex-end' }}>
                              <button type="button" className="icon-btn xs" onClick={() => toggleAlert(al.id)} title={al.active ? 'Duraklat' : 'Etkinleştir'}>
                                {al.active ? <Bell size={13} /> : <BellOff size={13} />}
                              </button>
                              <button type="button" className="icon-btn xs" onClick={() => deleteAlert(al.id)} title="Sil">
                                <Trash2 size={13} />
                              </button>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'COMPARE' && (
            <div className="col" style={{ flex: 1, minHeight: 0 }}>
              <div className="row" style={{ gap: 8, padding: '8px 14px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
                <span className="t2" style={{ fontSize: 'var(--fs-12)' }}>
                  Excel’e gerek yok: temel oranlar canlı fiyatla yan yana.
                </span>
                <PhaseChip phase={2} />
                <select
                  className="select sm"
                  style={{ width: 150, marginLeft: 'auto' }}
                  value=""
                  onChange={(e) => e.target.value && setCompare((c) => (c.includes(e.target.value) ? c : [...c, e.target.value]))}
                  aria-label="Şirket ekle"
                >
                  <option value="">+ Şirket ekle</option>
                  {assets
                    .filter((a) => a.market !== 'CRYPTO' && !compare.includes(a.symbol))
                    .map((a) => (
                      <option key={a.symbol} value={a.symbol}>
                        {a.symbol}
                      </option>
                    ))}
                </select>
              </div>
              <div className="scroll-y" style={{ flex: 1 }}>
                <table className="tbl dense">
                  <thead>
                    <tr>
                      <th>Şirket</th>
                      <th>Sektör</th>
                      <th className="num">Fiyat</th>
                      <th className="num">Günlük</th>
                      <th className="num">Piyasa değeri</th>
                      <th className="num">F/K</th>
                      <th className="num">PD/DD</th>
                      <th className="num">Temettü</th>
                      <th className="num">Hacim</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {compare
                      .map((s) => assetMap[s])
                      .filter(Boolean)
                      .map((a) => {
                        const peers = compare.map((s) => assetMap[s]?.peRatio).filter((v): v is number => typeof v === 'number');
                        const minPe = peers.length ? Math.min(...peers) : undefined;
                        return (
                          <tr key={a.symbol}>
                            <td>
                              <button type="button" className="sym" onClick={() => selectSymbolForModule('chart', a.symbol)}>
                                <SymbolLogo symbol={a.symbol} size="sm" />
                                <span className="col" style={{ alignItems: 'flex-start' }}>
                                  <span className="sym-code">{a.symbol}</span>
                                </span>
                              </button>
                            </td>
                            <td className="t2">{a.sector}</td>
                            <td className="num">{formatPrice(a.price, a.currency)}</td>
                            <td className="num">
                              <Change pct={getChangePct(a.price, a.prevClose)} />
                            </td>
                            <td className="num t2">{a.marketCap}</td>
                            <td className={`num ${a.peRatio === minPe ? 'up strong' : ''}`}>{a.peRatio !== undefined ? formatNumber(a.peRatio, 1) : '—'}</td>
                            <td className="num">{a.pbRatio !== undefined ? formatNumber(a.pbRatio, 2) : '—'}</td>
                            <td className="num">{a.dividendYield !== undefined ? `%${formatNumber(a.dividendYield, 1)}` : '—'}</td>
                            <td className="num t2">{formatCompactNumber(a.volume)}</td>
                            <td className="num">
                              <button type="button" className="icon-btn xs" onClick={() => setCompare((c) => c.filter((x) => x !== a.symbol))} aria-label="Çıkar">
                                <X size={13} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <aside className="dock-side" aria-label="Yatırım hesabı">
          <div className="col" style={{ gap: 2 }}>
            <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
              Yatırım hesabı
            </span>
            <span className="acct-big">
              <Money value={risk.equity} currency="TRY" />
            </span>
            <span className={`num ${risk.pnl >= 0 ? 'up' : 'down'}`} style={{ fontSize: 'var(--fs-12)', fontWeight: 500 }}>
              {privacy.signedMoney(risk.pnl, 'TRY', true, 0)} toplam K/Z
            </span>
          </div>
          <div>
            <div className="kv">
              <span>Alım gücü</span>
              <Money value={cashTry} currency="TRY" />
            </div>
            <div className="kv">
              <span>Nakit (USD)</span>
              <Money value={cashUsd} currency="USD" />
            </div>
            <div className="kv">
              <span>Spot değer</span>
              <Money value={risk.spot} currency="TRY" decimals={0} />
            </div>
            <div className="kv">
              <span>Türev teminatı</span>
              <Money value={risk.margin} currency="TRY" decimals={0} />
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-block btn-sm" onClick={() => setCashModalOpen(true)}>
            Para yatır / döviz çevir
          </button>
        </aside>
      </div>
    </ModuleFrame>
  );
};
