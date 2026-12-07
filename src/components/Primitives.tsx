import React from 'react';
import { useTrading } from '../store/TradingContext';
import type { CurrencyType } from '../types/market';
import { MASK, formatSignedPct, moneyParts } from '../utils/format';

/* -------------------------------------------------------------------------
   Money with muted decimals (Atlas: ₺441.447,76)
   ------------------------------------------------------------------------- */
interface MoneyProps {
  value: number;
  currency: CurrencyType;
  decimals?: number;
  className?: string;
  /** ignore broadcast mode (e.g. per-unit prices, which are public market data) */
  publicValue?: boolean;
}

export const Money: React.FC<MoneyProps> = ({ value, currency, decimals = 2, className, publicValue }) => {
  const { broadcastMode } = useTrading();
  if (broadcastMode && !publicValue) {
    return (
      <span className={`num masked ${className ?? ''}`} title="Yayın modunda gizli">
        {currency === 'TRY' ? '₺' : '$'}
        {MASK}
      </span>
    );
  }
  const p = moneyParts(value, currency, decimals);
  return (
    <span className={`num ${className ?? ''}`}>
      {p.sign}
      {p.symbol}
      {p.int}
      {p.dec && <span className="dec">,{p.dec}</span>}
    </span>
  );
};

/* -------------------------------------------------------------------------
   Change (colored % with optional amount)
   ------------------------------------------------------------------------- */
export const Change: React.FC<{ pct: number; className?: string; plus?: boolean }> = ({ pct, className, plus }) => (
  <span className={`num ${pct >= 0 ? 'up' : 'down'} ${className ?? ''}`}>{formatSignedPct(pct, plus)}</span>
);

/* -------------------------------------------------------------------------
   Symbol monogram (Midas mobile-style circular asset logos)
   ------------------------------------------------------------------------- */
const BRAND: Record<string, [string, string]> = {
  THYAO: ['#C8102E', '#fff'],
  ASELS: ['#0B4EA2', '#fff'],
  TUPRS: ['#E30613', '#fff'],
  GARAN: ['#00854A', '#fff'],
  AKBNK: ['#E2231A', '#fff'],
  KCHOL: ['#B5121B', '#fff'],
  BIMAS: ['#E30A17', '#fff'],
  EREGL: ['#1F4E9A', '#fff'],
  FROTO: ['#1C3F94', '#fff'],
  SISE: ['#0063A9', '#fff'],
  NVDA: ['#76B900', '#0B1400'],
  AAPL: ['#E6E8EC', '#16171C'],
  MSFT: ['#2A78D6', '#fff'],
  TSLA: ['#CC0000', '#fff'],
  AMZN: ['#FF9900', '#1A1000'],
  SPY: ['#2E3A59', '#fff'],
  BTC: ['#F7931A', '#1A0E00'],
  ETH: ['#627EEA', '#fff'],
  SOL: ['#14F195', '#06140C'],
};

const FALLBACK = ['#5B6BEE', '#2FC4A0', '#F2B53A', '#A78BFA', '#4CB7E8', '#F08A6B'];

export const SymbolLogo: React.FC<{ symbol: string; size?: 'sm' | 'md' | 'lg' }> = ({ symbol, size = 'md' }) => {
  let bg: string;
  let fg = '#fff';
  if (BRAND[symbol]) {
    [bg, fg] = BRAND[symbol];
  } else {
    let h = 0;
    for (let i = 0; i < symbol.length; i++) h = (h * 31 + symbol.charCodeAt(i)) >>> 0;
    bg = FALLBACK[h % FALLBACK.length];
  }
  const label = symbol.length <= 3 ? symbol : symbol.slice(0, 2);
  return (
    <span className={`sym-logo ${size === 'md' ? '' : size}`} style={{ background: bg, color: fg }} aria-hidden="true">
      {label}
    </span>
  );
};

/* -------------------------------------------------------------------------
   Status chip
   ------------------------------------------------------------------------- */
export const Chip: React.FC<{
  tone?: 'up' | 'down' | 'warn' | 'accent' | 'neutral' | 'solid-accent' | 'solid';
  dot?: boolean;
  children: React.ReactNode;
  title?: string;
}> = ({ tone = 'neutral', dot, children, title }) => (
  <span className={`chip ${tone === 'neutral' ? '' : tone}`} title={title}>
    {dot && <span className="chip-dot" />}
    {children}
  </span>
);

export const PhaseChip: React.FC<{ phase: 1 | 2 | 3; label?: string }> = ({ phase, label }) => (
  <span className={`phase-chip p${phase}`} title={`Yol haritası: Faz ${phase}`}>
    {label ?? `FAZ ${phase}`}
  </span>
);

/* -------------------------------------------------------------------------
   Switch
   ------------------------------------------------------------------------- */
export const Switch: React.FC<{
  on: boolean;
  onChange: (next: boolean) => void;
  label: string;
  size?: 'md' | 'lg';
}> = ({ on, onChange, label, size = 'md' }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    className={`switch ${size === 'lg' ? 'lg' : ''} ${on ? 'on' : ''}`}
    onClick={() => onChange(!on)}
  />
);

/** Switch with a visible label, for settings lists. */
export const ToggleRow: React.FC<{ on: boolean; onChange: (next: boolean) => void; label: string; hint?: string }> = ({
  on,
  onChange,
  label,
  hint,
}) => (
  <div className="row-between" style={{ gap: 12 }}>
    <span className="col" style={{ gap: 1, minWidth: 0 }}>
      <span style={{ fontSize: 'var(--fs-13)' }}>{label}</span>
      {hint && <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>{hint}</span>}
    </span>
    <Switch on={on} onChange={onChange} label={label} />
  </div>
);
