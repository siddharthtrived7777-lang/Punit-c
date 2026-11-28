import { CateringOrder, MEAL_SLOT_ORDER } from '../types/order';

export const MONTH_NAMES_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const MONTH_NAMES_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const WEEKDAY_NAMES_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function parseDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function addDays(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return toDateKey(date);
}

export function getYearMonthFromDateKey(dateKey: string): { year: number; monthIndex: number } {
  const [yearStr, monthStr] = dateKey.split('-');
  return {
    year: Number(yearStr),
    monthIndex: Number(monthStr) - 1,
  };
}

export function stepMonth(
  year: number,
  monthIndex: number,
  delta: number
): { year: number; monthIndex: number } {
  const d = new Date(year, monthIndex + delta, 1, 12, 0, 0, 0);
  return {
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
  };
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return `${MONTH_NAMES_LONG[monthIndex]} ${year}`;
}

export function formatFullDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const weekday = WEEKDAY_NAMES_LONG[d.getDay()];
  const day = d.getDate();
  const month = MONTH_NAMES_SHORT[d.getMonth()];
  const year = d.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatDateParts(dateKey: string): {
  weekday: string;
  dateLabel: string;
} {
  const d = parseDateKey(dateKey);
  return {
    weekday: WEEKDAY_NAMES_LONG[d.getDay()],
    dateLabel: `${d.getDate()} ${MONTH_NAMES_SHORT[d.getMonth()]} ${d.getFullYear()}`,
  };
}

export function getMonthGrid(
  year: number,
  monthIndex: number,
  todayKey: string = getTodayKey()
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0, 0).getDate();
  const totalSlots = startWeekday + daysInMonth > 35 ? 42 : 35;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const dayOffset = i - startWeekday;
    const cellDate = new Date(year, monthIndex, 1 + dayOffset, 12, 0, 0, 0);
    const dateKey = toDateKey(cellDate);
    cells.push({
      dateKey,
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === monthIndex && cellDate.getFullYear() === year,
      isToday: dateKey === todayKey,
    });
  }
  return cells;
}

export function getOrdersForDate(orders: CateringOrder[], dateKey: string): CateringOrder[] {
  return orders
    .filter((order) => order.date === dateKey)
    .sort((a, b) => {
      const slotDiff = MEAL_SLOT_ORDER[a.mealSlot] - MEAL_SLOT_ORDER[b.mealSlot];
      if (slotDiff !== 0) return slotDiff;
      return a.createdAt - b.createdAt;
    });
}

export function getMonthOrderCount(
  orders: CateringOrder[],
  year: number,
  monthIndex: number
): number {
  const prefix = `${year}-${pad2(monthIndex + 1)}-`;
  return orders.reduce((count, order) => (order.date.startsWith(prefix) ? count + 1 : count), 0);
}

export function getOrderCountsByDate(orders: CateringOrder[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const order of orders) {
    counts[order.date] = (counts[order.date] ?? 0) + 1;
  }
  return counts;
}

export function formatOrderCountLabel(count: number): string {
  return count === 1 ? '1 order' : `${count} orders`;
}

export function getYearRange(
  anchorYear: number,
  yearsBefore: number = 10,
  yearsAfter: number = 15
): number[] {
  const start = anchorYear - yearsBefore;
  const end = anchorYear + yearsAfter;
  const years: number[] = [];
  for (let y = start; y <= end; y++) {
    years.push(y);
  }
  return years;
}

export function getMonthlyOrderCountsForYear(
  orders: CateringOrder[],
  year: number
): number[] {
  const counts = Array.from({ length: 12 }, () => 0);
  const yearPrefix = `${year}-`;
  for (const order of orders) {
    if (!order.date.startsWith(yearPrefix)) continue;
    const monthNum = Number(order.date.slice(5, 7));
    if (monthNum >= 1 && monthNum <= 12) {
      counts[monthNum - 1] += 1;
    }
  }
  return counts;
}
