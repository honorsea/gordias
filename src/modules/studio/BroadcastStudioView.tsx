import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  Clock,
  Copy,
  Download,
  EyeOff,
  Lock,
  Plus,
  Radio,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { GordiasMark } from '../../components/GordiasLogo';
import { Chip, PhaseChip, ToggleRow } from '../../components/Primitives';
import { useTrading } from '../../store/TradingContext';
import type { PortfolioSpace } from '../../types/market';

type Period = '1A' | '3A' | '1Y';
type Template = 'ALLOC' | 'MONTHLY';
type StageTheme = 'dark' | 'light';

const PERIOD_LABEL: Record<Period, string> = { '1A': '1 aylık', '3A': '3 aylık', '1Y': '1 yıllık' };
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const pct = (v: number, d = 1) => `%${Math.abs(v).toFixed(d).replace('.', ',')}`;
const signedPct = (v: number, d = 1) => `${v < 0 ? '-' : ''}${pct(v, d)}`;

function periodReturn(space: PortfolioSpace, p: Period) {
  return p === '1A' ? space.return1M : p === '3A' ? space.return3M : space.return1Y;
}

/** Deterministic monthly returns per space whose sum ≈ yearly return. */
function monthlyReturns(space: PortfolioSpace): number[] {
  let seed = [...space.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const raw = MONTHS.map(() => rnd() * 11 - 3.2);
  const sum = raw.reduce((a, b) => a + b, 0);
  const target = space.return1Y * 0.82;
  return raw.map((v) => Number(((v / sum) * target).toFixed(1)));
}

function arcPath(cx: number, cy: number, ro: number, ri: number, a0: number, a1: number) {
  const p = (r: number, a: number) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(rad)).toFixed(2)} ${(cy + r * Math.sin(rad)).toFixed(2)}`;
  };
  const end = Math.min(a1, a0 + 359.5);
  const large = end - a0 > 180 ? 1 : 0;
  return `M ${p(ro, end)} A ${ro} ${ro} 0 ${large} 0 ${p(ro, a0)} L ${p(ri, a0)} A ${ri} ${ri} 0 ${large} 1 ${p(ri, end)} Z`;
}

const todayLabel = () =>
  new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

/* ---------------------------------- Stage ---------------------------------- */

interface StageProps {
  space: PortfolioSpace;
  period: Period;
  template: Template;
  stageTheme: StageTheme;
  live: boolean;
  blocked: boolean;
  showNames: boolean;
  hovered: string | null;
  onHover: (s: string | null) => void;
  onPickPublic: () => void;
}

const Stage: React.FC<StageProps> = ({ space, period, template, stageTheme, live, blocked, showNames, hovered, onHover, onPickPublic }) => {
  const ret = periodReturn(space, period);
  const months = useMemo(() => monthlyReturns(space), [space]);
  const maxAbs = Math.max(...months.map(Math.abs), 1);
  const categories = new Set(space.holdings.map((h) => h.category)).size;
  const focus = space.holdings.find((h) => h.symbol === hovered);

  let cursor = 0;
  const slices = space.holdings.map((h) => {
    const sweep = (h.weightPct / 100) * 360;
    const path = arcPath(160, 160, 150, 98, cursor + 0.8, cursor + sweep - 0.8);
    cursor += sweep;
    return { ...h, path };
  });

  return (
    <div className={`stage ${stageTheme}`}>
      <div className="stage-top">
        <div>
          <div className="stage-brand">
            <GordiasMark size={22} radius={120} />
            Gordias · Midas
          </div>
          <div className="stage-title">{blocked ? 'Yayın modu açık' : space.name}</div>
          <div className="stage-sub">
            {template === 'ALLOC' ? 'Portföy dağılımı' : 'Aylık getiri özeti'} · {todayLabel()} · yalnızca yüzdeler
          </div>
        </div>
        {!blocked && (
          <div className="stage-return">
            <div className="stage-return-label">{template === 'ALLOC' ? `${PERIOD_LABEL[period]} getiri` : 'Son 12 ay'}</div>
            <div className="stage-return-val" style={{ color: (template === 'ALLOC' ? ret : space.return1Y) >= 0 ? 'var(--st-up)' : 'var(--st-down)' }}>
              {signedPct(template === 'ALLOC' ? ret : space.return1Y, 2)}
            </div>
          </div>
        )}
      </div>

      {blocked ? (
        <div className="stage-private">
          <Lock size={44} strokeWidth={1.5} style={{ width: '4cqw', height: '4cqw', opacity: 0.8 }} />
          <h3>Bu alan gizli</h3>
          <p>“{space.name}” yayında gösterilemez. Yayın modu yalnızca “yayına hazır” etiketli alanları sahneye taşır.</p>
          <button type="button" className="btn btn-primary" onClick={onPickPublic} style={{ marginTop: '1cqw' }}>
            Kanal alanına geç
          </button>
        </div>
      ) : template === 'ALLOC' ? (
        <div className="stage-body">
          <div className="stage-donut">
            <svg viewBox="0 0 320 320" role="img" aria-label="Portföy dağılımı">
              {slices.map((s) => (
                <path
                  key={s.symbol}
                  d={s.path}
                  fill={s.color}
                  opacity={hovered && hovered !== s.symbol ? 0.28 : 1}
                  onMouseEnter={() => onHover(s.symbol)}
                  onMouseLeave={() => onHover(null)}
                  style={{ transition: 'opacity 140ms' }}
                />
              ))}
            </svg>
            <div className="stage-donut-center">
              {focus ? (
                <>
                  <span className="lbl">{showNames ? focus.symbol : focus.category}</span>
                  <span className="val">{pct(focus.weightPct)}</span>
                  <span className="sub" style={{ color: focus.returnPct >= 0 ? 'var(--st-up)' : 'var(--st-down)' }}>
                    {signedPct(focus.returnPct)} getiri
                  </span>
                </>
              ) : (
                <>
                  <span className="lbl">Varlık</span>
                  <span className="val">{space.holdings.length}</span>
                  <span className="sub">{categories} kategori</span>
                </>
              )}
            </div>
          </div>

          <div className="stage-list">
            <div className="stage-list-head">
              <span />
              <span>Varlık</span>
              <span />
              <span>Ağırlık</span>
              <span>Getiri</span>
            </div>
            {space.holdings.map((h) => (
              <div
                key={h.symbol}
                className={`stage-row ${hovered && hovered !== h.symbol ? 'dim' : ''}`}
                onMouseEnter={() => onHover(h.symbol)}
                onMouseLeave={() => onHover(null)}
              >
                <span className="sw" style={{ background: h.color }} />
                <span className="nm">
                  <strong>{showNames ? h.symbol : h.category}</strong>
                  <span>{showNames ? `${h.name} · ${h.category}` : `${h.heldMonths} aydır portföyde`}</span>
                </span>
                <span className="bar">
                  <span style={{ width: `${(h.weightPct / space.holdings[0].weightPct) * 100}%`, background: h.color }} />
                </span>
                <span className="w">{pct(h.weightPct)}</span>
                <span className="r" style={{ color: h.returnPct >= 0 ? 'var(--st-up)' : 'var(--st-down)' }}>
                  {signedPct(h.returnPct)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="stage-body" style={{ gridTemplateColumns: '1fr' }}>
          <div className="stage-months">
            {months.map((m, i) => (
              <div key={MONTHS[i]} className="stage-month">
                <span className="v" style={{ color: m >= 0 ? 'var(--st-up)' : 'var(--st-down)' }}>
                  {signedPct(m)}
                </span>
                <span
                  className="b"
                  style={{
                    height: `${Math.max(4, (Math.abs(m) / maxAbs) * 78)}%`,
                    background: m >= 0 ? 'var(--st-up)' : 'var(--st-down)',
                    opacity: m >= 0 ? 0.9 : 0.75,
                  }}
                />
                <span className="m">{MONTHS[i]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="stage-foot">
        <span className="stage-live">
          <span style={{ width: '0.6cqw', height: '0.6cqw', borderRadius: '50%', background: live ? '#F76E4F' : 'currentColor' }} />
          {live ? 'CANLI · Yayın modu' : 'Önizleme'}
        </span>
        <span>Tutarlar gizlenmiştir · Yatırım tavsiyesi değildir</span>
        <span>getmidas.com</span>
      </div>
    </div>
  );
};

/* ----------------------------- PNG export (16:9) ----------------------------- */

async function exportStagePng(space: PortfolioSpace, period: Period, template: Template, stageTheme: StageTheme, showNames: boolean) {
  const W = 1920;
  const H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  await document.fonts?.ready;

  const dark = stageTheme === 'dark';
  const C = {
    t1: dark ? '#F7F8FA' : '#16171C',
    t2: dark ? 'rgba(247,248,250,0.62)' : 'rgba(22,23,28,0.62)',
    t3: dark ? 'rgba(247,248,250,0.42)' : 'rgba(22,23,28,0.45)',
    line: dark ? 'rgba(255,255,255,0.08)' : 'rgba(22,23,28,0.08)',
    track: dark ? 'rgba(255,255,255,0.06)' : 'rgba(22,23,28,0.06)',
    up: dark ? '#40E58D' : '#12A15B',
    down: dark ? '#F76E4F' : '#E2512F',
  };
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 1.1);
  if (dark) {
    g.addColorStop(0, '#1A1D3A');
    g.addColorStop(0.55, '#0E0F16');
    g.addColorStop(1, '#0A0B0F');
  } else {
    g.addColorStop(0, '#EDEEFD');
    g.addColorStop(0.55, '#FFFFFF');
    g.addColorStop(1, '#FFFFFF');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const font = (w: number, s: number) => `${w} ${s}px Inter, system-ui, sans-serif`;
  const P = 92;

  // Logo
  try {
    const img = new Image();
    img.src = '/favicon.svg';
    await img.decode();
    ctx.drawImage(img, P, 80, 40, 40);
  } catch {
    /* logo optional */
  }
  ctx.fillStyle = C.t2;
  ctx.font = font(600, 26);
  ctx.fillText('Gordias · Midas', P + 56, 109);

  ctx.fillStyle = C.t1;
  ctx.font = font(600, 64);
  ctx.fillText(space.name, P, 210);
  ctx.fillStyle = C.t2;
  ctx.font = font(400, 25);
  ctx.fillText(`${template === 'ALLOC' ? 'Portföy dağılımı' : 'Aylık getiri özeti'} · ${todayLabel()} · yalnızca yüzdeler`, P, 256);

  const ret = template === 'ALLOC' ? periodReturn(space, period) : space.return1Y;
  ctx.textAlign = 'right';
  ctx.fillStyle = C.t2;
  ctx.font = font(400, 23);
  ctx.fillText(template === 'ALLOC' ? `${PERIOD_LABEL[period]} getiri` : 'Son 12 ay', W - P, 120);
  ctx.fillStyle = ret >= 0 ? C.up : C.down;
  ctx.font = font(600, 78);
  ctx.fillText(signedPct(ret, 2), W - P, 204);
  ctx.textAlign = 'left';

  if (template === 'ALLOC') {
    const cx = P + 300;
    const cy = 620;
    let a = -Math.PI / 2;
    for (const h of space.holdings) {
      const sweep = (h.weightPct / 100) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 285, a + 0.012, a + sweep - 0.012);
      ctx.arc(cx, cy, 186, a + sweep - 0.012, a + 0.012, true);
      ctx.closePath();
      ctx.fillStyle = h.color;
      ctx.fill();
      a += sweep;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = C.t2;
    ctx.font = font(400, 24);
    ctx.fillText('Varlık', cx, cy - 34);
    ctx.fillStyle = C.t1;
    ctx.font = font(600, 72);
    ctx.fillText(String(space.holdings.length), cx, cy + 34);
    ctx.fillStyle = C.t3;
    ctx.font = font(400, 21);
    ctx.fillText(`${new Set(space.holdings.map((h) => h.category)).size} kategori`, cx, cy + 72);
    ctx.textAlign = 'left';

    const x0 = 860;
    const x1 = W - P;
    let y = 380;
    ctx.fillStyle = C.t3;
    ctx.font = font(500, 20);
    ctx.fillText('Varlık', x0 + 44, y);
    ctx.textAlign = 'right';
    ctx.fillText('Ağırlık', x1 - 170, y);
    ctx.fillText('Getiri', x1, y);
    ctx.textAlign = 'left';
    y += 22;
    const rowH = Math.min(96, 520 / space.holdings.length);
    const maxW = space.holdings[0].weightPct;
    for (const h of space.holdings) {
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      const mid = y + rowH / 2;
      ctx.fillStyle = h.color;
      ctx.beginPath();
      ctx.roundRect(x0, mid - 12, 24, 24, 6);
      ctx.fill();
      ctx.fillStyle = C.t1;
      ctx.font = font(600, 30);
      ctx.fillText(showNames ? h.symbol : h.category, x0 + 44, mid + 2);
      ctx.fillStyle = C.t3;
      ctx.font = font(400, 19);
      ctx.fillText(showNames ? h.category : `${h.heldMonths} aydır portföyde`, x0 + 44, mid + 28);
      // bar
      const bx = x0 + 400;
      const bw = 300;
      ctx.fillStyle = C.track;
      ctx.beginPath();
      ctx.roundRect(bx, mid - 5, bw, 10, 5);
      ctx.fill();
      ctx.fillStyle = h.color;
      ctx.beginPath();
      ctx.roundRect(bx, mid - 5, (h.weightPct / maxW) * bw, 10, 5);
      ctx.fill();
      ctx.textAlign = 'right';
      ctx.fillStyle = C.t1;
      ctx.font = font(600, 30);
      ctx.fillText(pct(h.weightPct), x1 - 170, mid + 10);
      ctx.fillStyle = h.returnPct >= 0 ? C.up : C.down;
      ctx.font = font(500, 28);
      ctx.fillText(signedPct(h.returnPct), x1, mid + 10);
      ctx.textAlign = 'left';
      y += rowH;
    }
  } else {
    const months = monthlyReturns(space);
    const maxAbs = Math.max(...months.map(Math.abs), 1);
    const top = 360;
    const bottom = 900;
    const colW = (W - P * 2) / 12;
    months.forEach((m, i) => {
      const h = Math.max(10, (Math.abs(m) / maxAbs) * (bottom - top - 90));
      const x = P + i * colW + colW * 0.18;
      const w = colW * 0.64;
      ctx.fillStyle = m >= 0 ? C.up : C.down;
      ctx.globalAlpha = m >= 0 ? 0.9 : 0.75;
      ctx.beginPath();
      ctx.roundRect(x, bottom - h, w, h, [10, 10, 4, 4]);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.textAlign = 'center';
      ctx.font = font(600, 22);
      ctx.fillText(signedPct(m), x + w / 2, bottom - h - 14);
      ctx.fillStyle = C.t3;
      ctx.font = font(400, 20);
      ctx.fillText(MONTHS[i], x + w / 2, bottom + 34);
      ctx.textAlign = 'left';
    });
  }

  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(P, H - 92);
  ctx.lineTo(W - P, H - 92);
  ctx.stroke();
  ctx.fillStyle = C.t3;
  ctx.font = font(400, 20);
  ctx.fillText('Tutarlar gizlenmiştir · Yatırım tavsiyesi değildir', P, H - 50);
  ctx.textAlign = 'right';
  ctx.fillText('getmidas.com', W - P, H - 50);
  ctx.textAlign = 'left';

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = `gordias-${space.id}-${template === 'ALLOC' ? 'dagilim' : 'aylik'}-1920x1080.png`;
  a.click();
}

/* ----------------------------- Verified card modal ----------------------------- */

const DELAYED_TRADES = [
  { symbol: 'NVDA', side: 'Alış', when: '3 ay önce', weight: '+%4,0' },
  { symbol: 'THYAO', side: 'Alış', when: '6 hafta önce', weight: '+%2,5' },
  { symbol: 'AAPL', side: 'Kısmi satış', when: '12 gün önce', weight: '-%1,5' },
];

const VerifiedModal: React.FC<{ space: PortfolioSpace; onClose: () => void }> = ({ space, onClose }) => {
  const { pushToast } = useTrading();
  const [showReturns, setShowReturns] = useState(true);
  const [showHeld, setShowHeld] = useState(true);
  const [showTrades, setShowTrades] = useState(true);
  const [copied, setCopied] = useState(false);
  const code = `MDS-${new Date().getFullYear()}-${String(space.id.length * 1373).padStart(4, '0')}`;
  const stamp = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Doğrulanmış portföy kartı">
      <div className="modal" style={{ maxWidth: 860 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="row" style={{ gap: 10 }}>
            <span className="modal-title">Doğrulanmış portföy kartı</span>
            <PhaseChip phase={3} label="FAZ 3 · SPK uyumu ile" />
          </div>
          <button type="button" className="icon-btn sm" onClick={onClose} aria-label="Kapat">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 280px', gap: 20 }}>
          <div className="vcard">
            <div className="row-between" style={{ position: 'relative', zIndex: 1 }}>
              <span className="row" style={{ gap: 10 }}>
                <GordiasMark size={30} />
                <span className="col">
                  <strong style={{ fontSize: 15 }}>{space.name}</strong>
                  <span style={{ fontSize: 11, color: 'rgba(247,248,250,0.55)' }}>@yagmur.yatirim · Midas yatırımcısı</span>
                </span>
              </span>
              <span className="vcard-badge">
                <BadgeCheck size={13} /> Midas doğruladı
              </span>
            </div>

            <div className="row" style={{ gap: 28, margin: '18px 0 10px', position: 'relative', zIndex: 1 }}>
              <span className="col">
                <span style={{ fontSize: 11, color: 'rgba(247,248,250,0.55)' }}>3 aylık getiri</span>
                <span style={{ fontSize: 28, fontWeight: 600, color: '#40E58D', letterSpacing: '-0.02em' }}>{signedPct(space.return3M, 2)}</span>
              </span>
              <span className="col">
                <span style={{ fontSize: 11, color: 'rgba(247,248,250,0.55)' }}>1 yıllık getiri</span>
                <span style={{ fontSize: 28, fontWeight: 600, color: '#40E58D', letterSpacing: '-0.02em' }}>{signedPct(space.return1Y, 2)}</span>
              </span>
            </div>

            <div style={{ position: 'relative', zIndex: 1 }}>
              {space.holdings.map((h) => (
                <div key={h.symbol} className="vcard-row">
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: h.color }} />
                  <span>
                    <strong>{h.symbol}</strong>{' '}
                    {showHeld && <span style={{ color: 'rgba(247,248,250,0.5)', fontSize: 12 }}>· {h.heldMonths} aydır</span>}
                  </span>
                  <span className="num">
                    {pct(h.weightPct)}
                    {showReturns && (
                      <span style={{ color: h.returnPct >= 0 ? '#40E58D' : '#F76E4F', marginLeft: 10 }}>{signedPct(h.returnPct)}</span>
                    )}
                  </span>
                </div>
              ))}
            </div>

            {showTrades && (
              <div style={{ marginTop: 14, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 11, color: 'rgba(247,248,250,0.55)', marginBottom: 6 }}>
                  Son işlemler · 24 saat gecikmeli
                </div>
                <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                  {DELAYED_TRADES.map((t) => (
                    <span
                      key={t.symbol}
                      style={{ fontSize: 11.5, padding: '4px 9px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', color: 'rgba(247,248,250,0.8)' }}
                    >
                      {t.symbol} {t.side.toLowerCase()} · {t.when} · {t.weight}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div
              className="row-between"
              style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 11, color: 'rgba(247,248,250,0.5)', position: 'relative', zIndex: 1 }}
            >
              <span>
                {stamp} · Doğrulama kodu <span className="mono" style={{ color: '#B9C1FF' }}>{code}</span>
              </span>
              <span>Yatırım tavsiyesi değildir</span>
            </div>
          </div>

          <div className="col" style={{ gap: 14 }}>
            <div className="col" style={{ gap: 4 }}>
              <strong>Ne paylaşılır?</strong>
              <span className="t2" style={{ fontSize: 'var(--fs-12)', lineHeight: 1.5 }}>
                Kart yalnızca yüzdeleri içerir. Tutar, adet ve hesap bilgisi hiçbir koşulda yer almaz. Veriler Midas
                kayıtlarından imzalanır, kullanıcı tarafından düzenlenemez.
              </span>
            </div>
            <div className="col" style={{ gap: 10 }}>
              <ToggleRow on={showReturns} onChange={setShowReturns} label="Varlık getirilerini göster" />
              <ToggleRow on={showHeld} onChange={setShowHeld} label="Elde tutma süresini göster" />
              <ToggleRow on={showTrades} onChange={setShowTrades} label="Gecikmeli işlem geçmişi" />
            </div>
            <div className="card" style={{ padding: 12, fontSize: 'var(--fs-12)' }}>
              <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                <ShieldCheck size={14} className="up" />
                <strong>Neden gecikmeli?</strong>
              </div>
              <span className="t2" style={{ lineHeight: 1.5 }}>
                İşlemler 24 saat sonra görünür; takipçilerin anlık kopyalaması ve piyasa bozucu eylem riski azalır.
              </span>
            </div>
            <div className="col" style={{ gap: 8, marginTop: 'auto' }}>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  navigator.clipboard?.writeText(`https://getmidas.com/v/${code}`).catch(() => {});
                  setCopied(true);
                  pushToast({ type: 'success', title: 'Doğrulama bağlantısı kopyalandı', detail: `getmidas.com/v/${code}` });
                  window.setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Kopyalandı' : 'Doğrulama bağlantısını kopyala'}
              </button>
              <span className="t3" style={{ fontSize: 'var(--fs-11)', textAlign: 'center' }}>
                Bağlantıyı açan herkes kartın Midas kayıtlarıyla eşleştiğini görür.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------- View ---------------------------------- */

