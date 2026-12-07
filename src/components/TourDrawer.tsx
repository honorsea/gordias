import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, X } from 'lucide-react';
import { CASE_PERSONAS } from '../modules/caseStudy';
import { useTrading } from '../store/TradingContext';
import { GordiasMark } from './GordiasLogo';
import { PhaseChip } from './Primitives';

/** "Vaka turu" — maps every persona problem to the live feature and spotlights it in one click. */
export const TourDrawer: React.FC = () => {
  const { tourOpen, setTourOpen, requestFocus, activeView } = useTrading();
  const [expanded, setExpanded] = useState<string>(
    CASE_PERSONAS.find((p) => p.view === activeView)?.id ?? 'selim'
  );

  useEffect(() => {
    const match = CASE_PERSONAS.find((p) => p.view === activeView);
    if (match) setExpanded(match.id);
  }, [activeView]);

  if (!tourOpen) return null;

  return (
    <aside className="tour" aria-label="Vaka turu">
      <div className="tour-head">
        <div className="row-between">
          <span className="row" style={{ gap: 10 }}>
            <GordiasMark size={26} />
            <span className="col">
              <strong style={{ fontSize: 'var(--fs-14)' }}>Vaka turu</strong>
              <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                Persona → problem → web özelliği
              </span>
            </span>
          </span>
          <button type="button" className="icon-btn sm" onClick={() => setTourOpen(false)} aria-label="Kapat">
            <X size={16} />
          </button>
        </div>
        <p className="t2" style={{ marginTop: 12, fontSize: 'var(--fs-12)', lineHeight: 1.5 }}>
          Gordias, Midas’ın mobilde karşılayamadığı üç kullanıcı için tasarlandı. Bir probleme tıklayın; ilgili
          özellik canlı arayüzde açılıp vurgulanır.
        </p>
        <div className="row" style={{ marginTop: 10, gap: 6 }}>
          <PhaseChip phase={1} label="FAZ 1 · Kabuk + yayın" />
          <PhaseChip phase={2} label="FAZ 2 · Analiz + ajan" />
          <PhaseChip phase={3} label="FAZ 3 · Regülasyon" />
        </div>
      </div>

      <div className="tour-body">
        {CASE_PERSONAS.map((persona) => {
          const open = expanded === persona.id;
          return (
            <div key={persona.id} className="persona">
              <button
                type="button"
                className="persona-head"
                onClick={() => setExpanded(open ? '' : persona.id)}
                aria-expanded={open}
              >
                <span className="persona-avatar" style={{ background: persona.color }}>
                  {persona.name[0]}
                </span>
                <span className="grow col">
                  <span className="row" style={{ gap: 6 }}>
                    <strong>{persona.name}</strong>
                    <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
                      {persona.role}
                    </span>
                  </span>
                  <span className="t2" style={{ fontSize: 'var(--fs-12)' }}>
                    {persona.product}
                  </span>
                </span>
                <ChevronDown
                  size={16}
                  className="t3"
                  style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 160ms' }}
                />
              </button>

              {open &&
                persona.problems.map((pr, i) => (
                  <button
                    key={pr.id}
                    type="button"
                    className="problem"
                    onClick={() => requestFocus(pr.view, pr.target)}
                  >
                    <span className="col" style={{ minWidth: 0 }}>
                      <span className="row" style={{ gap: 6 }}>
                        <span className="t3 num" style={{ fontSize: 'var(--fs-11)', fontWeight: 600 }}>
                          PROBLEM {i + 1}
                        </span>
                        <PhaseChip phase={pr.phase} />
                      </span>
                      <span className="problem-q" style={{ marginTop: 4 }}>
                        {pr.quote}
                      </span>
                      <span className="problem-f">{pr.feature}</span>
                      <span className="t2" style={{ fontSize: 'var(--fs-12)', marginTop: 2, lineHeight: 1.45 }}>
                        {pr.detail}
                      </span>
                      {pr.evidence && (
                        <span className="accent" style={{ fontSize: 'var(--fs-11)', marginTop: 4, fontWeight: 500 }}>
                          {pr.evidence}
                        </span>
                      )}
                    </span>
                    <span className="tour-go" aria-hidden="true">
                      <ArrowRight size={14} />
                    </span>
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
