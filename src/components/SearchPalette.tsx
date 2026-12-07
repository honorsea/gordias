import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bot, LayoutGrid, Radio, Search } from 'lucide-react';
import { useTrading } from '../store/TradingContext';
import type { AppViewId } from '../types/market';
import { formatPrice, getChangePct } from '../utils/format';
import { Change, SymbolLogo } from './Primitives';

type Item =
  | { kind: 'asset'; key: string; symbol: string }
  | { kind: 'fund'; key: string; code: string }
  | { kind: 'nav'; key: string; view: AppViewId; label: string; hint: string };

const NAV_ITEMS: Item[] = [
  { kind: 'nav', key: 'nav-terminal', view: 'terminal', label: 'Çalışma alanı', hint: 'Selim · çoklu panel' },
  { kind: 'nav', key: 'nav-studio', view: 'studio', label: 'Yayın stüdyosu', hint: 'Yağmur · yayın modu' },
  { kind: 'nav', key: 'nav-agents', view: 'agents', label: 'Ajan konsolu', hint: 'Onur · MCP & risk' },
];

const NAV_ICON: Partial<Record<AppViewId, React.ReactNode>> = {
  terminal: <LayoutGrid size={15} />,
  studio: <Radio size={15} />,
  agents: <Bot size={15} />,
};

export const SearchPalette: React.FC = () => {
  const { searchOpen, setSearchOpen, assets, assetMap, tefasFunds, openSymbolInTerminal, setActiveView } =
    useTrading();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLocaleLowerCase('tr');
    const match = (...fields: string[]) => !q || fields.some((f) => f.toLocaleLowerCase('tr').includes(q));
    const a: Item[] = assets
      .filter((x) => match(x.symbol, x.name, x.sector, x.exchange))
      .slice(0, q ? 8 : 6)
      .map((x) => ({ kind: 'asset', key: `a-${x.symbol}`, symbol: x.symbol }));
    const f: Item[] = tefasFunds
      .filter((x) => match(x.code, x.name, x.category, x.founder))
      .slice(0, q ? 4 : 2)
      .map((x) => ({ kind: 'fund', key: `f-${x.code}`, code: x.code }));
    const n = NAV_ITEMS.filter((x) => x.kind === 'nav' && match(x.label, x.hint));
    return [...a, ...f, ...n];
  }, [assets, tefasFunds, query]);

  useEffect(() => setCursor(0), [query]);
  useEffect(() => {
    if (!searchOpen) setQuery('');
  }, [searchOpen]);

  if (!searchOpen) return null;

  const run = (item: Item) => {
    if (item.kind === 'asset') openSymbolInTerminal(item.symbol);
    else if (item.kind === 'fund') setActiveView('markets');
    else setActiveView(item.view);
    setSearchOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(items.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && items[cursor]) {
      e.preventDefault();
      run(items[cursor]);
    }
  };

  const groups: { label: string; kind: Item['kind'] }[] = [
    { label: 'Hisseler ve kripto', kind: 'asset' },
    { label: 'TEFAS fonları', kind: 'fund' },
    { label: 'Gordias', kind: 'nav' },
  ];

  return (
    <div className="modal-backdrop" onClick={() => setSearchOpen(false)} role="dialog" aria-modal="true" aria-label="Ara">
      <div className="modal" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <div className="cmdk-input">
          <Search size={18} className="t3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sembol, şirket, fon veya ekran ara…"
            autoFocus
            aria-label="Arama"
          />
          <span className="kbd">Esc</span>
        </div>

        <div className="scroll-y" style={{ maxHeight: 440 }}>
          {items.length === 0 && <div className="panel-empty">Eşleşen sonuç bulunamadı.</div>}
          {groups.map((g) => {
            const groupItems = items.filter((i) => i.kind === g.kind);
            if (groupItems.length === 0) return null;
            return (
              <div key={g.kind} className="cmdk-group">
                <div className="cmdk-label">{g.label}</div>
                {groupItems.map((item) => {
                  const idx = items.indexOf(item);
                  const active = idx === cursor;
                  if (item.kind === 'asset') {
                    const a = assetMap[item.symbol];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className={`cmdk-item ${active ? 'active' : ''}`}
                        onMouseEnter={() => setCursor(idx)}
                        onClick={() => run(item)}
                      >
                        <SymbolLogo symbol={a.symbol} />
                        <span className="grow col">
                          <span>
                            <strong>{a.symbol}</strong> <span className="t2">{a.name}</span>
                          </span>
                          <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                            {a.exchange} · {a.sector}
                          </span>
                        </span>
                        <span className="col" style={{ alignItems: 'flex-end' }}>
                          <span className="num strong">{formatPrice(a.price, a.currency)}</span>
                          <Change pct={getChangePct(a.price, a.prevClose)} />
                        </span>
                      </button>
                    );
                  }
                  if (item.kind === 'fund') {
                    const f = tefasFunds.find((x) => x.code === item.code)!;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        className={`cmdk-item ${active ? 'active' : ''}`}
                        onMouseEnter={() => setCursor(idx)}
                        onClick={() => run(item)}
                      >
                        <SymbolLogo symbol={f.code} />
                        <span className="grow col">
                          <span>
                            <strong>{f.code}</strong> <span className="t2">{f.name}</span>
                          </span>
                          <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                            {f.founder} · {f.category}
                          </span>
                        </span>
                        <span className="col" style={{ alignItems: 'flex-end' }}>
                          <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                            1 yıl
                          </span>
                          <Change pct={f.return1Y} />
                        </span>
                      </button>
                    );
                  }
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`cmdk-item ${active ? 'active' : ''}`}
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => run(item)}
                    >
                      <span className="mod-icon" style={{ width: 24, height: 24, borderRadius: 6 }}>
                        {NAV_ICON[item.view]}
                      </span>
                      <span className="grow">
                        <strong>{item.label}</strong> <span className="t3">· {item.hint}</span>
                      </span>
                      <ArrowRight size={14} className="t3" />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <div className="cmdk-foot">
          <span>
            <span className="kbd">↑</span> <span className="kbd">↓</span> gezin
          </span>
          <span>
            <span className="kbd">Enter</span> aç
          </span>
          <span>
            <span className="kbd">Ctrl Shift Y</span> yayın modu
          </span>
        </div>
      </div>
    </div>
  );
};
