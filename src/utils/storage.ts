import { CateringOrder, MEAL_SLOTS, MealSlot } from '../types/order';
import { getTodayKey } from './dateUtils';

export const STORAGE_KEY = 'punit_caterers_orders_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createSeedOrders(todayKey: string = getTodayKey()): CateringOrder[] {
  const now = Date.now();
  return [
    {
      id: `seed-lunch-${todayKey}`,
      date: todayKey,
      customerName: 'Mehta Family — Griha Pravesh',
      mealSlot: 'Lunch',
      guests: 120,
      menuItems: [
        'Kesar Mohanthal & Live Jalebi',
        'Farsan: Khaman Dhokla & Methi Gota',
        'Undhiyu & Paneer Butter Masala',
        'Puri, Phulka Roti & Masala Khichdi',
        'Gujarati Dal, Steamed Rice & Kadhi',
        'Roasted Papad, Green Salad & Chaas',
      ].join('\n'),
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
      id: `seed-dinner-${todayKey}`,
      date: todayKey,
      customerName: 'Patel Engagement Reception',
      mealSlot: 'Dinner',
      guests: 250,
      menuItems: [
        'Welcome Drink: Fresh Mint Mojito & Rose Sharbat',
        'Starters: Paneer Tikka, Veg Hara Bhara Kabab, Crispy Corn',
        'Main Course: Kaju Curry, Veg Kolhapuri, Dal Makhani',
        'Breads: Butter Naan, Lachha Paratha & Tandoori Roti',
        'Rice: Veg Dum Biryani with Boondi Raita',
        'Desserts: Warm Gulab Jamun & Kesar Pista Ice Cream',
      ].join('\n'),
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
  ];
}

function isValidMealSlot(value: unknown): value is MealSlot {
  return typeof value === 'string' && (MEAL_SLOTS as readonly string[]).includes(value);
}

function isValidOrder(item: unknown): item is CateringOrder {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(candidate.date) &&
    typeof candidate.customerName === 'string' &&
    isValidMealSlot(candidate.mealSlot) &&
    typeof candidate.menuItems === 'string' &&
    (candidate.guests === undefined ||
      (typeof candidate.guests === 'number' && Number.isFinite(candidate.guests)))
  );
}

export function loadOrders(
  storage: StorageLike | null = typeof window !== 'undefined' ? window.localStorage : null,
  todayKey: string = getTodayKey()
): CateringOrder[] {
  if (!storage) {
    return createSeedOrders(todayKey);
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createSeedOrders(todayKey);
      saveOrders(storage, seeded);
      return seeded;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = createSeedOrders(todayKey);
      saveOrders(storage, seeded);
      return seeded;
    }

    return parsed.filter(isValidOrder);
  } catch {
    const seeded = createSeedOrders(todayKey);
    saveOrders(storage, seeded);
    return seeded;
  }
}

export function saveOrders(
  storage: StorageLike | null,
  orders: CateringOrder[]
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(orders));
    return true;
  } catch {
    return false;
  }
}

export function createOrderId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
