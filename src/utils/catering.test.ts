import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  formatFullDate,
  formatMonthYear,
  formatOrderCountLabel,
  getMonthGrid,
  getMonthlyOrderCountsForYear,
  getMonthOrderCount,
  getOrderCountsByDate,
  getOrdersForDate,
  getYearRange,
  stepMonth,
} from './dateUtils';
import {
  buildWhatsAppUrl,
  formatOrderMessage,
  isMobileUserAgent,
  validateOrderForm,
  WHATSAPP_FOOTER_LINE,
  WHATSAPP_HEADER_LINE,
} from './whatsappFormatter';
import { createSeedOrders, loadOrders, saveOrders, STORAGE_KEY, StorageLike } from './storage';
import {
  filterOrdersByQuery,
  getMatchingMenuSnippet,
  sortSearchResults,
} from './orderSearch';
import { CateringOrder } from '../types/order';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => (map.has(key) ? map.get(key)! : null),
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

test('addDays crosses month and year boundaries accurately', () => {
  assert.equal(addDays('2026-11-30', 1), '2026-12-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addDays('2024-03-01', -1), '2024-02-29');
});

test('stepMonth wraps year cleanly in both directions', () => {
  assert.deepEqual(stepMonth(2026, 11, 1), { year: 2027, monthIndex: 0 });
  assert.deepEqual(stepMonth(2026, 0, -1), { year: 2025, monthIndex: 11 });
  assert.equal(formatMonthYear(2026, 10), 'November 2026');
});

test('getMonthGrid generates complete calendar weeks and marks today', () => {
  const grid = getMonthGrid(2026, 10, '2026-11-27');
  assert.ok(grid.length === 35 || grid.length === 42);
  assert.equal(grid.length % 7, 0);
  const novDays = grid.filter((c) => c.isCurrentMonth);
  assert.equal(novDays.length, 30);
  const todayCells = grid.filter((c) => c.isToday);
  assert.equal(todayCells.length, 1);
  assert.equal(todayCells[0].dateKey, '2026-11-27');
});

test('getOrdersForDate sorts by meal slot order and counts per month/date accurately', () => {
  const orders: CateringOrder[] = [
    {
      id: '1',
      date: '2026-11-27',
      customerName: 'Evening Dinner',
      mealSlot: 'Dinner',
      menuItems: 'Dal & Roti',
      createdAt: 100,
      updatedAt: 100,
    },
    {
      id: '2',
      date: '2026-11-27',
      customerName: 'Morning Nashta',
      mealSlot: 'Breakfast',
      menuItems: 'Poha & Chai',
      createdAt: 200,
      updatedAt: 200,
    },
    {
      id: '3',
      date: '2026-12-02',
      customerName: 'Next Month Event',
      mealSlot: 'Lunch',
      menuItems: 'Thali',
      createdAt: 300,
      updatedAt: 300,
    },
  ];

  const dayOrders = getOrdersForDate(orders, '2026-11-27');
  assert.equal(dayOrders.length, 2);
  assert.equal(dayOrders[0].mealSlot, 'Breakfast');
  assert.equal(dayOrders[1].mealSlot, 'Dinner');

  assert.equal(getMonthOrderCount(orders, 2026, 10), 2);
  assert.equal(getMonthOrderCount(orders, 2026, 11), 1);
  assert.deepEqual(getOrderCountsByDate(orders), {
    '2026-11-27': 2,
    '2026-12-02': 1,
  });
  assert.equal(formatOrderCountLabel(1), '1 order');
  assert.equal(formatOrderCountLabel(3), '3 orders');
});

test('formatOrderMessage strictly obeys required header, fields, optional guests, and footer', () => {
  const withGuests: CateringOrder = {
    id: 'o1',
    date: '2026-11-27',
    customerName: 'Shah Wedding',
    mealSlot: 'Dinner',
    guests: 300,
    menuItems: 'Paneer Tikka\nDal Makhani\nButter Naan',
    createdAt: 1,
    updatedAt: 1,
  };

  const formattedWithGuests = formatOrderMessage(withGuests);
  const lines = formattedWithGuests.split('\n');
  assert.equal(lines[0], WHATSAPP_HEADER_LINE);
  assert.equal(lines[lines.length - 1], WHATSAPP_FOOTER_LINE);
  assert.ok(formattedWithGuests.includes(`Date: ${formatFullDate('2026-11-27')}`));
  assert.ok(formattedWithGuests.includes('Event: Shah Wedding'));
  assert.ok(formattedWithGuests.includes('Meal Slot: Dinner'));
  assert.ok(formattedWithGuests.includes('Guests: 300'));
  assert.ok(formattedWithGuests.includes('Paneer Tikka\nDal Makhani\nButter Naan'));

  const withoutGuests: CateringOrder = {
    ...withGuests,
    guests: undefined,
  };
  const formattedWithoutGuests = formatOrderMessage(withoutGuests);
  assert.equal(formattedWithoutGuests.split('\n')[0], '*Punit Caterers*');
  assert.equal(
    formattedWithoutGuests.split('\n').at(-1),
    'Maitrik Raval - 88663 38535 , 9687409615'
  );
  assert.ok(!formattedWithoutGuests.includes('Guests:'));
});

test('buildWhatsAppUrl switches cleanly between mobile scheme and desktop API URL', () => {
  const order = createSeedOrders('2026-11-27')[0];
  const mobileUrl = buildWhatsAppUrl(order, true);
  const desktopUrl = buildWhatsAppUrl(order, false);

  assert.ok(mobileUrl.startsWith('whatsapp://send?text='));
  assert.ok(desktopUrl.startsWith('https://api.whatsapp.com/send?text='));

  const decodedDesktop = decodeURIComponent(desktopUrl.replace('https://api.whatsapp.com/send?text=', ''));
  assert.equal(decodedDesktop, formatOrderMessage(order));

  assert.equal(isMobileUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'), true);
  assert.equal(isMobileUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8)'), true);
  assert.equal(isMobileUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), false);
});

test('validateOrderForm enforces required fields and optional integer guests', () => {
  const emptyRes = validateOrderForm({
    customerName: '   ',
    mealSlot: 'Lunch',
    guests: '',
    menuItems: '',
  });
  assert.equal(emptyRes.isValid, false);
  assert.ok(emptyRes.errors.customerName);
  assert.ok(emptyRes.errors.menuItems);
  assert.equal(emptyRes.errors.guests, undefined);

  const badGuests = validateOrderForm({
    customerName: 'Test Event',
    mealSlot: 'Lunch',
    guests: '0',
    menuItems: 'Thali',
  });
  assert.equal(badGuests.isValid, false);
  assert.ok(badGuests.errors.guests);

  const validNoGuests = validateOrderForm({
    customerName: 'Joshi Lunch',
    mealSlot: 'Lunch',
    guests: '',
    menuItems: 'Dal, Bhat, Rotli, Shaak',
  });
  assert.equal(validNoGuests.isValid, true);
  assert.equal(validNoGuests.parsedGuests, undefined);

  const validWithGuests = validateOrderForm({
    customerName: 'Joshi Lunch',
    mealSlot: 'Lunch',
    guests: '150',
    menuItems: 'Dal, Bhat, Rotli, Shaak',
  });
  assert.equal(validWithGuests.isValid, true);
  assert.equal(validWithGuests.parsedGuests, 150);
});

test('loadOrders seeds 2 sample orders on today only when storage is empty, and respects empty saved array', () => {
  const storage = createMemoryStorage();
  const initial = loadOrders(storage, '2026-11-27');
  assert.equal(initial.length, 2);
  assert.equal(initial[0].date, '2026-11-27');
  assert.equal(initial[1].date, '2026-11-27');
  assert.ok(storage.getItem(STORAGE_KEY) !== null);

  // Deleting all orders persists [] and does not re-seed on reload
  saveOrders(storage, []);
  const afterClear = loadOrders(storage, '2026-11-27');
  assert.equal(afterClear.length, 0);
});

test('getYearRange and getMonthlyOrderCountsForYear produce expected scrollable picker data', () => {
  const years = getYearRange(2026, 2, 3);
  assert.deepEqual(years, [2024, 2025, 2026, 2027, 2028, 2029]);

  const sample: CateringOrder[] = [
    ...createSeedOrders('2026-11-27'),
    {
      id: 'jan-1',
      date: '2026-01-14',
      customerName: 'Uttarayan Snacks',
      mealSlot: 'Hi-Tea / Snacks',
      menuItems: 'Undhiyu & Jalebi',
      createdAt: 1,
      updatedAt: 1,
    },
    {
      id: 'other-yr',
      date: '2027-11-05',
      customerName: 'Next Year Event',
      mealSlot: 'Dinner',
      menuItems: 'Thali',
      createdAt: 2,
      updatedAt: 2,
    },
  ];

  const counts2026 = getMonthlyOrderCountsForYear(sample, 2026);
  assert.equal(counts2026.length, 12);
  assert.equal(counts2026[0], 1); // January
  assert.equal(counts2026[10], 2); // November
  assert.equal(counts2026[11], 0); // December
});

test('filterOrdersByQuery matches customer names, menu keywords, and multi-word queries', () => {
  const orders = createSeedOrders('2026-11-28');

  // Empty/whitespace returns all orders
  assert.equal(filterOrdersByQuery(orders, '   ').length, 2);

  // Customer name match (case-insensitive)
  const byCustomer = filterOrdersByQuery(orders, 'patel');
  assert.equal(byCustomer.length, 1);
  assert.ok(byCustomer[0].customerName.includes('Patel'));

  // Menu keyword match
  const byMenu = filterOrdersByQuery(orders, 'undhiyu');
  assert.equal(byMenu.length, 1);
  assert.ok(byMenu[0].customerName.includes('Mehta'));

  // Multi-word across customer name + menu item
  const multiWord = filterOrdersByQuery(orders, 'mehta mohanthal');
  assert.equal(multiWord.length, 1);
  assert.ok(multiWord[0].customerName.includes('Mehta'));

  // Non-matching query
  assert.equal(filterOrdersByQuery(orders, 'sushi').length, 0);

  // Snippet prioritizes matching line
  const snippet = getMatchingMenuSnippet(orders[1].menuItems, 'biryani');
  assert.ok(snippet.toLowerCase().includes('biryani'));

  // Sorting orders newest date first
  const sorted = sortSearchResults([
    { ...orders[0], id: 'older', date: '2026-10-05' },
    { ...orders[1], id: 'newer', date: '2026-12-12' },
  ]);
  assert.equal(sorted[0].id, 'newer');
  assert.equal(sorted[1].id, 'older');
});
