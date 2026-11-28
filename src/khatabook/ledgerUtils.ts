import {
  DaybookRow,
  EntryType,
  KhatabookBackupPayload,
  KhatabookEntry,
  KhatabookEntryWithBalance,
  KhatabookLang,
  KhatabookParty,
  PartyType,
  PartyWithBalance,
} from './types';

/** Synchronized verbatim with firebase-blueprint.json & firestore.rules */
export const KHATABOOK_LIMITS = {
  NAME_MAX: 120,
  PHONE_MAX: 20,
  NOTE_MAX: 500,
  AMOUNT_MAX: 100_000_000,
  BILL_PHOTO_MAX_CHARS: 150_000,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Pure Indian numbering system formatter (e.g. 100000 -> "1,00,000", 1234567.5 -> "12,34,567.50").
 * Avoids platform-dependent Intl.NumberFormat differences across browsers and Node environments.
 */
export function formatIndianNumber(amount: number): string {
  if (!Number.isFinite(amount)) return '0';
  const isNegative = amount < 0;
  const abs = roundMoney(Math.abs(amount));
  const hasDecimals = Math.abs(abs - Math.trunc(abs)) > 0.0001;
  const fixed = hasDecimals ? abs.toFixed(2) : String(Math.trunc(abs));
  const [intPart, decPart] = fixed.split('.');

  let grouped: string;
  if (intPart.length <= 3) {
    grouped = intPart;
  } else {
    const lastThree = intPart.slice(-3);
    const remaining = intPart.slice(0, -3);
    const pairs = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    grouped = `${pairs},${lastThree}`;
  }

  const formatted = decPart ? `${grouped}.${decPart}` : grouped;
  return isNegative ? `-${formatted}` : formatted;
}

export function formatINR(amount: number): string {
  const isNegative = amount < 0;
  const absFormatted = formatIndianNumber(Math.abs(amount));
  return isNegative ? `-₹${absFormatted}` : `₹${absFormatted}`;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function isValidIndianPhone(raw: string): boolean {
  const clean = normalizeIndianPhone(raw);
  return /^\d{10}$/.test(clean);
}

export function maskPhoneNumber(phone: string): string {
  const clean = normalizeIndianPhone(phone);
  if (clean.length !== 10) return phone;
  return `+91 ${clean.slice(0, 2)}••••${clean.slice(6)}`;
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/**
 * Computes SHA-256 hex digest using Web Crypto API when available,
 * with a deterministic fallback hash for environments without subtle crypto.
 */
export async function hashPin(phone: string, pin: string): Promise<string> {
  const input = `khatabook-v1:${normalizeIndianPhone(phone)}:${pin}`;
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback (64-bit double FNV-1a hex)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function computePartyBalance(entries: KhatabookEntry[], partyId: string): number {
  let balance = 0;
  for (const entry of entries) {
    if (entry.partyId !== partyId) continue;
    balance += entry.type === 'gave' ? entry.amount : -entry.amount;
  }
  return roundMoney(balance);
}

export function computePartiesWithBalances(
  parties: KhatabookParty[],
  entries: KhatabookEntry[]
): {
  enriched: PartyWithBalance[];
  totalWillGet: number;
  totalWillGive: number;
} {
  const statsMap = new Map<
    string,
    { balance: number; entryCount: number; lastActivityDate: string | null; lastActivityAt: number }
  >();

  for (const entry of entries) {
    const prev = statsMap.get(entry.partyId) ?? {
      balance: 0,
      entryCount: 0,
      lastActivityDate: null,
      lastActivityAt: 0,
    };
    const delta = entry.type === 'gave' ? entry.amount : -entry.amount;
    const isLater =
      prev.lastActivityDate === null ||
      entry.date > prev.lastActivityDate ||
      (entry.date === prev.lastActivityDate && entry.createdAt > prev.lastActivityAt);

    statsMap.set(entry.partyId, {
      balance: roundMoney(prev.balance + delta),
      entryCount: prev.entryCount + 1,
      lastActivityDate: isLater ? entry.date : prev.lastActivityDate,
      lastActivityAt: isLater ? entry.createdAt : prev.lastActivityAt,
    });
  }

  let totalWillGet = 0;
  let totalWillGive = 0;

  const enriched: PartyWithBalance[] = parties.map((party) => {
    const stat = statsMap.get(party.id);
    const balance = stat ? stat.balance : 0;
    if (balance > 0) {
      totalWillGet = roundMoney(totalWillGet + balance);
    } else if (balance < 0) {
      totalWillGive = roundMoney(totalWillGive + Math.abs(balance));
    }
    return {
      ...party,
      balance,
      entryCount: stat?.entryCount ?? 0,
      lastActivityDate: stat?.lastActivityDate ?? null,
      lastActivityAt: stat?.lastActivityAt ?? party.updatedAt,
    };
  });

  enriched.sort((a, b) => {
    // Most recently active first, then alphabetical
    if (b.lastActivityAt !== a.lastActivityAt) return b.lastActivityAt - a.lastActivityAt;
    return a.name.localeCompare(b.name);
  });

  return { enriched, totalWillGet, totalWillGive };
}

export function filterParties(
  parties: PartyWithBalance[],
  type: PartyType,
  query: string
): PartyWithBalance[] {
  const q = query.trim().toLowerCase();
  const digitsQuery = q.replace(/\D/g, '');
  return parties.filter((party) => {
    if (party.type !== type) return false;
    if (!q) return true;
    const nameMatch = party.name.toLowerCase().includes(q);
    const phoneMatch =
      party.phone.toLowerCase().includes(q) ||
      (digitsQuery.length > 0 && party.phone.replace(/\D/g, '').includes(digitsQuery));
    return nameMatch || phoneMatch;
  });
}

/**
 * Returns a party's entries ordered newest-first, each annotated with accurate chronological running balance.
 */
export function getPartyEntriesWithRunningBalance(
  entries: KhatabookEntry[],
  partyId: string
): KhatabookEntryWithBalance[] {
  const chronological = entries
    .filter((entry) => entry.partyId === partyId)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.createdAt - b.createdAt;
    });

  let running = 0;
  const annotated: KhatabookEntryWithBalance[] = chronological.map((entry) => {
    running = roundMoney(running + (entry.type === 'gave' ? entry.amount : -entry.amount));
    return {
      ...entry,
      runningBalance: running,
    };
  });

  return annotated.reverse();
}

export function getDaybookSummary(
  entries: KhatabookEntry[],
  parties: KhatabookParty[],
  dateKey: string
): {
  rows: DaybookRow[];
  totalGave: number;
  totalGot: number;
} {
  const partyById = new Map<string, KhatabookParty>(parties.map((p) => [p.id, p]));
  const matching = entries
    .filter((entry) => entry.date === dateKey)
    .sort((a, b) => b.createdAt - a.createdAt);

  let totalGave = 0;
  let totalGot = 0;

  const rows: DaybookRow[] = matching.map((entry) => {
    const party = partyById.get(entry.partyId);
    if (entry.type === 'gave') {
      totalGave = roundMoney(totalGave + entry.amount);
    } else {
      totalGot = roundMoney(totalGot + entry.amount);
    }
    return {
      ...entry,
      partyName: party?.name ?? 'Unknown Party',
      partyType: party?.type ?? 'customer',
      partyPhone: party?.phone ?? '',
    };
  });

  return { rows, totalGave, totalGot };
}

export function buildWhatsAppReminderMessage(
  partyName: string,
  balance: number,
  lang: KhatabookLang
): string {
  const formattedAmt = formatINR(Math.abs(balance));

  if (lang === 'hi') {
    if (balance > 0) {
      return `नमस्ते ${partyName} जी,\n\nखाताबुक रिमाइंडर: आपका ${formattedAmt} का भुगतान बाकी है। कृपया जल्द भुगतान करने की कृपा करें।\n\nधन्यवाद!\n— Punit Caterers Khatabook`;
    }
    return `नमस्ते ${partyName} जी,\n\nखाताबुक अपडेट: आपका वर्तमान हिसाब ${balance === 0 ? '₹0 (चुकता)' : `${formattedAmt} जमा`} है।\n\nधन्यवाद!\n— Punit Caterers Khatabook`;
  }

  if (lang === 'gu') {
    if (balance > 0) {
      return `નમસ્તે ${partyName} ભાઈ/બેન,\n\nખાતાબુક રિમાઇન્ડર: તમારી ${formattedAmt} ની રકમ બાકી છે. કૃપા કરીને વહેલી તકે ચુકવણી કરવા વિનંતી.\n\nઆભાર!\n— Punit Caterers Khatabook`;
    }
    return `નમસ્તે ${partyName},\n\nખાતાબુક અપડેટ: તમારો હાલનો હિસાબ ${balance === 0 ? '₹0 (પૂરો)' : `${formattedAmt} જમા`} છે.\n\nઆભાર!\n— Punit Caterers Khatabook`;
  }

  if (balance > 0) {
    return `Namaste ${partyName},\n\nPayment Reminder: Your pending balance is ${formattedAmt}. Kindly clear the due amount at your earliest convenience.\n\nThank you!\n— Punit Caterers Khatabook`;
  }
  return `Namaste ${partyName},\n\nLedger Update: Your current balance is ${balance === 0 ? '₹0 (Settled)' : `${formattedAmt} credit`}.\n\nThank you!\n— Punit Caterers Khatabook`;
}

export function buildWhatsAppReminderUrl(
  party: Pick<KhatabookParty, 'name' | 'phone'>,
  balance: number,
  lang: KhatabookLang
): string {
  const message = buildWhatsAppReminderMessage(party.name, balance, lang);
  const encoded = encodeURIComponent(message);
  const cleanDigits = normalizeIndianPhone(party.phone);
  if (/^\d{10}$/.test(cleanDigits)) {
    return `https://wa.me/91${cleanDigits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates an Excel-friendly UTF-8 CSV (with BOM) of all parties and entries.
 */
export function buildLedgerCsv(parties: KhatabookParty[], entries: KhatabookEntry[]): string {
  const partyById = new Map<string, KhatabookParty>(parties.map((p) => [p.id, p]));
  const headers = [
    'Date',
    'Party Name',
    'Party Type',
    'Phone',
    'Transaction Type',
    'You Gave (INR)',
    'You Got (INR)',
    'Note',
    'Bill Photo Attached',
  ];

  const sortedEntries = [...entries].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  const lines: string[] = [headers.map(escapeCsvCell).join(',')];

  for (const entry of sortedEntries) {
    const party = partyById.get(entry.partyId);
    const row = [
      entry.date,
      party?.name ?? 'Unknown',
      party?.type === 'supplier' ? 'Supplier' : 'Customer',
      party?.phone ?? '',
      entry.type === 'gave' ? 'You Gave (Udhaar)' : 'You Got (Received)',
      entry.type === 'gave' ? entry.amount : '',
      entry.type === 'got' ? entry.amount : '',
      entry.note,
      entry.billPhoto ? 'Yes' : 'No',
    ];
    lines.push(row.map(escapeCsvCell).join(','));
  }

  // Also include parties that have no entries yet so nothing is lost in export
  const partyIdsWithEntries = new Set(entries.map((e) => e.partyId));
  for (const party of parties) {
    if (partyIdsWithEntries.has(party.id)) continue;
    lines.push(
      [
        '',
        party.name,
        party.type === 'supplier' ? 'Supplier' : 'Customer',
        party.phone,
        'No Entries Yet',
        '',
        '',
        '',
        'No',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

export function createBackupJson(parties: KhatabookParty[], entries: KhatabookEntry[]): string {
  const payload: KhatabookBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: 'PunitCaterers-Khatabook',
    parties,
    entries,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string):
  | { ok: true; parties: KhatabookParty[]; entries: KhatabookEntry[] }
  | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Invalid JSON file.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup file structure is invalid.' };
  }

  const record = parsed as Record<string, unknown>;
  if (!Array.isArray(record.parties) || !Array.isArray(record.entries)) {
    return { ok: false, error: 'Backup file must include parties and entries lists.' };
  }

  const now = Date.now();
  const validParties: KhatabookParty[] = [];
  const seenPartyIds = new Set<string>();

  for (const item of record.parties) {
    if (!item || typeof item !== 'object') continue;
    const p = item as Record<string, unknown>;
    const id = typeof p.id === 'string' && p.id.trim().length > 0 ? p.id.trim().slice(0, 128) : '';
    const name =
      typeof p.name === 'string' ? p.name.trim().slice(0, KHATABOOK_LIMITS.NAME_MAX) : '';
    const phone =
      typeof p.phone === 'string' ? p.phone.trim().slice(0, KHATABOOK_LIMITS.PHONE_MAX) : '';
    const type: PartyType | null =
      p.type === 'customer' || p.type === 'supplier' ? p.type : null;

    if (!id || !name || !type || seenPartyIds.has(id)) continue;
    seenPartyIds.add(id);

    validParties.push({
      id,
      name,
      phone,
      type,
      createdAt: typeof p.createdAt === 'number' && Number.isFinite(p.createdAt) ? p.createdAt : now,
      updatedAt: typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt) ? p.updatedAt : now,
    });
  }

  if (validParties.length === 0 && record.parties.length > 0) {
    return { ok: false, error: 'No valid parties found in backup file.' };
  }

  const validEntries: KhatabookEntry[] = [];
  const seenEntryIds = new Set<string>();

  for (const item of record.entries) {
    if (!item || typeof item !== 'object') continue;
    const e = item as Record<string, unknown>;
    const id = typeof e.id === 'string' && e.id.trim().length > 0 ? e.id.trim().slice(0, 128) : '';
    const partyId = typeof e.partyId === 'string' ? e.partyId.trim() : '';
    const type: EntryType | null = e.type === 'gave' || e.type === 'got' ? e.type : null;
    const amount = typeof e.amount === 'number' && Number.isFinite(e.amount) ? roundMoney(e.amount) : 0;
    const date = typeof e.date === 'string' && KHATABOOK_LIMITS.DATE_PATTERN.test(e.date) ? e.date : '';
    const note =
      typeof e.note === 'string' ? e.note.trim().slice(0, KHATABOOK_LIMITS.NOTE_MAX) : '';
    const billPhoto =
      typeof e.billPhoto === 'string' &&
      e.billPhoto.length > 0 &&
      e.billPhoto.length <= KHATABOOK_LIMITS.BILL_PHOTO_MAX_CHARS
        ? e.billPhoto
        : undefined;

    if (
      !id ||
      !seenPartyIds.has(partyId) ||
      !type ||
      amount <= 0 ||
      amount > KHATABOOK_LIMITS.AMOUNT_MAX ||
      !date ||
      seenEntryIds.has(id)
    ) {
      continue;
    }

    seenEntryIds.add(id);
    validEntries.push({
      id,
      partyId,
      type,
      amount,
      note,
      date,
      ...(billPhoto ? { billPhoto } : {}),
      createdAt: typeof e.createdAt === 'number' && Number.isFinite(e.createdAt) ? e.createdAt : now,
      updatedAt: typeof e.updatedAt === 'number' && Number.isFinite(e.updatedAt) ? e.updatedAt : now,
    });
  }

  return { ok: true, parties: validParties, entries: validEntries };
}