export const BroadcastStudioView: React.FC = () => {
  const {
    broadcastMode,
    setBroadcastMode,
    portfolioSpaces,
    activeSpaceId,
    setActiveSpaceId,
    createPortfolioSpace,
    pushToast,
    focusRequest,
  } = useTrading();

  const [period, setPeriod] = useState<Period>('3A');
  const [template, setTemplate] = useState<Template>('ALLOC');
  const [stageTheme, setStageTheme] = useState<StageTheme>('dark');
  const [showNames, setShowNames] = useState(true);
  const [hovered, setHovered] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrivate, setNewPrivate] = useState(false);
  const [verifiedOpen, setVerifiedOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (focusRequest?.target === 'studio-verified:open') setVerifiedOpen(true);
  }, [focusRequest]);

  useEffect(() => {
    if (focusRequest?.target === 'studio-broadcast' && !broadcastMode) {
      const t = window.setTimeout(() => setBroadcastMode(true), 700);
      return () => window.clearTimeout(t);
    }
  }, [focusRequest, broadcastMode, setBroadcastMode]);

  const space = portfolioSpaces.find((s) => s.id === activeSpaceId) ?? portfolioSpaces[0];
  const blocked = broadcastMode && space.visibility === 'PRIVATE';
  const firstPublic = portfolioSpaces.find((s) => s.visibility === 'PUBLIC_READY');

  const doExport = async () => {
    if (blocked) return;
    setExporting(true);
    try {
      await exportStagePng(space, period, template, stageTheme, showNames);
      pushToast({ type: 'success', title: 'PNG hazır · 1920×1080', detail: `${space.name} · ${template === 'ALLOC' ? 'dağılım' : 'aylık özet'} indirildi.` });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="studio">
      <aside className="studio-side">
        <div className="side-section" data-tour="studio-spaces">
          <div className="side-title">
            <span>Portföy alanları</span>
            <PhaseChip phase={2} />
          </div>
          <div className="col" style={{ gap: 4 }}>
            {portfolioSpaces.map((s, i) => {
              const isPrivate = s.visibility === 'PRIVATE';
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`space-item ${s.id === space.id ? 'active' : ''}`}
                  onClick={() => setActiveSpaceId(s.id)}
                >
                  <span
                    className="space-icon"
                    style={{
                      background: isPrivate ? 'var(--bg-panel-3)' : `color-mix(in srgb, var(--viz-${(i % 3) + 1}) 18%, transparent)`,
                      color: isPrivate ? 'var(--text-3)' : `var(--viz-${(i % 3) + 1})`,
                    }}
                  >
                    {isPrivate ? <Lock size={14} /> : <Users size={14} />}
                  </span>
                  <span className="space-meta">
                    <span className="space-name">{s.name}</span>
                    <span className="space-desc">
                      {s.holdings.length} varlık · {isPrivate ? 'Gizli · yayına çıkmaz' : 'Yayına hazır'}
                    </span>
                  </span>
                  <span className={`num ${s.return3M >= 0 ? 'up' : 'down'}`} style={{ fontSize: 'var(--fs-12)', fontWeight: 600 }}>
                    {signedPct(s.return3M)}
                  </span>
                </button>
              );
            })}
          </div>
          {adding ? (
            <form
              className="col"
              style={{ gap: 8 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!newName.trim()) return;
                createPortfolioSpace(newName.trim(), newPrivate ? 'PRIVATE' : 'PUBLIC_READY');
                setNewName('');
                setAdding(false);
              }}
            >
              <input className="input sm" placeholder="Alan adı (ör. Temettü)" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
              <ToggleRow on={newPrivate} onChange={setNewPrivate} label="Gizli alan (yayında görünmez)" />
              <div className="row" style={{ gap: 6 }}>
                <button type="submit" className="btn btn-sm btn-primary grow">
                  Oluştur
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setAdding(false)}>
                  Vazgeç
                </button>
              </div>
            </form>
          ) : (
            <button type="button" className="btn btn-sm btn-ghost" style={{ justifyContent: 'flex-start' }} onClick={() => setAdding(true)}>
              <Plus size={14} /> Yeni alan · tek hesapta etiketle
            </button>
          )}
        </div>

        <div className="side-section">
          <div className="side-title">Sahne</div>
          <div className="field">
            <span className="field-label">Şablon</span>
            <div className="seg block">
              <button type="button" className={`seg-item ${template === 'ALLOC' ? 'active' : ''}`} onClick={() => setTemplate('ALLOC')}>
                Dağılım
              </button>
              <button type="button" className={`seg-item ${template === 'MONTHLY' ? 'active' : ''}`} onClick={() => setTemplate('MONTHLY')}>
                Aylık özet
              </button>
            </div>
          </div>
          <div className="field">
            <span className="field-label">Dönem</span>
            <div className="seg block">
              {(['1A', '3A', '1Y'] as Period[]).map((p) => (
                <button key={p} type="button" className={`seg-item ${period === p ? 'active' : ''}`} onClick={() => setPeriod(p)} disabled={template === 'MONTHLY'}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span className="field-label">Sahne teması</span>
            <div className="seg block">
              <button type="button" className={`seg-item ${stageTheme === 'dark' ? 'active' : ''}`} onClick={() => setStageTheme('dark')}>
                Koyu
              </button>
              <button type="button" className={`seg-item ${stageTheme === 'light' ? 'active' : ''}`} onClick={() => setStageTheme('light')}>
                Açık
              </button>
            </div>
          </div>
          <ToggleRow on={showNames} onChange={setShowNames} label="Varlık adlarını göster" />
        </div>

        <div className="side-section">
          <div className="side-title">Yayın modu gizler</div>
          <div className="col" style={{ gap: 8, fontSize: 'var(--fs-12)' }}>
            {[
              'Bakiye, tutar ve adetler (tüm ekranlar)',
              'Hesap numarası ve kişisel bilgiler',
              'Bildirimler ve emir onay pencereleri',
              'Gizli etiketli portföy alanları',
            ].map((t) => (
              <span key={t} className="row" style={{ gap: 8 }}>
                <span className={broadcastMode ? 'up' : 't3'} style={{ display: 'inline-flex' }}>
                  {broadcastMode ? <Check size={14} /> : <EyeOff size={14} />}
                </span>
                <span className={broadcastMode ? 't1' : 't2'}>{t}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="side-section" data-tour="studio-verified">
          <div className="side-title">
            <span>Doğrulanmış kart</span>
            <PhaseChip phase={3} />
          </div>
          <span className="t2" style={{ fontSize: 'var(--fs-12)', lineHeight: 1.5 }}>
            “Kanıtla” yorumlarına tek bağlantıyla yanıt: Midas onaylı, tarihli ve yalnızca yüzdelik kart.
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setVerifiedOpen(true)} disabled={space.visibility === 'PRIVATE'}>
            <BadgeCheck size={14} /> Kartı oluştur
          </button>
        </div>
      </aside>

      <main className="studio-main">
        <div className="studio-toolbar">
          <button
            type="button"
            className={`bc-master ${broadcastMode ? 'on' : ''}`}
            onClick={() => setBroadcastMode(!broadcastMode)}
            aria-pressed={broadcastMode}
            data-tour="studio-broadcast"
          >
            <span className={`switch lg ${broadcastMode ? 'on' : ''}`} aria-hidden="true" />
            <span className="bc-master-text">
              <strong>{broadcastMode ? 'Yayın modu açık' : 'Yayın modu'}</strong>
              <span>{broadcastMode ? 'Tüm tutarlar, hesap bilgisi ve bildirimler gizli' : 'Tek tuşla tutarları ve bildirimleri gizle'}</span>
            </span>
            <PhaseChip phase={1} />
          </button>

          <div className="row" style={{ gap: 8 }}>
            <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
              <Radio size={12} style={{ verticalAlign: -2 }} /> OBS’e tarayıcı kaynağı olarak eklenebilir
            </span>
            <button type="button" className="btn btn-secondary" onClick={doExport} disabled={blocked || exporting}>
              <Download size={14} /> {exporting ? 'Hazırlanıyor…' : 'PNG · 1920×1080'}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setVerifiedOpen(true)} disabled={space.visibility === 'PRIVATE'}>
              <BadgeCheck size={14} /> Doğrulanmış kart
            </button>
          </div>
        </div>

        <div className="stage-wrap">
          <div className={`stage-frame ${broadcastMode ? 'live' : ''}`}>
            <Stage
              space={space}
              period={period}
              template={template}
              stageTheme={stageTheme}
              live={broadcastMode}
              blocked={blocked}
              showNames={showNames}
              hovered={hovered}
              onHover={setHovered}
              onPickPublic={() => firstPublic && setActiveSpaceId(firstPublic.id)}
            />
          </div>
          <div className="stage-meta">
            <span className="row" style={{ gap: 8 }}>
              <Chip tone={space.visibility === 'PRIVATE' ? 'warn' : 'up'} dot>
                {space.visibility === 'PRIVATE' ? 'Gizli alan' : 'Yayına hazır'}
              </Chip>
              16:9 · 1920×1080 · yüzdeler canlı fiyatla güncellenir
            </span>
            <span className="row" style={{ gap: 6 }}>
              <Clock size={12} /> Paylaşılan işlemler 24 saat gecikmeli
            </span>
          </div>
        </div>
      </main>

      {verifiedOpen && <VerifiedModal space={space} onClose={() => setVerifiedOpen(false)} />}
    </div>
  );
};
