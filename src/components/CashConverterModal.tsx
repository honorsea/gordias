import React, { useState } from 'react';
import { ArrowDownUp, X } from 'lucide-react';
import { useTrading } from '../store/TradingContext';
import type { CurrencyType } from '../types/market';
import { formatMoney, formatNumber, parseDecimal } from '../utils/format';
import { Money } from './Primitives';

export const CashConverterModal: React.FC = () => {
  const { cashModalOpen, setCashModalOpen, cashTry, cashUsd, usdTryRate, convertCurrency, transferCash } =
    useTrading();

  const [mode, setMode] = useState<'CONVERT' | 'TRANSFER'>('CONVERT');
  const [from, setFrom] = useState<CurrencyType>('TRY');
  const [amount, setAmount] = useState('10000');
  const [dir, setDir] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');
  const [curr, setCurr] = useState<CurrencyType>('TRY');
  const [tAmount, setTAmount] = useState('25000');

  if (!cashModalOpen) return null;

  const parsed = parseDecimal(amount) || 0;
  const to: CurrencyType = from === 'TRY' ? 'USD' : 'TRY';
  const preview = from === 'TRY' ? parsed / usdTryRate : parsed * usdTryRate;

  const close = () => setCashModalOpen(false);

  return (
    <div className="modal-backdrop" onClick={close} role="dialog" aria-modal="true" aria-label="Nakit ve döviz">
      <div className="modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="modal-title">Yatırım hesabı</span>
          <button type="button" className="icon-btn sm" onClick={close} aria-label="Kapat">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <div className="kpi">
              <div className="kpi-label">Türk lirası</div>
              <div className="kpi-value">
                <Money value={cashTry} currency="TRY" />
              </div>
            </div>
            <div className="kpi">
              <div className="kpi-label">ABD doları</div>
              <div className="kpi-value">
                <Money value={cashUsd} currency="USD" />
              </div>
            </div>
          </div>

          <div className="seg block lg">
            <button type="button" className={`seg-item ${mode === 'CONVERT' ? 'active' : ''}`} onClick={() => setMode('CONVERT')}>
              Döviz çevir
            </button>
            <button type="button" className={`seg-item ${mode === 'TRANSFER' ? 'active' : ''}`} onClick={() => setMode('TRANSFER')}>
              Para yatır / çek
            </button>
          </div>

          {mode === 'CONVERT' ? (
            <form
              className="col"
              style={{ gap: 12 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (convertCurrency(from, parsed)) close();
              }}
            >
              <div className="field">
                <label className="field-label" htmlFor="conv-amt">
                  <span>Satılacak ({from === 'TRY' ? 'Türk lirası' : 'ABD doları'})</span>
                  <button type="button" className="btn-link btn" onClick={() => setFrom(to)}>
                    <ArrowDownUp size={12} /> Yönü değiştir
                  </button>
                </label>
                <div className="input-wrap">
                  <input id="conv-amt" className="input num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
                  <span className="input-affix">{from}</span>
                </div>
              </div>
              <div className="kv" style={{ borderBottom: 0 }}>
                <span>Alınacak ({to})</span>
                <span className="strong">{formatMoney(preview, to)}</span>
              </div>
              <div className="kv" style={{ borderBottom: 0, paddingTop: 0 }}>
                <span>Kur</span>
                <span>1 USD = ₺{formatNumber(usdTryRate, 2)}</span>
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-block">
                Çevir
              </button>
            </form>
          ) : (
            <form
              className="col"
              style={{ gap: 12 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (transferCash(curr, parseDecimal(tAmount) || 0, dir)) close();
              }}
            >
              <div className="row" style={{ gap: 8 }}>
                <div className="seg block" style={{ flex: 1 }}>
                  <button type="button" className={`seg-item ${dir === 'DEPOSIT' ? 'active' : ''}`} onClick={() => setDir('DEPOSIT')}>
                    Yatır
                  </button>
                  <button type="button" className={`seg-item ${dir === 'WITHDRAW' ? 'active' : ''}`} onClick={() => setDir('WITHDRAW')}>
                    Çek
                  </button>
                </div>
                <div className="seg">
                  <button type="button" className={`seg-item ${curr === 'TRY' ? 'active' : ''}`} onClick={() => setCurr('TRY')}>
                    TRY
                  </button>
                  <button type="button" className={`seg-item ${curr === 'USD' ? 'active' : ''}`} onClick={() => setCurr('USD')}>
                    USD
                  </button>
                </div>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="tr-amt">
                  Tutar
                </label>
                <div className="input-wrap">
                  <input id="tr-amt" className="input num" inputMode="decimal" value={tAmount} onChange={(e) => setTAmount(e.target.value)} />
                  <span className="input-affix">{curr}</span>
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg btn-block">
                {dir === 'DEPOSIT' ? 'Hesaba aktar (FAST)' : 'Banka hesabına çek'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
