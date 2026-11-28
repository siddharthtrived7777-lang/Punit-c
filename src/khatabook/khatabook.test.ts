import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildLedgerCsv,
  buildWhatsAppReminderUrl,
  computePartiesWithBalances,
  computePartyBalance,
  createBackupJson,
  filterParties,
  formatIndianNumber,
  formatINR,
  getDaybookSummary,
  getPartyEntriesWithRunningBalance,
  hashPin,
  isValidIndianPhone,
  isValidPin,
  maskPhoneNumber,
  parseBackupJson,
} from './ledgerUtils';
import { KHATABOOK_STORAGE_KEYS, loadKhatabookData } from './storage';
import { KhatabookEntry, KhatabookParty } from './types';

function createMemoryStorage(): Pick<Storage, 'getItem' | 'setItem'> & {
  data: Record<string, string>;
} {
  const data: Record<string, string> = {};
  return {
    data,
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key: string, value: string) {
      data[key] = value;
    },
  };
}

test('formatIndianNumber and formatINR format ₹ amounts in Indian grouping (1,00,000)', () => {
  assert.equal(formatIndianNumber(0), '0');
  assert.equal(formatIndianNumber(500), '500');
  assert.equal(formatIndianNumber(1000), '1,000');
  assert.equal(formatIndianNumber(10000), '10,000');
  assert.equal(formatIndianNumber(100000), '1,00,000');
  assert.equal(formatIndianNumber(1234567), '12,34,567');
  assert.equal(formatIndianNumber(125000.5), '1,25,000.50');
  assert.equal(formatINR(100000), '₹1,00,000');
  assert.equal(formatINR(-45000), '-₹45,000');
});

test('computePartiesWithBalances separates You will get vs You will give accurately', () => {
  const parties: KhatabookParty[] = [
    { id: 'p1', name: 'Asha Traders', phone: '9825011111', type: 'customer', createdAt: 1, updatedAt: 1 },
    { id: 'p2', name: 'Bharat Dairy', phone: '9825022222', type: 'supplier', createdAt: 2, updatedAt: 2 },
    { id: 'p3', name: 'Chandan Foods', phone: '9825033333', type: 'customer', createdAt: 3, updatedAt: 3 },
  ];
  const entries: KhatabookEntry[] = [
    { id: 'e1', partyId: 'p1', type: 'gave', amount: 150000, note: 'Invoice 1', date: '2026-11-20', createdAt: 10, updatedAt: 10 },
    { id: 'e2', partyId: 'p1', type: 'got', amount: 50000, note: 'UPI', date: '2026-11-21', createdAt: 20, updatedAt: 20 },
    { id: 'e3', partyId: 'p2', type: 'got', amount: 30000, note: 'Milk stock', date: '2026-11-22', createdAt: 30, updatedAt: 30 },
    { id: 'e4', partyId: 'p2', type: 'gave', amount: 5000, note: 'Cash', date: '2026-11-23', createdAt: 40, updatedAt: 40 },
    { id: 'e5', partyId: 'p3', type: 'gave', amount: 1000, note: 'Tea', date: '2026-11-23', createdAt: 50, updatedAt: 50 },
    { id: 'e6', partyId: 'p3', type: 'got', amount: 1000, note: 'Paid', date: '2026-11-23', createdAt: 60, updatedAt: 60 },
  ];

  assert.equal(computePartyBalance(entries, 'p1'), 100000);
  assert.equal(computePartyBalance(entries, 'p2'), -25000);
  assert.equal(computePartyBalance(entries, 'p3'), 0);

  const summary = computePartiesWithBalances(parties, entries);
  assert.equal(summary.totalWillGet, 100000);
  assert.equal(summary.totalWillGive, 25000);
  assert.equal(filterParties(summary.enriched, 'customer', 'asha').length, 1);
  assert.equal(filterParties(summary.enriched, 'supplier', '9825022222').length, 1);
});

test('getPartyEntriesWithRunningBalance computes chronological running balance and orders newest first', () => {
  const entries: KhatabookEntry[] = [
    { id: 'e2', partyId: 'p1', type: 'got', amount: 400, note: 'Second', date: '2026-11-25', createdAt: 200, updatedAt: 200 },
    { id: 'e1', partyId: 'p1', type: 'gave', amount: 1000, note: 'First', date: '2026-11-24', createdAt: 100, updatedAt: 100 },
    { id: 'e3', partyId: 'p1', type: 'gave', amount: 250, note: 'Third', date: '2026-11-25', createdAt: 300, updatedAt: 300 },
  ];

  const rows = getPartyEntriesWithRunningBalance(entries, 'p1');
  assert.deepEqual(
    rows.map((r) => [r.id, r.runningBalance]),
    [
      ['e3', 850],
      ['e2', 600],
      ['e1', 1000],
    ]
  );
});

