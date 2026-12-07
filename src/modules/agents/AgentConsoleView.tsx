import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Download,
  FlaskConical,
  KeyRound,
  Pause,
  Play,
  Plus,
  RotateCw,
  Send,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { Chip, PhaseChip, Switch, SymbolLogo } from '../../components/Primitives';
import { usePrivacy } from '../../hooks/usePrivacy';
import { useTrading } from '../../store/TradingContext';
import type { AgentAuditEntry, AgentCheckStatus, AgentScope, AiAgent, OrderSide } from '../../types/market';
import { formatNumber, formatPrice, parseDecimal } from '../../utils/format';

type Tab = 'CONSOLE' | 'DEV';
type AuditFilter = 'ALL' | 'EXECUTED' | 'BLOCKED' | 'PREVIEW' | 'HUMAN';

const SCOPES: { id: AgentScope; title: string; desc: string }[] = [
  { id: 'READ_ONLY', title: 'Salt okuma', desc: 'Portföy, fiyat ve haber okur. Emir yok.' },
  { id: 'PREPARE_ORDER', title: 'Emir hazırlama', desc: 'Önizleme üretir, gönderimi siz yaparsınız.' },
  { id: 'EXECUTE_ORDER', title: 'Emir gönderme', desc: 'Limitler dahilinde emir iletir.' },
];

const MARKETS = ['BIST 30', 'BIST 100', 'NASDAQ 100', 'Kripto', 'VİOP'];

const ACTION_META: Record<AgentAuditEntry['action'], { label: string; color: string }> = {
  EXECUTED: { label: 'Gerçekleşti', color: 'var(--up)' },
  APPROVED: { label: 'İnsan onayı', color: 'var(--up)' },
  REJECTED: { label: 'Reddedildi', color: 'var(--down)' },
  RISK_BLOCKED: { label: 'Risk engeli', color: 'var(--down)' },
  PREVIEW: { label: 'Önizleme', color: 'var(--accent)' },
  READ: { label: 'Okuma', color: 'var(--text-3)' },
};

const CHECK_ICON: Record<AgentCheckStatus, React.ReactNode> = {
  PASS: <Check size={12} strokeWidth={3} />,
  FAIL: <X size={12} strokeWidth={3} />,
  HOLD: <Smartphone size={11} strokeWidth={2.5} />,
  SKIP: <span style={{ width: 6, height: 2, background: 'currentColor', borderRadius: 2 }} />,
};

const try0 = (v: number) => `₺${formatNumber(v, 0)}`;

/* ------------------------------ Limit input ------------------------------ */
const LimitField: React.FC<{ label: string; hint: string; value: number; onCommit: (v: number) => void }> = ({ label, hint, value, onCommit }) => {
  const [draft, setDraft] = useState(formatNumber(value, 0));
  useEffect(() => setDraft(formatNumber(value, 0)), [value]);
  const commit = () => {
    const v = parseDecimal(draft.replace(/\./g, ''));
    if (v > 0 && v !== value) onCommit(v);
    else setDraft(formatNumber(value, 0));
  };
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      <div className="input-wrap">
        <input
          className="input num"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          aria-label={label}
        />
        <span className="input-affix">₺</span>
      </div>
      <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
        {hint}
      </span>
    </div>
  );
};

