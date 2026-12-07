import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import teamPhoto from '../assets/frankofon-bebekler.png';
import { GordiasLockup } from './GordiasLogo';

const STORAGE_KEY = 'gordias-welcome-dismissed-v1';

const TEAM_MEMBERS = [
  {
    name: 'Yaren Karahanoğlu',
    linkedin: 'https://www.linkedin.com/in/yaren-karahano%C4%9Flu-1462a9286/',
  },
  {
    name: 'Yağmur Havva Arpa',
    linkedin: 'https://www.linkedin.com/in/ya%C4%9Fmur-havva-arpa-b52758292/',
  },
  {
    name: 'Ahmet Selim Ünal',
    linkedin: 'https://www.linkedin.com/in/ahmet-selim-%C3%BCnal-3093b025a/',
  },
  {
    name: 'Onur Deniz Özdemir',
    linkedin: 'https://www.linkedin.com/in/onur-deniz-ozdemir/',
  },
] as const;

function shouldShowWelcome(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

export const WelcomeModal: React.FC = () => {
  const [open, setOpen] = useState<boolean>(shouldShowWelcome);
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(true);

  const dismiss = useCallback(() => {
    if (dontShowAgain) {
      try {
        window.localStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors in restricted browsing contexts.
      }
    }
    setOpen(false);
  }, [dontShowAgain]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop welcome-backdrop"
      onClick={dismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Frankofon Bebekler hakkında"
    >
      <div className="modal welcome-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="row" style={{ gap: 10 }}>
            <GordiasLockup size={26} />
            <span className="chip accent">All Rounder · Midas</span>
          </div>
          <button type="button" className="icon-btn sm" onClick={dismiss} aria-label="Kapat">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body welcome-body">
          <div className="welcome-photo-wrap">
            <img
              src={teamPhoto}
              alt="Frankofon Bebekler takımı — All Rounder Case Study Challenge"
              className="welcome-photo"
            />
          </div>

          <div className="welcome-copy">
            <p className="welcome-text">
              Bu uygulama, <strong>All Rounder Case Study Challenge</strong> kapsamında{' '}
              <strong>Midas</strong> için <strong>&ldquo;Frankofon Bebekler&rdquo;</strong> takımı tarafından
              geliştirilmiştir.
            </p>
            <div className="welcome-team" aria-label="Takım üyeleri">
              {TEAM_MEMBERS.map((member) => (
                <a
                  key={member.name}
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chip welcome-member"
                >
                  <span>{member.name}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-foot welcome-foot">
          <label className="welcome-check">
            <input
              type="checkbox"
              className="welcome-check-input"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
            />
            <span className={`menu-check ${dontShowAgain ? 'on' : ''}`} aria-hidden="true">
              {dontShowAgain && <Check size={11} strokeWidth={3} />}
            </span>
            <span>Bunu tekrar gösterme</span>
          </label>
          <button type="button" className="btn btn-primary" onClick={dismiss}>
            Uygulamaya geç
          </button>
        </div>
      </div>
    </div>
  );
};
