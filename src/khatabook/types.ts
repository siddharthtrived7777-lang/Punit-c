export type PartyType = 'customer' | 'supplier';

export type EntryType = 'gave' | 'got';

export type KhatabookLang = 'en' | 'hi' | 'gu';

export interface KhatabookParty {
  id: string;
  name: string;
  phone: string;
  type: PartyType;
  createdAt: number;
  updatedAt: number;
}

export interface KhatabookEntry {
  id: string;
  partyId: string;
  type: EntryType;
  amount: number;
  note: string;
  date: string; // YYYY-MM-DD
  billPhoto?: string; // compressed data URL <= 150,000 chars
  createdAt: number;
  updatedAt: number;
}

export interface KhatabookEntryWithBalance extends KhatabookEntry {
  runningBalance: number;
}

export interface PartyWithBalance extends KhatabookParty {
  balance: number; // positive => You will get; negative => You will give; 0 => Settled
  entryCount: number;
  lastActivityDate: string | null;
  lastActivityAt: number;
}

export interface DaybookRow extends KhatabookEntry {
  partyName: string;
  partyType: PartyType;
  partyPhone: string;
}

export interface KhatabookLockProfile {
  phone: string; // 10-digit Indian mobile number
  pinHash: string;
  createdAt: number;
}

export interface KhatabookBackupPayload {
  version: 1;
  exportedAt: string;
  app: 'PunitCaterers-Khatabook';
  parties: KhatabookParty[];
  entries: KhatabookEntry[];
}
