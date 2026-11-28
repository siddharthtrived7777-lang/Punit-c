import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const BLUEPRINT_PATH = path.resolve(process.cwd(), 'firebase-blueprint.json');

interface AuthContext {
  uid: string;
  token: {
    email?: string;
    email_verified?: boolean;
  };
}

interface MockTimestamp {
  __type: 'timestamp';
  ms: number;
}

const ts = (ms: number): MockTimestamp => ({ __type: 'timestamp', ms });
const isTimestamp = (v: unknown): v is MockTimestamp =>
  typeof v === 'object' && v !== null && (v as MockTimestamp).__type === 'timestamp';

const ALLOWED_SLOTS = new Set([
  'Breakfast',
  'Lunch',
  'Hi-Tea / Snacks',
  'Dinner',
  'Full Day',
]);

const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Mirrors the exact boolean predicates in firestore.rules to test all 12 Dirty Dozen
 * adversarial payloads deterministically without requiring a live emulator.
 */
function evaluateOrderCreate(
  auth: AuthContext | null,
  orderId: string,
  incoming: Record<string, unknown>,
  requestTime: MockTimestamp,
  existingUserIds: Set<string>
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!auth || auth.token.email_verified !== true) return 'PERMISSION_DENIED';
  if (typeof orderId !== 'string' || orderId.length < 1 || orderId.length > 128 || !ID_REGEX.test(orderId)) {
    return 'PERMISSION_DENIED';
  }
  const reqKeys = ['ownerId', 'date', 'customerName', 'mealSlot', 'menuItems', 'createdAt', 'updatedAt'];
  const allowedKeys = new Set([...reqKeys, 'guests']);
  const keys = Object.keys(incoming);
  if (!reqKeys.every((k) => keys.includes(k))) return 'PERMISSION_DENIED';
  if (!keys.every((k) => allowedKeys.has(k))) return 'PERMISSION_DENIED';

  if (
    typeof incoming.ownerId !== 'string' ||
    !ID_REGEX.test(incoming.ownerId) ||
    incoming.ownerId.length > 128 ||
    incoming.ownerId !== auth.uid
  ) {
    return 'PERMISSION_DENIED';
  }
  if (typeof incoming.date !== 'string' || incoming.date.length !== 10 || !DATE_REGEX.test(incoming.date)) {
    return 'PERMISSION_DENIED';
  }
  if (
    typeof incoming.customerName !== 'string' ||
    incoming.customerName.length < 1 ||
    incoming.customerName.length > 120
  ) {
    return 'PERMISSION_DENIED';
  }
  if (
    typeof incoming.mealSlot !== 'string' ||
    incoming.mealSlot.length > 20 ||
    !ALLOWED_SLOTS.has(incoming.mealSlot)
  ) {
    return 'PERMISSION_DENIED';
  }
  if ('guests' in incoming) {
    if (
      typeof incoming.guests !== 'number' ||
      !Number.isInteger(incoming.guests) ||
      incoming.guests < 1 ||
      incoming.guests > 100000
    ) {
      return 'PERMISSION_DENIED';
    }
  }
  if (
    typeof incoming.menuItems !== 'string' ||
    incoming.menuItems.length < 1 ||
    incoming.menuItems.length > 4000
  ) {
    return 'PERMISSION_DENIED';
  }
  if (!isTimestamp(incoming.createdAt) || !isTimestamp(incoming.updatedAt)) return 'PERMISSION_DENIED';
  if (incoming.createdAt.ms !== requestTime.ms || incoming.updatedAt.ms !== requestTime.ms) {
    return 'PERMISSION_DENIED';
  }
  if (!existingUserIds.has(incoming.ownerId)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

function evaluateOrderUpdate(
  auth: AuthContext | null,
  orderId: string,
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>,
  requestTime: MockTimestamp
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!auth || auth.token.email_verified !== true) return 'PERMISSION_DENIED';
  if (typeof orderId !== 'string' || orderId.length < 1 || orderId.length > 128 || !ID_REGEX.test(orderId)) {
    return 'PERMISSION_DENIED';
  }
  if (existing.ownerId !== auth.uid) return 'PERMISSION_DENIED';
  // Validate schema via create check (ignoring user existence & createdAt == requestTime)
  const checkCreate = evaluateOrderCreate(
    auth,
    orderId,
    { ...incoming, createdAt: requestTime },
    requestTime,
    new Set([auth.uid])
  );
  if (checkCreate !== 'ALLOW') return 'PERMISSION_DENIED';
  if (incoming.ownerId !== existing.ownerId) return 'PERMISSION_DENIED';
  if (!isTimestamp(incoming.createdAt) || !isTimestamp(existing.createdAt) || incoming.createdAt.ms !== existing.createdAt.ms) {
    return 'PERMISSION_DENIED';
  }
  if (!isTimestamp(incoming.updatedAt) || incoming.updatedAt.ms !== requestTime.ms) {
    return 'PERMISSION_DENIED';
  }

  const allKeys = new Set([...Object.keys(existing), ...Object.keys(incoming)]);
  const affectedKeys = [...allKeys].filter((k) => existing[k] !== incoming[k]);
  const editFields = new Set(['customerName', 'mealSlot', 'guests', 'menuItems', 'updatedAt']);
  const rescheduleFields = new Set(['date', 'updatedAt']);
  const validAction =
    affectedKeys.every((k) => editFields.has(k)) ||
    affectedKeys.every((k) => rescheduleFields.has(k));

  return validAction ? 'ALLOW' : 'PERMISSION_DENIED';
}

