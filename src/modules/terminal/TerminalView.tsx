import React, { useCallback } from 'react';
import { DEFAULT_SIZES, layoutActions, useLayout } from '../../store/layoutStore';
import type { LayoutSizes, SlotId } from '../../store/layoutStore';
import { useTrading } from '../../store/TradingContext';
import type { WorkspaceModuleId } from '../../types/market';
import { BottomDockModule } from './BottomDockModule';
import { ChartModule } from './ChartModule';
import { DepthModule } from './DepthModule';
import { OrderTicketModule } from './OrderTicketModule';
import { WatchlistModule } from './WatchlistModule';

const GUTTER = 6;

function renderModule(id: WorkspaceModuleId) {
  switch (id) {
    case 'watchlist':
      return <WatchlistModule key={id} />;
    case 'chart':
      return <ChartModule key={id} moduleId="chart" />;
    case 'chartSecondary':
      return <ChartModule key={id} moduleId="chartSecondary" />;
    case 'orderTicket':
      return <OrderTicketModule key={id} />;
    case 'depth':
      return <DepthModule key={id} />;
    default:
      return null;
  }
}

interface GutterProps {
  axis: 'col' | 'row';
  sizeKey: keyof LayoutSizes;
  direction: 1 | -1;
  ws: string;
  current: number;
  label: string;
  style?: React.CSSProperties;
}

/** Drag handle between panels (pointer-captured). Double-click resets to default. */
const Gutter: React.FC<GutterProps> = ({ axis, sizeKey, direction, ws, current, label, style }) => {
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      const el = e.currentTarget;
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      document.body.classList.add('is-resizing', axis);
      const start = axis === 'col' ? e.clientX : e.clientY;
      const startSize = current;
      const move = (ev: PointerEvent) => {
        const delta = (axis === 'col' ? ev.clientX : ev.clientY) - start;
        layoutActions.setSize(ws, sizeKey, startSize + delta * direction);
      };
      const up = () => {
        el.classList.remove('dragging');
        document.body.classList.remove('is-resizing', axis);
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointercancel', up);
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    },
    [axis, current, direction, sizeKey, ws]
  );

  return (
    <div
      className={`gutter ${axis === 'col' ? 'v' : 'h'}`}
      role="separator"
      aria-orientation={axis === 'col' ? 'vertical' : 'horizontal'}
      aria-label={label}
      title={`${label} · çift tıkla: varsayılan`}
      onPointerDown={onPointerDown}
      onDoubleClick={() => layoutActions.resetSize(ws, sizeKey)}
      style={style}
    />
  );
};

export const TerminalView: React.FC = () => {
  const { activeWorkspace } = useTrading();
  const layout = useLayout();
  const ws = activeWorkspace.id;
  const sizes = layout.sizes[ws] ?? DEFAULT_SIZES;
  const slots = layout.slots[ws] ?? layoutActions.getSlots(ws);

  const visible = new Set(activeWorkspace.visibleModules);
  const show = (slot: SlotId) => (visible.has(slots[slot]) ? slots[slot] : null);

  const left = show('left');
  const center = show('center');
  const center2 = show('center2');
  const rightTop = show('rightTop');
  const rightBottom = show('rightBottom');
  const hasRight = Boolean(rightTop || rightBottom);
  const hasBottom = visible.has('bottomDock');

  const cols: string[] = [];
  if (left) cols.push(`${sizes.left}px`, `${GUTTER}px`);
  cols.push('minmax(0, 1fr)');
  if (hasRight) cols.push(`${GUTTER}px`, `${sizes.right}px`);
  const rows = hasBottom ? `minmax(0, 1fr) ${GUTTER}px ${sizes.bottom}px` : 'minmax(0, 1fr)';
  const span = `1 / ${cols.length + 1}`;

  return (
    <div className="terminal">
      <div className="tgrid" style={{ gridTemplateColumns: cols.join(' '), gridTemplateRows: rows }} data-tour="terminal-grid">
        {left && (
          <>
            <div className="stack">{renderModule(left)}</div>
            <Gutter axis="col" sizeKey="left" direction={1} ws={ws} current={sizes.left} label="Sol paneli boyutlandır" />
          </>
        )}

        <div
          className="stack"
          style={
            center && center2
              ? { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 'var(--gap)' }
              : undefined
          }
        >
          {center && renderModule(center)}
          {center2 && renderModule(center2)}
          {!center && !center2 && <div className="panel grow panel-empty">Bu alana bir modül sürükleyin.</div>}
        </div>

        {hasRight && (
          <>
            <Gutter axis="col" sizeKey="right" direction={-1} ws={ws} current={sizes.right} label="Sağ paneli boyutlandır" />
            <div className="stack">
              {rightTop && <div className={`slot ${rightBottom ? 'fit' : ''}`}>{renderModule(rightTop)}</div>}
              {rightBottom && <div className="slot" style={{ minHeight: 230 }}>{renderModule(rightBottom)}</div>}
            </div>
          </>
        )}

        {hasBottom && (
          <>
            <Gutter
              axis="row"
              sizeKey="bottom"
              direction={-1}
              ws={ws}
              current={sizes.bottom}
              label="Alt paneli boyutlandır"
              style={{ gridColumn: span }}
            />
            <div className="stack" style={{ gridColumn: span }}>
              <BottomDockModule />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