test('getDaybookSummary returns only selected date entries and totals', () => {
  const parties: KhatabookParty[] = [
    { id: 'p1', name: 'Rajesh', phone: '9825011223', type: 'customer', createdAt: 1, updatedAt: 1 },
  ];
  const entries: KhatabookEntry[] = [
    { id: 'e1', partyId: 'p1', type: 'gave', amount: 2000, note: 'Today gave', date: '2026-11-28', createdAt: 10, updatedAt: 10 },
    { id: 'e2', partyId: 'p1', type: 'got', amount: 750, note: 'Today got', date: '2026-11-28', createdAt: 20, updatedAt: 20 },
    { id: 'e3', partyId: 'p1', type: 'gave', amount: 9999, note: 'Yesterday', date: '2026-11-27', createdAt: 5, updatedAt: 5 },
  ];

  const daybook = getDaybookSummary(entries, parties, '2026-11-28');
  assert.equal(daybook.rows.length, 2);
  assert.equal(daybook.totalGave, 2000);
  assert.equal(daybook.totalGot, 750);
  assert.equal(daybook.rows[0].partyName, 'Rajesh');
});

test('buildWhatsAppReminderUrl generates wa.me link with Indian country code and pending ₹ amount', () => {
  const urlEn = buildWhatsAppReminderUrl({ name: 'Rajeshbhai', phone: '9825011223' }, 100000, 'en');
  assert.ok(urlEn.startsWith('https://wa.me/919825011223?text='));
  const decodedEn = decodeURIComponent(urlEn.split('?text=')[1]);
  assert.ok(decodedEn.includes('Rajeshbhai'));
  assert.ok(decodedEn.includes('₹1,00,000'));

  const urlGu = buildWhatsAppReminderUrl({ name: 'Rajeshbhai', phone: '' }, 5000, 'gu');
  assert.ok(urlGu.startsWith('https://wa.me/?text='));
  assert.ok(decodeURIComponent(urlGu.split('?text=')[1]).includes('₹5,000'));
});

test('buildLedgerCsv includes UTF-8 BOM and properly escapes commas/quotes', () => {
  const parties: KhatabookParty[] = [
    { id: 'p1', name: 'Mehta, Sons "Ltd"', phone: '9879044556', type: 'customer', createdAt: 1, updatedAt: 1 },
  ];
  const entries: KhatabookEntry[] = [
    { id: 'e1', partyId: 'p1', type: 'gave', amount: 1500, note: 'Milk, ghee', date: '2026-11-28', createdAt: 10, updatedAt: 10 },
  ];
  const csv = buildLedgerCsv(parties, entries);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Mehta, Sons ""Ltd"""'));
  assert.ok(csv.includes('"Milk, ghee"'));
});

test('createBackupJson and parseBackupJson round-trip cleanly and reject corrupt input', () => {
  const parties: KhatabookParty[] = [
    { id: 'p1', name: 'Kiranbhai', phone: '9825012345', type: 'customer', createdAt: 100, updatedAt: 100 },
  ];
  const entries: KhatabookEntry[] = [
    { id: 'e1', partyId: 'p1', type: 'gave', amount: 5500, note: 'Bill #1', date: '2026-11-28', createdAt: 200, updatedAt: 200 },
  ];
  const json = createBackupJson(parties, entries);
  const parsed = parseBackupJson(json);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.parties.length, 1);
    assert.equal(parsed.entries.length, 1);
    assert.equal(parsed.entries[0].amount, 5500);
  }

  const bad = parseBackupJson('{not valid json');
  assert.equal(bad.ok, false);
});

test('PIN validation, masking, and deterministic hashing', async () => {
  assert.equal(isValidIndianPhone('9825011223'), true);
  assert.equal(isValidIndianPhone('+91 98250 11223'), true);
  assert.equal(isValidIndianPhone('12345'), false);
  assert.equal(isValidPin('1234'), true);
  assert.equal(isValidPin('12a4'), false);
  assert.equal(maskPhoneNumber('9825011223'), '+91 98••••1223');

  const h1 = await hashPin('9825011223', '4321');
  const h2 = await hashPin('+91 98250 11223', '4321');
  const h3 = await hashPin('9825011223', '9999');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('loadKhatabookData seeds sample ledger only when storage is empty and preserves intentional empty state', () => {
  const mem = createMemoryStorage();
  const seeded = loadKhatabookData(mem, '2026-11-28');
  assert.equal(seeded.parties.length, 3);
  assert.ok(seeded.entries.length >= 4);

  // If user clears everything explicitly, empty arrays are preserved
  mem.setItem(KHATABOOK_STORAGE_KEYS.PARTIES, '[]');
  mem.setItem(KHATABOOK_STORAGE_KEYS.ENTRIES, '[]');
  const emptied = loadKhatabookData(mem, '2026-11-28');
  assert.equal(emptied.parties.length, 0);
  assert.equal(emptied.entries.length, 0);
});
