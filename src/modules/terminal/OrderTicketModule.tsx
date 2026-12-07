import React, { useEffect, useMemo, useState } from 'react';
import { ModuleFrame } from '../../components/ModuleFrame';
import { Money } from '../../components/Primitives';
import { usePrivacy } from '../../hooks/usePrivacy';
import { useTrading } from '../../store/TradingContext';
import type { OrderSide, OrderType } from '../../types/market';
import { currencySymbol, formatPrice, formatQty, parseDecimal } from '../../utils/format';

const TYPES: { id: OrderType; label: string }[] = [
  { id: 'MARKET', label: 'Piyasa' },
  { id: 'LIMIT', label: 'Limit' },
  { id: 'STOP', label: 'Stop' },
  { id: 'STOP_LIMIT', label: 'Stop limit' },
];

export const OrderTicketModule: React.FC = () => {
  const { assetMap, getSymbolForModule, cashTry, cashUsd, positions, placeOrder, prefillOrder } = useTrading();
  const privacy = usePrivacy();
  const asset = assetMap[getSymbolForModule('orderTicket')] ?? Object.values(assetMap)[0];

  const [side, setSide] = useState<OrderSide>('BUY');
  const [type, setType] = useState<OrderType>('LIMIT');
  const [byAmount, setByAmount] = useState(false);
  const [qtyStr, setQtyStr] = useState('10');
  const [amountStr, setAmountStr] = useState('500');
  const [limitStr, setLimitStr] = useState(String(asset.price));
  const [stopStr, setStopStr] = useState(String(asset.price));

  useEffect(() => {
    setLimitStr(String(asset.price));
    setStopStr(String(Number((asset.price * 0.98).toFixed(2))));
    if (!asset.fractionalAllowed) setByAmount(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asset.symbol]);

  useEffect(() => {
    if (!prefillOrder || prefillOrder.symbol !== asset.symbol) return;
    setType('LIMIT');
    setLimitStr(String(prefillOrder.price));
    if (prefillOrder.side) setSide(prefillOrder.side);
  }, [prefillOrder, asset.symbol]);

  const holding = positions.find((p) => p.symbol === asset.symbol);
  const cash = asset.currency === 'TRY' ? cashTry : cashUsd;
  const sym = currencySymbol(asset.currency);

  const price = useMemo(() => {
    if (type === 'MARKET') return asset.price;
    const p = parseDecimal(limitStr);
    return p > 0 ? p : asset.price;
  }, [type, limitStr, asset.price]);

  const qty = useMemo(() => {
    if (byAmount && asset.fractionalAllowed) {
      const amt = parseDecimal(amountStr);
      return amt > 0 ? Number((amt / price).toFixed(4)) : 0;
    }
    const q = parseDecimal(qtyStr);
    if (!(q > 0)) return 0;
    return asset.fractionalAllowed ? Number(q.toFixed(4)) : Math.floor(q);
  }, [byAmount, asset.fractionalAllowed, amountStr, qtyStr, price]);

  const subtotal = qty * price;
  const commission =
    asset.market === 'BIST' ? 0 : asset.market === 'US' ? (qty > 0 ? 1.5 : 0) : Number((subtotal * 0.002).toFixed(2));
  const total = side === 'BUY' ? subtotal + commission : Math.max(0, subtotal - commission);

  const preset = (pct: number) => {
    if (side === 'BUY') {
      const budget = Math.max(0, (cash - (asset.market === 'US' ? 1.5 : 0)) * pct);
      if (byAmount) setAmountStr(budget.toFixed(2));
      else setQtyStr(String(asset.fractionalAllowed ? Number((budget / price).toFixed(3)) : Math.floor(budget / price)));
    } else {
      const owned = holding?.quantity ?? 0;
      const q = asset.fractionalAllowed ? Number((owned * pct).toFixed(4)) : Math.floor(owned * pct);
      if (byAmount) setAmountStr((q * price).toFixed(2));
      else setQtyStr(String(q));
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (qty <= 0) return;
    placeOrder({
      symbol: asset.symbol,
      side,
      type,
      quantity: qty,
      limitPrice: type === 'LIMIT' || type === 'STOP_LIMIT' ? price : undefined,
      stopPrice: type === 'STOP' || type === 'STOP_LIMIT' ? parseDecimal(stopStr) || asset.price : undefined,
    });
  };

  const unit = asset.market === 'BIST' ? 'lot' : 'adet';

  return (
    <ModuleFrame moduleId="orderTicket" title="Hızlı emir" sub={asset.symbol}>
      <form className="ticket" onSubmit={submit}>
        <div className="seg block lg" role="group" aria-label="Yön">
          <button type="button" className={`seg-item ${side === 'BUY' ? 'active-buy' : ''}`} onClick={() => setSide('BUY')}>
            Al
          </button>
          <button type="button" className={`seg-item ${side === 'SELL' ? 'active-sell' : ''}`} onClick={() => setSide('SELL')}>
            Sat
          </button>
        </div>

        <div className="ptabs" role="tablist" aria-label="Emir tipi">
          {TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={type === t.id}
              className={`ptab ${type === t.id ? 'active' : ''}`}
              onClick={() => setType(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="ticket-grid">
          {(type === 'STOP' || type === 'STOP_LIMIT') && (
            <div className="field">
              <label className="field-label" htmlFor="ot-stop">
                Tetik
              </label>
              <div className="input-wrap">
                <input id="ot-stop" className="input num" inputMode="decimal" value={stopStr} onChange={(e) => setStopStr(e.target.value)} />
                <span className="input-affix">{sym}</span>
              </div>
            </div>
          )}

          {type !== 'MARKET' && type !== 'STOP' && (
            <div className="field">
              <label className="field-label" htmlFor="ot-limit">
                <span>Limit</span>
                <button type="button" className="btn btn-link" style={{ fontSize: 'var(--fs-11)', height: 'auto' }} onClick={() => setLimitStr(String(asset.price))} title="Son fiyatı kullan">
                  Son {formatPrice(asset.price)}
                </button>
              </label>
              <div className="input-wrap">
                <input id="ot-limit" className="input num" inputMode="decimal" value={limitStr} onChange={(e) => setLimitStr(e.target.value)} />
                <span className="input-affix">{sym}</span>
              </div>
            </div>
          )}

          <div className="field" style={type === 'STOP_LIMIT' ? { gridColumn: '1 / -1' } : type === 'MARKET' ? { gridColumn: '1 / -1' } : undefined}>
            <label className="field-label" htmlFor="ot-qty">
              <span>{byAmount ? 'Tutar' : unit === 'lot' ? 'Lot' : 'Adet'}</span>
              {asset.fractionalAllowed && (
                <button type="button" className="btn btn-link" style={{ fontSize: 'var(--fs-11)', height: 'auto' }} onClick={() => setByAmount((v) => !v)}>
                  {byAmount ? 'Adetle' : 'Tutarla'}
                </button>
              )}
            </label>
            <div className="input-wrap">
              <input
                id="ot-qty"
                className="input num"
                inputMode="decimal"
                value={byAmount ? amountStr : qtyStr}
                onChange={(e) => (byAmount ? setAmountStr(e.target.value) : setQtyStr(e.target.value))}
              />
              <span className="input-affix">{byAmount ? sym : unit}</span>
            </div>
          </div>
        </div>

        <div className="pct-row">
          {[0.25, 0.5, 0.75, 1].map((p) => (
            <button key={p} type="button" className="pct-btn" onClick={() => preset(p)}>
              %{p * 100}
            </button>
          ))}
        </div>

        <div className="ticket-sum">
          <div className="row-between">
            <span>{side === 'BUY' ? 'Alım gücü' : 'Eldeki'}</span>
            <span className="num">
              {side === 'BUY' ? <Money value={cash} currency={asset.currency} /> : `${privacy.qty(holding?.quantity ?? 0)} ${unit}`}
            </span>
          </div>
          <div className="row-between">
            <span>Komisyon</span>
            <span className={`num ${commission === 0 ? 'up' : ''}`}>
              {commission === 0 ? 'Ücretsiz' : <Money value={commission} currency={asset.currency} publicValue />}
            </span>
          </div>
          <div className="row-between total">
            <span>Tahmini tutar</span>
            <Money value={total} currency={asset.currency} publicValue />
          </div>
        </div>

        <button type="submit" className={`btn btn-lg btn-block ${side === 'BUY' ? 'btn-buy' : 'btn-sell'}`} disabled={qty <= 0}>
          {formatQty(qty)} {unit} {asset.symbol} {side === 'BUY' ? 'al' : 'sat'}
        </button>
      </form>
    </ModuleFrame>
  );
};
