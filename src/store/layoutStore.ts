import { useSyncExternalStore } from 'react';
import type { WorkspaceModuleId } from '../types/market';

/**
 * Per-workspace terminal layout: panel sizes (drag-resizable gutters) and slot
 * assignment (drag & drop modules between slots). Persisted on "Düzeni kaydet".
 */

export type SlotId = 'left' | 'center' | 'center2' | 'rightTop' | 'rightBottom';

export interface LayoutSizes {
  left: number;
  right: number;
  bottom: number;
}

export type SlotMap = Record<SlotId, WorkspaceModuleId>;

interface LayoutState {
  sizes: Record<string, LayoutSizes>;
  slots: Record<string, SlotMap>;
  savedAt: Record<string, string>;
  dirty: Record<string, boolean>;
}

const STORAGE_KEY = 'gordias-layout-v2';

export const DEFAULT_SIZES: LayoutSizes = { left: 300, right: 320, bottom: 232 };
export const DEFAULT_SLOTS: SlotMap = {
  left: 'watchlist',
  center: 'chart',
  center2: 'chartSecondary',
  rightTop: 'orderTicket',
  rightBottom: 'depth',
};

export const LIMITS = {
  left: [220, 460],
  right: [270, 460],
  bottom: [150, 440],
} as const;

function load(): LayoutState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LayoutState>;
      return {
        sizes: parsed.sizes ?? {},
        slots: parsed.slots ?? {},
        savedAt: parsed.savedAt ?? {},
        dirty: {},
      };
    }
  } catch {
    // storage unavailable
  }
  return { sizes: {}, slots: {}, savedAt: {}, dirty: {} };
}

let state: LayoutState = typeof window !== 'undefined' ? load() : { sizes: {}, slots: {}, savedAt: {}, dirty: {} };
const listeners = new Set<() => void>();

function emit(next: LayoutState) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const clamp = (v: number, [min, max]: readonly [number, number]) => Math.min(max, Math.max(min, v));

export const layoutActions = {
  getSizes(ws: string): LayoutSizes {
    return state.sizes[ws] ?? DEFAULT_SIZES;
  },
  getSlots(ws: string): SlotMap {
    return state.slots[ws] ?? DEFAULT_SLOTS;
  },
  setSize(ws: string, key: keyof LayoutSizes, value: number) {
    const current = state.sizes[ws] ?? DEFAULT_SIZES;
    const nextVal = Math.round(clamp(value, LIMITS[key]));
    if (current[key] === nextVal) return;
    emit({
      ...state,
      sizes: { ...state.sizes, [ws]: { ...current, [key]: nextVal } },
      dirty: { ...state.dirty, [ws]: true },
    });
  },
  resetSize(ws: string, key: keyof LayoutSizes) {
    const current = state.sizes[ws] ?? DEFAULT_SIZES;
    emit({
      ...state,
      sizes: { ...state.sizes, [ws]: { ...current, [key]: DEFAULT_SIZES[key] } },
      dirty: { ...state.dirty, [ws]: true },
    });
  },
  swapModules(ws: string, a: WorkspaceModuleId, b: WorkspaceModuleId) {
    if (a === b) return;
    const slots = { ...(state.slots[ws] ?? DEFAULT_SLOTS) };
    const slotA = (Object.keys(slots) as SlotId[]).find((k) => slots[k] === a);
    const slotB = (Object.keys(slots) as SlotId[]).find((k) => slots[k] === b);
    if (!slotA || !slotB) return;
    slots[slotA] = b;
    slots[slotB] = a;
    emit({ ...state, slots: { ...state.slots, [ws]: slots }, dirty: { ...state.dirty, [ws]: true } });
  },
  resetLayout(ws: string) {
    const sizes = { ...state.sizes };
    const slots = { ...state.slots };
    delete sizes[ws];
    delete slots[ws];
    emit({ ...state, sizes, slots, dirty: { ...state.dirty, [ws]: true } });
  },
  save(ws: string) {
    const stamp = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date());
    const next = {
      ...state,
      savedAt: { ...state.savedAt, [ws]: stamp },
      dirty: { ...state.dirty, [ws]: false },
    };
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ sizes: next.sizes, slots: next.slots, savedAt: next.savedAt })
      );
    } catch {
      // ignore
    }
    emit(next);
  },
};

export function useLayout() {
  return useSyncExternalStore(subscribe, () => state);
}
