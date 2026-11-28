import { CateringOrder, MEAL_SLOT_ORDER } from '../types/order';

/**
 * Filters orders by matching all whitespace-separated query keywords (case-insensitive)
 * against the customer/event name and menu items.
 */
export function filterOrdersByQuery(
  orders: CateringOrder[],
  rawQuery: string
): CateringOrder[] {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) return orders;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return orders;

  return orders.filter((order) => {
    const haystack = `${order.customerName}\n${order.menuItems}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Sorts search matches newest date first, then chronologically by meal slot.
 */
export function sortSearchResults(orders: CateringOrder[]): CateringOrder[] {
  return [...orders].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    const slotDiff = MEAL_SLOT_ORDER[a.mealSlot] - MEAL_SLOT_ORDER[b.mealSlot];
    if (slotDiff !== 0) return slotDiff;
    return a.createdAt - b.createdAt;
  });
}

/**
 * Returns a concise single-line menu preview prioritizing the line that matches the search query.
 */
export function getMatchingMenuSnippet(menuItems: string, rawQuery: string): string {
  const lines = menuItems
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return '';

  const tokens = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length > 0) {
    const matchedLine = lines.find((line) => {
      const lower = line.toLowerCase();
      return tokens.some((token) => lower.includes(token));
    });
    if (matchedLine) return matchedLine;
  }

  return lines.slice(0, 2).join(' · ');
}
