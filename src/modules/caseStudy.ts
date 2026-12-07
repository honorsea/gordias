import type { AppViewId } from '../types/market';
import type { PersonaId } from './registry';

/**
 * Case-study map (Gordias Vaka Çalışması): persona → problem → web feature → where it lives.
 * Drives the "Vaka turu" drawer so every targeted feature can be shown in one click.
 */

export interface CaseProblem {
  id: string;
  quote: string;
  feature: string;
  detail: string;
  phase: 1 | 2 | 3;
  view: AppViewId;
  target: string;
  evidence?: string;
}

export interface CasePersona {
  id: PersonaId;
  name: string;
  role: string;
  summary: string;
  color: string;
  view: AppViewId;
  product: string;
  problems: CaseProblem[];
}

export const CASE_PERSONAS: CasePersona[] = [
  {
    id: 'selim',
    name: 'Selim',
    role: 'Pro kullanıcı · 33',
    summary: 'SPK Düzey 3 · ~3,5 Mn ₺ portföy · haftada 15–30 işlem',
    color: '#5B6BEE',
    view: 'terminal',
    product: 'Gordias Çalışma Alanı',
    problems: [
      {
        id: 's1',
        quote: '“Bilanço haftasında 10 hisseyi, VİOP pozisyonumu ve grafiği aynı anda görmem gerekiyor.”',
        feature: 'Çoklu panel çalışma alanı',
        detail: 'Isı haritası izleme listesi, grafik, derinlik ve emir aynı ekranda; boyutlandırılabilir, sürükle-bırak, kaydedilebilir düzen.',
        phase: 1,
        view: 'terminal',
        target: 'terminal-grid',
        evidence: 'Google Play · 62 faydalı oy',
      },
      {
        id: 's2',
        quote: '“Grafik için başka programa, karşılaştırma için Excel’e, notlarım için deftere gidiyorum.”',
        feature: 'Gelişmiş analiz paneli',
        detail: 'İndikatörler, seviye çizimi, grafikten emir, şirket karşılaştırma tablosu ve şirket notları.',
        phase: 2,
        view: 'terminal',
        target: 'dock:compare',
        evidence: 'Google Play · 17 + 14 faydalı oy',
      },
      {
        id: 's3',
        quote: '“Spot, VİOP ve opsiyon pozisyonlarım ayrı ayrı görünüyor. Sonradan stop eklemek de zor.”',
        feature: 'Birleşik risk paneli',
        detail: 'Spot + VİOP + opsiyon net maruziyet, VaR, teminat; açık pozisyona TP/SL ve sınırsız alarm.',
        phase: 2,
        view: 'terminal',
        target: 'dock:risk',
      },
    ],
  },
  {
    id: 'yagmur',
    name: 'Yağmur',
    role: 'İçerik üreticisi · 27',
    summary: 'YouTube · haftada 2 video · ayda 1 canlı yayın',
    color: '#2FC4A0',
    view: 'studio',
    product: 'Gordias Yayın Stüdyosu',
    problems: [
      {
        id: 'y1',
        quote: '“Takipçilerime göstermek için ayrı bir portföy tutuyorum ama uygulamada her şey tek listede.”',
        feature: 'Etiketli portföy alanları',
        detail: 'Tek hesap üzerinde Kanal, Kişisel, Uzun vade alanları; her birinin kendi dağılımı ve getirisi.',
        phase: 2,
        view: 'studio',
        target: 'studio-spaces',
        evidence: 'Google Play · 27 faydalı oy',
      },
      {
        id: 'y2',
        quote: '“Canlı yayında bildirim düştü ve bakiyem göründü.”',
        feature: 'Yayın modu + 16:9 sahne',
        detail: 'Tek tuşla tüm tutarları, hesap bilgilerini ve bildirimleri gizler; yüzde + pasta grafik; 1920×1080 PNG.',
        phase: 1,
        view: 'studio',
        target: 'studio-broadcast',
        evidence: 'Google Play · 153 faydalı oy (en yüksek)',
      },
      {
        id: 'y3',
        quote: '“Bu hisseyi üç ay önce aldım dediğimde yorumlara ‘kanıtla’ yazılıyor.”',
        feature: 'Doğrulanmış portföy kartı',
        detail: 'Midas onaylı, tarihli, yalnızca yüzde içeren kart; işlemler gecikmeli; “yatırım tavsiyesi değildir”.',
        phase: 3,
        view: 'studio',
        target: 'studio-verified',
      },
    ],
  },
  {
    id: 'onur',
    name: 'Onur',
    role: 'Yapay zekâ ile işlem · 31',
    summary: 'Python & API · kural tabanlı stratejiler',
    color: '#F2B53A',
    view: 'agents',
    product: 'Gordias Ajan Konsolu',
    problems: [
      {
        id: 'o1',
        quote: '“Ajanımın erişmesi için şifremi paylaşmak ya da ekranı otomatikleştirmek zorunda kalıyorum.”',
        feature: 'Resmi MCP + OAuth bağlantısı',
        detail: 'Uzak MCP sunucusu, ajan başına anahtar ve yetki kapsamı, dokümantasyon ve test ortamı.',
        phase: 2,
        view: 'agents',
        target: 'agents:developer',
      },
      {
        id: 'o2',
        quote: '“Ajan yanlış bir sinyale tepki verirse tek seferde büyük bir emir girebilir.”',
        feature: 'Güvenlik katmanı',
        detail: 'Emir başı / günlük limit, enstrüman listesi, paper trading, ön kontrol ve eşik üstü mobil onay.',
        phase: 2,
        view: 'agents',
        target: 'agents-guardrails',
      },
      {
        id: 'o3',
        quote: '“Neden verdiğini, hangi anahtarla verdiğini göremiyorum. Aynı emrin iki kez gitmesinden endişeliyim.”',
        feature: 'Denetim kaydı + tekil emir anahtarı',
        detail: 'Her emrin ajanı, anahtarı ve gerekçesi; Idempotency-Key ile tekrar eden emir engeli.',
        phase: 2,
        view: 'agents',
        target: 'agents-audit',
      },
    ],
  },
];

export const PERSONA_BY_ID: Record<PersonaId, CasePersona> = Object.fromEntries(
  CASE_PERSONAS.map((p) => [p.id, p])
) as Record<PersonaId, CasePersona>;
