import { useTrading } from '../store/TradingContext';
import type { CurrencyType } from '../types/market';
import { MASK, formatMoney, formatQty, formatSignedMoney } from '../utils/format';

/* -------------------------------------------------------------------------
   Privacy-aware formatting (Yayın modu hides every amount app-wide)
   ------------------------------------------------------------------------- */
export function usePrivacy() {
  const { broadcastMode } = useTrading();
  return {
    hidden: broadcastMode,
    money: (v: number, c: CurrencyType, d = 2) => (broadcastMode ? `${c === 'TRY' ? '₺' : '$'}${MASK}` : formatMoney(v, c, d)),
    signedMoney: (v: number, c: CurrencyType, plus = false, d = 2) =>
      broadcastMode ? `${c === 'TRY' ? '₺' : '$'}${MASK}` : formatSignedMoney(v, c, plus, d),
    qty: (v: number) => (broadcastMode ? '•••' : formatQty(v)),
  };
}

