import React, { useMemo, useState } from 'react';
import { ArrowRight, Bot } from 'lucide-react';
import { Chip, Money, SymbolLogo } from '../../components/Primitives';
import { usePrivacy } from '../../hooks/usePrivacy';
import { useTrading } from '../../store/TradingContext';
import type { OrderStatus } from '../../types/market';
import { formatPrice } from '../../utils/format';

type Filter = 'ALL' | OrderStatus;

const TYPE_LABEL = { MARKET: 'Piyasa', LIMIT: 'Limit', STOP: 'Stop', STOP_LIMIT: 'Stop limit' } as const;

export const OrdersView: React.FC = () => {
  const { orders, cancelOrder, openSymbolInTerminal, usdTryRate } = useTrading();
  const privacy = usePrivacy();
  const [filter, setFilter] = useState<Filter>('ALL');

  const stats = useMemo(() => {
    const open = orders.filter((o) => o.status === 'OPEN');
    const filled = orders.filter((o) => o.status === 'FILLED');
    const fees = filled.reduce((s, o) => s + (o.currency === 'USD' ? o.commission * usdTryRate : o.commission), 0);
    const agent = orders.filter((o) => o.source === 'AGENT').length;
    const bistFilled = filled.filter((o) => o.market === 'BIST').length;
    return { open: open.length, filled: filled.length, fees, agent, bistFilled };
  }, [orders, usdTryRate]);

  const list = filter === 'ALL' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="page">
      <div className="page-inner">
        <div className="card kpi-grid">
          <div className="kpi">
            <div className="kpi-label">Bekleyen emir</div>
            <div className="kpi-value">{stats.open}</div>
            <div className="kpi-foot t3">Limit ve stop emirleri</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Gerçekleşen</div>
            <div className="kpi-value">{stats.filled}</div>
            <div className="kpi-foot up">{stats.bistFilled} BIST işlemi komisyonsuz</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Ödenen komisyon</div>
            <div className="kpi-value">
              <Money value={stats.fees} currency="TRY" />
            </div>
            <div className="kpi-foot t3">ABD $1,50 · kripto %0,20</div>
          </div>
          <div className="kpi">
            <div className="kpi-label">
              <Bot size={13} /> Ajan kaynaklı
            </div>
            <div className="kpi-value">{stats.agent}</div>
            <div className="kpi-foot t3">Denetim kaydıyla eşleşir</div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">Emir geçmişi</span>
            <div className="ptabs">
              {(
                [
                  ['ALL', `Tümü`, orders.length],
                  ['OPEN', 'Bekleyen', stats.open],
                  ['FILLED', 'Gerçekleşen', stats.filled],
                  ['CANCELLED', 'İptal', orders.length - stats.open - stats.filled],
                ] as [Filter, string, number][]
              ).map(([id, label, n]) => (
                <button key={id} type="button" className={`ptab ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}>
                  {label}
                  <span className="count">{n}</span>
                </button>
              ))}
            </div>
          </div>
          <table className="tbl airy">
            <thead>
              <tr>
                <th>Varlık</th>
                <th>Yön</th>
                <th>Tip</th>
                <th className="num">Adet</th>
                <th className="num">Fiyat</th>
                <th className="num">Tutar</th>
                <th className="num">Komisyon</th>
                <th>Kaynak</th>
                <th>Durum</th>
                <th>Zaman</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td>
                    <span className="sym">
                      <SymbolLogo symbol={o.symbol} />
                      <span className="col">
                        <span className="sym-code">{o.symbol}</span>
                        <span className="sym-name mono" style={{ fontSize: 11 }}>
                          {o.id}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className={o.side === 'BUY' ? 'up strong' : 'down strong'}>{o.side === 'BUY' ? 'Alış' : 'Satış'}</td>
                  <td className="t2">{TYPE_LABEL[o.type]}</td>
                  <td className="num">{privacy.qty(o.quantity)}</td>
                  <td className="num">{formatPrice(o.price, o.currency)}</td>
                  <td className="num">
                    <Money value={o.price * o.quantity} currency={o.currency} />
                  </td>
                  <td className="num">{o.commission === 0 ? <span className="up">Ücretsiz</span> : <Money value={o.commission} currency={o.currency} publicValue />}</td>
                  <td>{o.source === 'AGENT' ? <Chip tone="accent">Ajan</Chip> : <span className="t2">Manuel</span>}</td>
                  <td>
                    {o.status === 'OPEN' ? (
                      <Chip tone="warn" dot>
                        Bekliyor
                      </Chip>
                    ) : o.status === 'FILLED' ? (
                      <Chip tone="up" dot>
                        Gerçekleşti
                      </Chip>
                    ) : (
                      <Chip dot>İptal edildi</Chip>
                    )}
                  </td>
                  <td className="t2">{o.createdAt}</td>
                  <td className="num">
                    {o.status === 'OPEN' ? (
                      <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => cancelOrder(o.id)}>
                        İptal et
                      </button>
                    ) : (
                      <button type="button" className="icon-btn sm" onClick={() => openSymbolInTerminal(o.symbol)} title="Çalışma alanında aç">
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
