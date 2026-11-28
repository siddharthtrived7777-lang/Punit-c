export type MealSlot =
  | 'Breakfast'
  | 'Lunch'
  | 'Hi-Tea / Snacks'
  | 'Dinner'
  | 'Full Day';

export const MEAL_SLOTS: readonly MealSlot[] = [
  'Breakfast',
  'Lunch',
  'Hi-Tea / Snacks',
  'Dinner',
  'Full Day',
] as const;

export const MEAL_SLOT_ORDER: Record<MealSlot, number> = {
  Breakfast: 0,
  Lunch: 1,
  'Hi-Tea / Snacks': 2,
  Dinner: 3,
  'Full Day': 4,
};

export interface CateringOrder {
  id: string;
  /** Local date key in YYYY-MM-DD format */
  date: string;
  customerName: string;
  mealSlot: MealSlot;
  guests?: number;
  menuItems: string;
  createdAt: number;
  updatedAt: number;
}

export interface OrderFormValues {
  customerName: string;
  mealSlot: MealSlot;
  guests: string;
  menuItems: string;
}

export interface OrderFormErrors {
  customerName?: string;
  guests?: string;
  menuItems?: string;
}

export interface ToastItem {
  id: string;
  message: string;
}