/* ------------------------------ Approvals ------------------------------ */
const ApprovalsBanner: React.FC = () => {
  const { pendingApprovals, approveAgentOrder, rejectAgentOrder } = useTrading();
  const privacy = usePrivacy();
  const first = pendingApprovals[0];

  if (pendingApprovals.length === 0) {
    return (
      <div className="card row-between" style={{ padding: '12px 16px' }} data-tour="agents-approvals">
        <span className="row" style={{ gap: 10 }}>
          <span className="check-ico pass">
            <Check size={12} strokeWidth={3} />
          </span>
          <span>
            <strong>Bekleyen onay yok.</strong> <span className="t2">Eşik üstü ajan emirleri burada ve mobil bildirimde görünür.</span>
          </span>
        </span>
        <PhaseChip phase={2} />
      </div>
    );
  }

  return (
    <div className="approvals" data-tour="agents-approvals">
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', alignItems: 'stretch' }}>
        <div>
          <div className="approvals-head">
            <span className="row" style={{ gap: 10 }}>
              <AlertTriangle size={17} className="warn" />
              <strong style={{ fontSize: 'var(--fs-14)' }}>{pendingApprovals.length} emir insan onayı bekliyor</strong>
              <span className="t2" style={{ fontSize: 'var(--fs-12)' }}>
                Eşik üstü emirler siz onaylamadan iletilmez.
              </span>
            </span>
            <Chip tone="warn" dot>
              Mobil bildirim gönderildi
            </Chip>
          </div>
          {pendingApprovals.map((a) => (
            <div key={a.id} className="approval">
              <div style={{ minWidth: 0 }}>
                <div className="approval-title">
                  <SymbolLogo symbol={a.symbol} size="sm" />
                  <strong>
                    {a.symbol} · {privacy.qty(a.quantity)} adet {a.side === 'BUY' ? 'alış' : 'satış'}
                  </strong>
                  <span className="t2 num">@ {formatPrice(a.price, a.currency)}</span>
                  <Chip tone={a.side === 'BUY' ? 'up' : 'down'}>~{privacy.money(a.estimatedTry, 'TRY', 0)}</Chip>
                </div>
                <div className="t2" style={{ fontSize: 'var(--fs-12)', marginTop: 4 }}>
                  “{a.reason}”
                </div>
                <div className="approval-meta">
                  <span>
                    <Bot size={11} style={{ verticalAlign: -1 }} /> {a.agentName}
                  </span>
                  <span>
                    Anahtar <span className="mono">{a.keyPrefix}…</span>
                  </span>
                  <span>
                    Idempotency <span className="mono">{a.idempotencyKey}</span>
                  </span>
                  <span>{a.createdAt}</span>
                </div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => rejectAgentOrder(a.id)}>
                  Reddet
                </button>
                <button type="button" className="btn btn-primary" onClick={() => approveAgentOrder(a.id)}>
                  <Check size={14} /> Onayla ve gönder
                </button>
              </div>
            </div>
          ))}
        </div>
        <div style={{ padding: '14px 18px', borderLeft: '1px solid var(--line)', display: 'grid', placeItems: 'center' }}>
          <div className="phone" aria-label="Mobil onay bildirimi önizlemesi">
            <div className="phone-screen">
              <div className="phone-notch" />
              <div className="phone-time">14:38</div>
              <div className="push">
                <div className="push-head">
                  <span style={{ width: 12, height: 12, borderRadius: 3, background: '#4355F0', display: 'inline-block' }} />
                  MIDAS · şimdi
                </div>
                <strong style={{ display: 'block', fontSize: 10.5 }}>Ajan onayı gerekiyor</strong>
                {first.agentName}: {first.symbol} {privacy.qty(first.quantity)} adet {first.side === 'BUY' ? 'alış' : 'satış'} ·{' '}
                {privacy.money(first.estimatedTry, 'TRY', 0)}
                <div className="push-actions">
                  <span>Reddet</span>
                  <span>Onayla</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------ Test order ------------------------------ */
const TestOrderCard: React.FC<{ agent: AiAgent }> = ({ agent }) => {
  const { assets, runAgentTest, replayAgentTest, lastAgentCheck } = useTrading();
  const [symbol, setSymbol] = useState('NVDA');
  const [side, setSide] = useState<OrderSide>('BUY');
  const [qty, setQty] = useState('5');
  const result = lastAgentCheck && lastAgentCheck.agentId === agent.id ? lastAgentCheck : null;

  const verdict = result
    ? {
        EXECUTED: { cls: 'pass', text: 'Emir iletildi · tüm kontroller geçti', icon: <Check size={15} /> },
        PAPER: { cls: 'paper', text: 'Paper işlem · gerçek emir gönderilmedi', icon: <FlaskConical size={15} /> },
        HELD: { cls: 'hold', text: 'Beklemede · mobil onay istendi', icon: <Smartphone size={15} /> },
        BLOCKED: { cls: 'fail', text: 'Risk katmanı emri engelledi', icon: <X size={15} /> },
        DUPLICATE: { cls: 'fail', text: 'Tekrar eden istek reddedildi · çift emir önlendi', icon: <ShieldCheck size={15} /> },
      }[result.outcome]
    : null;

  return (
    <div className="card">
      <div className="card-head">
        <div className="col">
          <span className="card-title">Emir ön kontrolü</span>
          <span className="card-sub">Ajanın göndereceği emri risk katmanından geçirin</span>
        </div>
        <Chip tone={agent.mode === 'LIVE' ? 'up' : 'accent'} dot>
          {agent.mode === 'LIVE' ? 'Canlı' : 'Paper'}
        </Chip>
      </div>
      <div className="card-body col" style={{ gap: 12 }}>
        <form
          className="row"
          style={{ gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            const q = parseDecimal(qty);
            if (q > 0) runAgentTest(agent.id, { symbol, side, quantity: q });
          }}
        >
          <select className="select" value={symbol} onChange={(e) => setSymbol(e.target.value)} style={{ width: 120 }} aria-label="Sembol">
            {assets.map((a) => (
              <option key={a.symbol} value={a.symbol}>
                {a.symbol}
              </option>
            ))}
          </select>
          <div className="seg">
            <button type="button" className={`seg-item ${side === 'BUY' ? 'active-buy' : ''}`} onClick={() => setSide('BUY')}>
              Al
            </button>
            <button type="button" className={`seg-item ${side === 'SELL' ? 'active-sell' : ''}`} onClick={() => setSide('SELL')}>
              Sat
            </button>
          </div>
          <div className="input-wrap" style={{ width: 110 }}>
            <input className="input num" value={qty} onChange={(e) => setQty(e.target.value)} aria-label="Adet" />
            <span className="input-affix">adet</span>
          </div>
          <button type="submit" className="btn btn-primary grow">
            <Send size={14} /> Ajan olarak gönder
          </button>
        </form>

        {result && verdict ? (
          <div className="checks" key={`${result.idempotencyKey}-${result.timestamp}-${result.replay}`}>
            <div className={`verdict ${verdict.cls}`}>
              {verdict.icon}
              <span className="grow">{verdict.text}</span>
              <span className="mono" style={{ fontSize: 11, fontWeight: 500, opacity: 0.85 }}>
                {result.idempotencyKey}
              </span>
            </div>
            {result.checks.map((c, i) => (
              <div key={c.id} className="check-row" style={{ animationDelay: `${i * 55}ms` }}>
                <span className={`check-ico ${c.status.toLowerCase()}`}>{CHECK_ICON[c.status]}</span>
                <span>
                  <span className="t1" style={{ fontWeight: 500 }}>
                    {c.label}
                  </span>
                  <span className="t3"> · {c.detail}</span>
                </span>
                <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                  {c.status === 'PASS' ? 'Geçti' : c.status === 'FAIL' ? 'Kaldı' : c.status === 'HOLD' ? 'Onay' : 'Atlandı'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="panel-empty" style={{ border: '1px dashed var(--line-strong)', borderRadius: 'var(--r-10)', padding: 18 }}>
            Bir emir gönderin: anahtar, yetki, enstrüman, emir başı ve günlük limit, tekil anahtar ve insan onayı sırayla
            kontrol edilir.
          </div>
        )}

        <div className="row-between" style={{ fontSize: 'var(--fs-12)' }}>
          <span className="t3">Ağ koptu, ajan aynı isteği yeniden denerse?</span>
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => replayAgentTest()} disabled={!result}>
            <RotateCw size={13} /> Aynı isteği tekrar gönder
          </button>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------ Audit log ------------------------------ */
const AuditLog: React.FC = () => {
  const { auditLogs } = useTrading();
  const [filter, setFilter] = useState<AuditFilter>('ALL');
  const [freshId, setFreshId] = useState<string | null>(null);
  const latest = auditLogs[0]?.id;

  useEffect(() => {
    if (!latest) return;
    setFreshId(latest);
    const t = window.setTimeout(() => setFreshId(null), 1700);
    return () => window.clearTimeout(t);
  }, [latest]);

  const list = useMemo(
    () =>
      auditLogs.filter((l) => {
        if (filter === 'ALL') return true;
        if (filter === 'EXECUTED') return l.action === 'EXECUTED';
        if (filter === 'BLOCKED') return l.action === 'RISK_BLOCKED' || l.action === 'REJECTED';
        if (filter === 'PREVIEW') return l.action === 'PREVIEW' || l.action === 'READ';
        return l.action === 'APPROVED' || l.action === 'REJECTED';
      }),
    [auditLogs, filter]
  );

  const exportCsv = () => {
    const head = ['zaman', 'ajan', 'anahtar', 'idempotency_key', 'islem', 'sembol', 'ozet', 'gerekce'];
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = auditLogs.map((l) =>
      [l.timestamp, l.agentName, l.keyPrefix, l.idempotencyKey, l.action, l.symbol ?? '', l.summary, l.reasoning].map(esc).join(',')
    );
    const blob = new Blob([`﻿${[head.join(','), ...rows].join('\n')}`], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gordias-denetim-kaydi.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const FILTERS: { id: AuditFilter; label: string }[] = [
    { id: 'ALL', label: 'Tümü' },
    { id: 'EXECUTED', label: 'Emir' },
    { id: 'BLOCKED', label: 'Engel' },
    { id: 'HUMAN', label: 'Onay' },
    { id: 'PREVIEW', label: 'Önizleme' },
  ];

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 300px)', minHeight: 520 }} data-tour="agents-audit">
      <div className="card-head">
        <div className="col">
          <span className="card-title row" style={{ gap: 8 }}>
            <span className="live-dot" /> Denetim kaydı
          </span>
          <span className="card-sub">Ajan · anahtar · gerekçe · tekil anahtar</span>
        </div>
        <button type="button" className="btn btn-sm btn-ghost" onClick={exportCsv} title="CSV olarak indir">
          <Download size={13} /> CSV
        </button>
      </div>
      <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--line)' }}>
        <div className="ptabs">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={`ptab ${filter === f.id ? 'active' : ''}`} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="scroll-y" style={{ flex: 1 }}>
        {list.length === 0 && <div className="panel-empty">Bu filtrede kayıt yok.</div>}
        {list.map((l) => {
          const meta = ACTION_META[l.action];
          return (
            <div key={l.id} className={`audit-item ${l.id === freshId ? 'fresh' : ''}`}>
              <span className="audit-rail" style={{ color: meta.color }} />
              <div style={{ minWidth: 0 }}>
                <div className="row-between">
                  <span className="row" style={{ gap: 6 }}>
                    <strong style={{ color: meta.color, fontSize: 'var(--fs-11)', letterSpacing: '0.02em' }}>{meta.label.toUpperCase()}</strong>
                    <span className="t3">· {l.agentName}</span>
                  </span>
                  <span className="t3 num" style={{ fontSize: 'var(--fs-11)' }}>
                    {l.timestamp}
                  </span>
                </div>
                <div className="audit-summary">{l.summary}</div>
                <div className="audit-reason">{l.reasoning}</div>
                <div className="audit-keys">
                  <span className="row" style={{ gap: 4 }}>
                    <KeyRound size={11} />
                    <span className="mono" style={{ fontSize: 11 }}>
                      {l.keyPrefix}
                    </span>
                  </span>
                  <span className="mono" style={{ fontSize: 11 }}>
                    {l.idempotencyKey}
                  </span>
                  <span className="mono" style={{ fontSize: 11 }}>
                    {l.id}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------ Developer tab ------------------------------ */
const TOOLS = [
  { name: 'get_portfolio', desc: 'Pozisyonlar, nakit ve getiriler', scope: 'READ_ONLY' as AgentScope },
  { name: 'get_quote', desc: 'Anlık fiyat, derinlik ve AKD', scope: 'READ_ONLY' as AgentScope },
  { name: 'search_news', desc: 'KAP ve Midas Kulakları akışı', scope: 'READ_ONLY' as AgentScope },
  { name: 'preview_order', desc: 'Komisyon ve limit kontrolü ile önizleme', scope: 'PREPARE_ORDER' as AgentScope },
  { name: 'place_order', desc: 'Idempotency-Key zorunlu emir iletimi', scope: 'EXECUTE_ORDER' as AgentScope },
  { name: 'cancel_order', desc: 'Bekleyen emri iptal', scope: 'EXECUTE_ORDER' as AgentScope },
];

const SCOPE_LABEL: Record<AgentScope, string> = { READ_ONLY: 'salt okuma', PREPARE_ORDER: 'hazırlama', EXECUTE_ORDER: 'gönderme' };

const DeveloperTab: React.FC<{ agent: AiAgent }> = ({ agent }) => {
  const [tool, setTool] = useState('place_order');
  return (
    <div className="grid-2" data-tour="agents:developer">
      <div className="col" style={{ gap: 16 }}>
        <div className="card">
          <div className="card-head">
            <div className="col">
              <span className="card-title">Resmi uzak MCP sunucusu</span>
              <span className="card-sub">Şifre paylaşmadan, ekran otomasyonu olmadan bağlanın</span>
            </div>
            <PhaseChip phase={2} />
          </div>
          <div className="card-body">
            {[
              ['Uygulama kaydı', 'Midas geliştirici portalında ajanınızı kaydedin; her ajan ayrı istemci kimliği alır.'],
              ['OAuth 2.0 + PKCE onayı', 'Midas uygulamasında yetki kapsamını seçip onaylarsınız. Şifreniz ajanla paylaşılmaz.'],
              ['Kapsamlı anahtar', `Ajan yalnızca seçtiğiniz kapsamla çalışır (${SCOPE_LABEL[agent.scope]}). İstediğiniz an iptal edin.`],
              ['Önce test ortamı', 'mds_test_ anahtarlarıyla sanal piyasada deneyin, sonra paper ve canlıya geçin.'],
            ].map(([t, d], i) => (
              <div key={t} className="step">
                <span className="step-num">{i + 1}</span>
                <span className="col" style={{ gap: 2 }}>
                  <strong>{t}</strong>
                  <span className="t2" style={{ fontSize: 'var(--fs-12)', lineHeight: 1.5 }}>
                    {d}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <span className="card-title">MCP istemci yapılandırması</span>
            <span className="chip">claude_desktop_config.json</span>
          </div>
          <div className="card-body">
            <pre className="code">
              {'{\n  '}
              <span className="k">"mcpServers"</span>
              {': {\n    '}
              <span className="k">"midas"</span>
              {': {\n      '}
              <span className="k">"url"</span>: <span className="s">"https://mcp.getmidas.com/v1/sse"</span>
              {',\n      '}
              <span className="k">"auth"</span>: <span className="s">"oauth"</span>
              {',\n      '}
              <span className="k">"scope"</span>: <span className="s">"{agent.scope.toLowerCase()}"</span>
              {',\n      '}
              <span className="k">"environment"</span>: <span className="s">"{agent.mode === 'LIVE' ? 'live' : 'paper'}"</span>
              {'\n    }\n  }\n}'}
            </pre>
          </div>
        </div>
      </div>

      <div className="col" style={{ gap: 16 }}>
        <div className="card">
          <div className="card-head">
            <div className="col">
              <span className="card-title">Araçlar</span>
              <span className="card-sub">Her araç bir yetki kapsamına bağlı</span>
            </div>
          </div>
          <div className="card-body col" style={{ gap: 6 }}>
            {TOOLS.map((t) => {
              const allowed = SCOPES.findIndex((s) => s.id === agent.scope) >= SCOPES.findIndex((s) => s.id === t.scope);
              return (
                <button key={t.name} type="button" className={`tool-item ${tool === t.name ? 'active' : ''}`} onClick={() => setTool(t.name)}>
                  <span className="mono strong" style={{ fontSize: 12 }}>
                    {t.name}
                  </span>
                  <span className="t2 grow" style={{ fontSize: 'var(--fs-12)' }}>
                    {t.desc}
                  </span>
                  <Chip tone={allowed ? 'up' : 'neutral'}>{allowed ? 'izinli' : SCOPE_LABEL[t.scope]}</Chip>
                </button>
              );
            })}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <span className="card-title">Örnek · Python</span>
            <span className="chip">pip install midas-mcp</span>
          </div>
          <div className="card-body">
            <pre className="code">
              <span className="k">from</span> midas_mcp <span className="k">import</span> Client{'\n'}
              <span className="k">import</span> uuid{'\n\n'}
              client = Client.from_oauth(<span className="s">"{agent.keyPrefix}…"</span>){'\n\n'}
              <span className="c"># Aynı anahtarla tekrar gelen istek ikinci kez işlenmez</span>
              {'\n'}order = client.{tool === 'preview_order' ? 'preview_order' : 'place_order'}({'\n'}
              {'    '}symbol=<span className="s">"THYAO"</span>, side=<span className="s">"BUY"</span>, quantity=<span className="n">50</span>,{'\n'}
              {'    '}order_type=<span className="s">"LIMIT"</span>, limit_price=<span className="n">312.5</span>,{'\n'}
              {'    '}idempotency_key=<span className="k">str</span>(uuid.uuid4()),{'\n'}
              {'    '}reasoning=<span className="s">"EMA14 üzeri kırılım, hacim +%34"</span>,{'\n'}
              ){'\n'}
              <span className="k">print</span>(order.status)  <span className="c"># EXECUTED | HELD_FOR_APPROVAL | BLOCKED</span>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------- View ---------------------------------- */
export const AgentConsoleView: React.FC = () => {
  const { agents, updateAgent, createAgent, focusRequest, pushToast } = useTrading();
  const privacy = usePrivacy();
  const [tab, setTab] = useState<Tab>('CONSOLE');
  const [selectedId, setSelectedId] = useState(agents[0]?.id ?? '');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newClient, setNewClient] = useState('Claude MCP · Remote SSE');

  useEffect(() => {
    if (!focusRequest || focusRequest.view !== 'agents') return;
    setTab(focusRequest.target === 'agents:developer' ? 'DEV' : 'CONSOLE');
  }, [focusRequest]);

  const agent = agents.find((a) => a.id === selectedId) ?? agents[0];
  if (!agent) return null;

  const usedPct = Math.min(100, (agent.dailyUsedTry / agent.dailyLimitTry) * 100);

  return (
    <div className="page">
      <div className="page-inner col" style={{ gap: 16 }}>
        <ApprovalsBanner />

        <div className="utabs" style={{ padding: 0 }}>
          <button type="button" className={`utab ${tab === 'CONSOLE' ? 'active' : ''}`} onClick={() => setTab('CONSOLE')}>
            Ajanlar & güvenlik
          </button>
          <button type="button" className={`utab ${tab === 'DEV' ? 'active' : ''}`} onClick={() => setTab('DEV')}>
            Geliştirici · MCP
          </button>
        </div>

        {tab === 'DEV' ? (
          <DeveloperTab agent={agent} />
        ) : (
          <div className="agents-grid">
            {/* Agents list */}
            <div className="card">
              <div className="card-head">
                <div className="col">
                  <span className="card-title">Bağlı ajanlar</span>
                  <span className="card-sub">{agents.filter((a) => a.status === 'ACTIVE').length} etkin · her biri ayrı anahtar</span>
                </div>
                <button type="button" className="icon-btn sm" onClick={() => setAdding((v) => !v)} aria-label="Ajan bağla" title="Ajan bağla">
                  <Plus size={16} />
                </button>
              </div>
              {adding && (
                <form
                  className="col"
                  style={{ gap: 8, padding: 12, borderBottom: '1px solid var(--line)' }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newName.trim()) return;
                    createAgent(newName, newClient, 'READ_ONLY');
                    setNewName('');
                    setAdding(false);
                  }}
                >
                  <input className="input sm" placeholder="Ajan adı" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
                  <select className="select sm" value={newClient} onChange={(e) => setNewClient(e.target.value)}>
                    <option>Claude MCP · Remote SSE</option>
                    <option>Python SDK · OAuth 2.0</option>
                    <option>OpenAI Agents · MCP</option>
                    <option>n8n · Webhook</option>
                  </select>
                  <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                    Yeni ajanlar salt okuma + paper modunda başlar.
                  </span>
                  <button type="submit" className="btn btn-sm btn-primary">
                    OAuth ile bağla
                  </button>
                </form>
              )}
              <div>
                {agents.map((a) => (
                  <button key={a.id} type="button" className={`agent-item ${a.id === agent.id ? 'active' : ''}`} onClick={() => setSelectedId(a.id)}>
                    <span className="agent-avatar">
                      <Bot size={17} />
                      <span className={`status ${a.status === 'PAUSED' ? 'paused' : ''}`} />
                    </span>
                    <span className="col grow" style={{ minWidth: 0, gap: 2 }}>
                      <strong className="ellipsis">{a.name}</strong>
                      <span className="t3 ellipsis" style={{ fontSize: 'var(--fs-11)' }}>
                        {a.client}
                      </span>
                      <span className="row" style={{ gap: 4, marginTop: 4 }}>
                        <Chip tone={a.mode === 'LIVE' ? 'up' : 'accent'}>{a.mode === 'LIVE' ? 'Canlı' : 'Paper'}</Chip>
                        <Chip>{SCOPES.find((s) => s.id === a.scope)?.title}</Chip>
                      </span>
                    </span>
                    <span className="t3" style={{ fontSize: 'var(--fs-11)', whiteSpace: 'nowrap' }}>
                      {a.lastActive}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Guardrails */}
            <div className="col" style={{ gap: 16, minWidth: 0 }}>
              <div className="card" data-tour="agents-guardrails">
                <div className="card-head">
                  <div className="row" style={{ gap: 12, minWidth: 0 }}>
                    <span className="agent-avatar" style={{ width: 40, height: 40 }}>
                      <Bot size={19} />
                    </span>
                    <span className="col" style={{ minWidth: 0 }}>
                      <span className="card-title ellipsis">{agent.name}</span>
                      <span className="card-sub row" style={{ gap: 6 }}>
                        <KeyRound size={11} />
                        <span className="mono">{agent.keyPrefix}••••••••</span> · {agent.client}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${agent.status === 'ACTIVE' ? 'btn-danger-ghost' : 'btn-secondary'}`}
                    onClick={() => {
                      const next = agent.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
                      updateAgent(agent.id, { status: next });
                      pushToast({
                        type: next === 'PAUSED' ? 'info' : 'success',
                        title: next === 'PAUSED' ? 'Ajan durduruldu' : 'Ajan yeniden etkin',
                        detail: `${agent.name} · anahtar ${next === 'PAUSED' ? 'askıya alındı' : 'yeniden açıldı'}`,
                      });
                    }}
                  >
                    {agent.status === 'ACTIVE' ? <Pause size={13} /> : <Play size={13} />}
                    {agent.status === 'ACTIVE' ? 'Acil durdur' : 'Etkinleştir'}
                  </button>
                </div>

                <div className="card-body col" style={{ gap: 18 }}>
                  <div className="col" style={{ gap: 8 }}>
                    <span className="field-label">Yetki kapsamı</span>
                    <div className="row" style={{ gap: 8, alignItems: 'stretch' }}>
                      {SCOPES.map((s) => (
                        <button key={s.id} type="button" className={`scope-opt ${agent.scope === s.id ? 'active' : ''}`} onClick={() => updateAgent(agent.id, { scope: s.id })}>
                          <strong>{s.title}</strong>
                          <span>{s.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="col" style={{ gap: 8 }}>
                    <span className="field-label">Çalışma modu</span>
                    <div className="mode-card">
                      <button type="button" className={`mode-opt ${agent.mode === 'PAPER' ? 'active' : ''}`} onClick={() => updateAgent(agent.id, { mode: 'PAPER' })}>
                        <span className="radio" />
                        <span className="col" style={{ gap: 2 }}>
                          <strong>Paper trading</strong>
                          <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                            Sanal bakiye, gerçek fiyat. Emir piyasaya gitmez.
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`mode-opt live ${agent.mode === 'LIVE' ? 'active' : ''}`}
                        onClick={() => updateAgent(agent.id, { mode: 'LIVE' })}
                      >
                        <span className="radio" />
                        <span className="col" style={{ gap: 2 }}>
                          <strong className="row" style={{ gap: 6 }}>
                            Canlı <PhaseChip phase={3} />
                          </strong>
                          <span className="t3" style={{ fontSize: 'var(--fs-11)' }}>
                            Limitler ve onay eşiği dahilinde gerçek emir.
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 12 }}>
                    <LimitField label="Emir başı azami" hint="Tek emir bu tutarı aşamaz" value={agent.maxOrderAmountTry} onCommit={(v) => updateAgent(agent.id, { maxOrderAmountTry: v })} />
                    <LimitField label="Günlük toplam" hint="Gün içi tüm emirlerin toplamı" value={agent.dailyLimitTry} onCommit={(v) => updateAgent(agent.id, { dailyLimitTry: v })} />
                    <LimitField label="İnsan onayı eşiği" hint="Üstü mobil onaya düşer" value={agent.humanApprovalThresholdTry} onCommit={(v) => updateAgent(agent.id, { humanApprovalThresholdTry: v })} />
                  </div>

                  <div className="col" style={{ gap: 6 }}>
                    <div className="row-between" style={{ fontSize: 'var(--fs-12)' }}>
                      <span className="t2">Bugün kullanılan</span>
                      <span className="num">
                        <strong>{privacy.hidden ? privacy.money(agent.dailyUsedTry, 'TRY', 0) : try0(agent.dailyUsedTry)}</strong>
                        <span className="t3"> / {try0(agent.dailyLimitTry)} · %{formatNumber(usedPct, 0)}</span>
                      </span>
                    </div>
                    <div className="meter">
                      <span style={{ width: `${usedPct}%`, background: usedPct > 80 ? 'var(--down)' : usedPct > 55 ? 'var(--warn)' : 'var(--accent)' }} />
                    </div>
                  </div>

                  <div className="col" style={{ gap: 8 }}>
                    <span className="field-label">İzin verilen enstrümanlar</span>
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                      {MARKETS.map((m) => {
                        const on = agent.allowedMarkets.includes(m);
                        return (
                          <button
                            key={m}
                            type="button"
                            className={`check-chip ${on ? 'on' : ''}`}
                            onClick={() =>
                              updateAgent(agent.id, {
                                allowedMarkets: on ? agent.allowedMarkets.filter((x) => x !== m) : [...agent.allowedMarkets, m],
                              })
                            }
                          >
                            {on && <Check size={12} strokeWidth={3} />}
                            {m}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="row-between" style={{ paddingTop: 14, borderTop: '1px solid var(--line)' }}>
                    <span className="col" style={{ gap: 2 }}>
                      <strong style={{ fontSize: 'var(--fs-13)' }}>Idempotency-Key zorunlu</strong>
                      <span className="t3" style={{ fontSize: 'var(--fs-12)' }}>
                        Bağlantı kopup ajan aynı isteği yinelediğinde emir ikinci kez iletilmez.
                      </span>
                    </span>
                    <Switch on={agent.requireIdempotencyKey} onChange={(v) => updateAgent(agent.id, { requireIdempotencyKey: v })} label="" />
                  </div>
                </div>
              </div>

              <TestOrderCard agent={agent} />
            </div>

            <AuditLog />
          </div>
        )}
      </div>
    </div>
  );
};
