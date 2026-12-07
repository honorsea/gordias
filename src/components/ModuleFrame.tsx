import React, { useState } from 'react';
import { GripVertical, Maximize2, Minimize2, X } from 'lucide-react';
import { LINK_GROUPS, WORKSPACE_MODULES } from '../modules/registry';
import { layoutActions } from '../store/layoutStore';
import { useTrading } from '../store/TradingContext';
import type { WorkspaceModuleId } from '../types/market';

interface ModuleFrameProps {
  moduleId: WorkspaceModuleId;
  title?: React.ReactNode;
  sub?: React.ReactNode;
  controls?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  tourId?: string;
  children: React.ReactNode;
}

const DND_TYPE = 'application/x-gordias-module';

export const ModuleFrame: React.FC<ModuleFrameProps> = ({
  moduleId,
  title,
  sub,
  controls,
  className = '',
  style,
  tourId,
  children,
}) => {
  const { moduleLinks, cycleModuleLink, maximizedModule, setMaximizedModule, toggleWorkspaceModule, activeWorkspace } =
    useTrading();
  const [dragOver, setDragOver] = useState(false);
  const [dragging, setDragging] = useState(false);

  const meta = WORKSPACE_MODULES[moduleId];
  const link = moduleLinks[moduleId];
  const linkInfo = LINK_GROUPS.find((g) => g.id === link) ?? LINK_GROUPS[0];
  const isMax = maximizedModule === moduleId;
  const canDrag = moduleId !== 'bottomDock' && !isMax;

  return (
    <section
      className={`panel ${isMax ? 'maximized' : ''} ${dragOver ? 'drag-over' : ''} ${dragging ? 'dragging' : ''} ${className}`}
      style={style}
      aria-label={meta.title}
      data-tour={tourId}
      onDragOver={(e) => {
        if (!canDrag || !e.dataTransfer.types.includes(DND_TYPE)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false);
      }}
      onDrop={(e) => {
        const src = e.dataTransfer.getData(DND_TYPE) as WorkspaceModuleId;
        setDragOver(false);
        if (src && src !== moduleId) layoutActions.swapModules(activeWorkspace.id, src, moduleId);
      }}
    >
      <header
        className="panel-head"
        draggable={canDrag}
        onDragStart={(e) => {
          e.dataTransfer.setData(DND_TYPE, moduleId);
          e.dataTransfer.effectAllowed = 'move';
          setDragging(true);
        }}
        onDragEnd={() => setDragging(false)}
        title={canDrag ? 'Taşımak için başlıktan sürükleyin' : undefined}
      >
        <div className="panel-head-left">
          {meta.supportsLinking ? (
            <button
              type="button"
              className="link-btn"
              onClick={() => cycleModuleLink(moduleId)}
              title={`Bağlantı: ${linkInfo.label} — değiştirmek için tıklayın`}
              aria-label={`Modül bağlantı grubu: ${linkInfo.label}`}
            >
              <span className={`link-sq ${link === 'none' ? 'none' : ''}`} style={{ background: linkInfo.color }} />
            </button>
          ) : (
            <span style={{ width: 4 }} />
          )}
          <h2 className="panel-title">{title ?? meta.title}</h2>
          {sub && <span className="panel-sub">{sub}</span>}
        </div>

        <div className="panel-actions">
          {controls}
          {canDrag && (
            <span className="icon-btn xs" aria-hidden="true" style={{ cursor: 'grab' }}>
              <GripVertical size={13} />
            </span>
          )}
          <button
            type="button"
            className="icon-btn xs"
            onClick={() => setMaximizedModule(isMax ? null : moduleId)}
            title={isMax ? 'Küçült' : 'Büyüt'}
            aria-label={isMax ? 'Modülü küçült' : 'Modülü büyüt'}
          >
            {isMax ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          {moduleId !== 'chart' && (
            <button
              type="button"
              className="icon-btn xs"
              onClick={() => {
                if (isMax) setMaximizedModule(null);
                toggleWorkspaceModule(moduleId);
              }}
              title="Modülü kapat"
              aria-label="Modülü kapat"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
};
