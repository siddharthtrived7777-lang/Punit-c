import { addDays } from '../utils/dateUtils';
import { KHATABOOK_LIMITS } from './ledgerUtils';
import {
  KhatabookEntry,
  KhatabookLang,
  KhatabookLockProfile,
  KhatabookParty,
} from './types';

export const KHATABOOK_STORAGE_KEYS = {
  PARTIES: 'punit_khatabook_parties_v1',
  ENTRIES: 'punit_khatabook_entries_v1',
  LOCK_PROFILE: 'punit_khatabook_lock_v1',
  LANG: 'punit_khatabook_lang_v1',
  UNLOCKED_SESSION: 'punit_khatabook_unlocked_v1',
} as const;

export function createKhatabookId(prefix: 'pty' | 'ent'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function createSampleKhatabookData(todayKey: string): {
  parties: KhatabookParty[];
  entries: KhatabookEntry[];
} {
  const now = Date.now();
  const yesterday = addDays(todayKey, -1);
  const threeDaysAgo = addDays(todayKey, -3);

  const parties: KhatabookParty[] = [
    {
      id: 'pty-sample-rajesh',
      name: 'Rajeshbhai Patel',
      phone: '9825011223',
      type: 'customer',
      createdAt: now - 400_000,
      updatedAt: now - 100_000,
    },
    {
      id: 'pty-sample-mehta',
      name: 'Mehta Provision Store',
      phone: '9879044556',
      type: 'customer',
      createdAt: now - 350_000,
      updatedAt: now - 50_000,
    },
    {
      id: 'pty-sample-ambica',
      name: 'Ambica Dairy & Sweets',
      phone: '9909977889',
      type: 'supplier',
      createdAt: now - 300_000,
      updatedAt: now - 30_000,
    },
  ];

  const entries: KhatabookEntry[] = [
    {
      id: 'ent-sample-1',
      partyId: 'pty-sample-rajesh',
      type: 'gave',
      amount: 125000,
      note: 'Wedding catering advance & grocery bill #104',
      date: threeDaysAgo,
      createdAt: now - 300_000,
      updatedAt: now - 300_000,
    },
    {
      id: 'ent-sample-2',
      partyId: 'pty-sample-rajesh',
      type: 'got',
      amount: 25000,
      note: 'UPI part payment received',
      date: todayKey,
      createdAt: now - 90_000,
      updatedAt: now - 90_000,
    },
    {
      id: 'ent-sample-3',
      partyId: 'pty-sample-mehta',
      type: 'gave',
      amount: 18500,
      note: 'Monthly snacks & farsan supply',
      date: todayKey,
      createdAt: now - 60_000,
      updatedAt: now - 60_000,
    },
    {
      id: 'ent-sample-4',
      partyId: 'pty-sample-ambica',
      type: 'got',
      amount: 42000,
      note: 'Paneer, ghee & mawa wholesale stock',
      date: yesterday,
      createdAt: now - 180_000,
      updatedAt: now - 180_000,
    },
    {
      id: 'ent-sample-5',
      partyId: 'pty-sample-ambica',
      type: 'gave',
      amount: 12000,
      note: 'Cash paid on delivery',
      date: todayKey,
      createdAt: now - 40_000,
      updatedAt: now - 40_000,
    },
  ];

  return { parties, entries };
}

export function loadKhatabookData(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  todayKey: string
): { parties: KhatabookParty[]; entries: KhatabookEntry[] } {
  if (!storage) {
    return createSampleKhatabookData(todayKey);
  }

  try {
    const rawParties = storage.getItem(KHATABOOK_STORAGE_KEYS.PARTIES);
    const rawEntries = storage.getItem(KHATABOOK_STORAGE_KEYS.ENTRIES);

    if (rawParties === null && rawEntries === null) {
      const sample = createSampleKhatabookData(todayKey);
      storage.setItem(KHATABOOK_STORAGE_KEYS.PARTIES, JSON.stringify(sample.parties));
      storage.setItem(KHATABOOK_STORAGE_KEYS.ENTRIES, JSON.stringify(sample.entries));
      return sample;
    }

    const parsedParties = rawParties ? JSON.parse(rawParties) : [];
    const parsedEntries = rawEntries ? JSON.parse(rawEntries) : [];

    return {
      parties: Array.isArray(parsedParties) ? parsedParties : [],
      entries: Array.isArray(parsedEntries) ? parsedEntries : [],
    };
  } catch {
    return { parties: [], entries: [] };
  }
}

export function saveKhatabookData(
  storage: Pick<Storage, 'setItem'> | null,
  parties: KhatabookParty[],
  entries: KhatabookEntry[]
): void {
  if (!storage) return;
  try {
    storage.setItem(KHATABOOK_STORAGE_KEYS.PARTIES, JSON.stringify(parties));
    storage.setItem(KHATABOOK_STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLockProfile(
  storage: Pick<Storage, 'getItem'> | null
): KhatabookLockProfile | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(KHATABOOK_STORAGE_KEYS.LOCK_PROFILE);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.phone === 'string' &&
      typeof parsed.pinHash === 'string' &&
      parsed.phone.length >= 10 &&
      parsed.pinHash.length > 0
    ) {
      return parsed as KhatabookLockProfile;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLockProfile(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null,
  profile: KhatabookLockProfile | null
): void {
  if (!storage) return;
  try {
    if (profile === null) {
      storage.removeItem(KHATABOOK_STORAGE_KEYS.LOCK_PROFILE);
    } else {
      storage.setItem(KHATABOOK_STORAGE_KEYS.LOCK_PROFILE, JSON.stringify(profile));
    }
  } catch {
    // Ignore
  }
}

export function loadKhatabookLang(storage: Pick<Storage, 'getItem'> | null): KhatabookLang {
  if (!storage) return 'en';
  try {
    const val = storage.getItem(KHATABOOK_STORAGE_KEYS.LANG);
    if (val === 'en' || val === 'hi' || val === 'gu') return val;
    return 'en';
  } catch {
    return 'en';
  }
}

export function saveKhatabookLang(
  storage: Pick<Storage, 'setItem'> | null,
  lang: KhatabookLang
): void {
  if (!storage) return;
  try {
    storage.setItem(KHATABOOK_STORAGE_KEYS.LANG, lang);
  } catch {
    // Ignore
  }
}

/**
 * Compresses an uploaded bill photo client-side via Canvas to a compact JPEG data URL
 * guaranteed to fit under Firestore's 150,000-character blueprint cap.
 */
export function compressBillPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Invalid image file.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxSide = 640;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const qualities = [0.68, 0.52, 0.38, 0.25];
        for (const q of qualities) {
          const compressed = canvas.toDataURL('image/jpeg', q);
          if (compressed.length <= KHATABOOK_LIMITS.BILL_PHOTO_MAX_CHARS - 5000) {
            resolve(compressed);
            return;
          }
        }

        // Last resort: downscale further
        canvas.width = Math.max(1, Math.round(canvas.width * 0.6));
        canvas.height = Math.max(1, Math.round(canvas.height * 0.6));
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const finalUrl = canvas.toDataURL('image/jpeg', 0.35);
        if (finalUrl.length <= KHATABOOK_LIMITS.BILL_PHOTO_MAX_CHARS) {
          resolve(finalUrl);
        } else {
          reject(new Error('Bill photo is too large. Please choose a smaller image.'));
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