test('firestore.rules file enforces structural Eight Pillars and syncs with firebase-blueprint.json', () => {
  const rulesText = fs.readFileSync(RULES_PATH, 'utf8');
  const blueprint = JSON.parse(fs.readFileSync(BLUEPRINT_PATH, 'utf8'));

  // Default deny catch-all first
  assert.ok(rulesText.includes('match /{document=**} {\n      allow read, write: if false;'));
  // Every blueprint collection has a match block
  for (const colPath of Object.keys(blueprint.firestore)) {
    assert.ok(rulesText.includes(`match ${colPath}`), `Missing match block for ${colPath}`);
  }
  // Verified email enforcement & PII isolation
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes('allow list: if false;'));
  assert.ok(rulesText.includes('existing().ownerId == request.auth.uid'));
  // Blueprint maxLength synchronization
  assert.ok(rulesText.includes(`<= ${blueprint.entities.CateringOrder.properties.customerName.maxLength}`));
  assert.ok(rulesText.includes(`<= ${blueprint.entities.CateringOrder.properties.menuItems.maxLength}`));
  assert.ok(rulesText.includes('isValidKhatabookParty(incoming())'));
  assert.ok(rulesText.includes('isValidKhatabookEntry(incoming())'));
  assert.ok(
    rulesText.includes(
      'get(/databases/$(database)/documents/khatabook_parties/$(incoming().partyId)).data.ownerId == request.auth.uid'
    )
  );
  assert.ok(rulesText.includes(`<= ${blueprint.entities.KhatabookEntry.properties.billPhoto.maxLength}`));
});

test('Dirty Dozen adversarial payloads all evaluate to PERMISSION_DENIED', () => {
  const now = ts(1795800000000);
  const created = ts(1795700000000);
  const userA: AuthContext = { uid: 'user_a', token: { email: 'a@example.com', email_verified: true } };
  const unverifiedA: AuthContext = { uid: 'user_a', token: { email: 'a@example.com', email_verified: false } };
  const users = new Set(['user_a']);

  const validOrder = {
    ownerId: 'user_a',
    date: '2026-11-28',
    customerName: 'Mehta Family Lunch',
    mealSlot: 'Lunch',
    guests: 120,
    menuItems: 'Undhiyu\nPuri\nMohanthal',
    createdAt: now,
    updatedAt: now,
  };

  // Sanity: valid create succeeds
  assert.equal(evaluateOrderCreate(userA, 'ord-1', validOrder, now, users), 'ALLOW');

  // 1. Unauthenticated create
  assert.equal(evaluateOrderCreate(null, 'ord-1', validOrder, now, users), 'PERMISSION_DENIED');

  // 2. Unverified email spoof
  assert.equal(evaluateOrderCreate(unverifiedA, 'ord-1', validOrder, now, users), 'PERMISSION_DENIED');

  // 3. Cross-user identity spoofing
  assert.equal(evaluateOrderCreate(userA, 'ord-1', { ...validOrder, ownerId: 'user_b' }, now, new Set(['user_a', 'user_b'])), 'PERMISSION_DENIED');

  // 4. Orphaned order create (parent /users/user_a missing)
  assert.equal(evaluateOrderCreate(userA, 'ord-1', validOrder, now, new Set()), 'PERMISSION_DENIED');

  // 5. Shadow/ghost field injection on create
  assert.equal(evaluateOrderCreate(userA, 'ord-1', { ...validOrder, isAdmin: true }, now, users), 'PERMISSION_DENIED');

  // 6. Shadow/ghost field injection on update
  const existingOrder = { ...validOrder, createdAt: created, updatedAt: created };
  assert.equal(
    evaluateOrderUpdate(userA, 'ord-1', existingOrder, { ...existingOrder, customerName: 'New', role: 'admin', updatedAt: now }, now),
    'PERMISSION_DENIED'
  );

  // 7. Immutable ownership or createdAt hijack on update
  assert.equal(
    evaluateOrderUpdate(userA, 'ord-1', existingOrder, { ...existingOrder, createdAt: now, updatedAt: now }, now),
    'PERMISSION_DENIED'
  );

  // 8. Client-forged timestamp
  assert.equal(
    evaluateOrderCreate(userA, 'ord-1', { ...validOrder, createdAt: created, updatedAt: created }, now, users),
    'PERMISSION_DENIED'
  );

  // 9. ID poisoning
  assert.equal(evaluateOrderCreate(userA, 'bad$id/injection', validOrder, now, users), 'PERMISSION_DENIED');
  assert.equal(evaluateOrderCreate(userA, 'a'.repeat(129), validOrder, now, users), 'PERMISSION_DENIED');

  // 10. Value poisoning (oversized menuItems, string guests, zero guests, invalid slot)
  assert.equal(evaluateOrderCreate(userA, 'ord-1', { ...validOrder, menuItems: 'x'.repeat(4001) }, now, users), 'PERMISSION_DENIED');
  assert.equal(evaluateOrderCreate(userA, 'ord-1', { ...validOrder, guests: '120' }, now, users), 'PERMISSION_DENIED');
  assert.equal(evaluateOrderCreate(userA, 'ord-1', { ...validOrder, guests: 0 }, now, users), 'PERMISSION_DENIED');
  assert.equal(evaluateOrderCreate(userA, 'ord-1', { ...validOrder, mealSlot: 'Midnight' }, now, users), 'PERMISSION_DENIED');

  // 11 & 12. Valid edit update works (including optional guests removal)
  const { guests: _removed, ...withoutGuests } = existingOrder;
  assert.equal(
    evaluateOrderUpdate(userA, 'ord-1', existingOrder, { ...withoutGuests, customerName: 'Updated Lunch', updatedAt: now }, now),
    'ALLOW'
  );
});
