import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CateringOrder, MEAL_SLOTS, MealSlot } from '../types/order';
import { createOrderId } from './storage';

/** Synchronized verbatim with firebase-blueprint.json */
export const BLUEPRINT_LIMITS = {
  CUSTOMER_NAME_MAX: 120,
  MENU_ITEMS_MAX: 4000,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 320,
  GUESTS_MIN: 1,
  GUESTS_MAX: 100000,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

function sanitizeOrderId(candidate?: string): string {
  if (
    candidate &&
    candidate.length >= 1 &&
    candidate.length <= 128 &&
    BLUEPRINT_LIMITS.ID_PATTERN.test(candidate)
  ) {
    return candidate;
  }
  const generated = createOrderId().replace(/[^a-zA-Z0-9_-]/g, '-');
  return generated.slice(0, 128);
}

function toEpochMs(value: unknown, fallback: number): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return fallback;
}

function isValidMealSlot(value: unknown): value is MealSlot {
  return typeof value === 'string' && (MEAL_SLOTS as readonly string[]).includes(value);
}

export async function ensureUserProfile(user: User): Promise<{ isNewUser: boolean }> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const safeEmail = (user.email ?? '').trim().slice(0, BLUEPRINT_LIMITS.EMAIL_MAX);
  const safeDisplayName = (
    user.displayName?.trim() ||
    safeEmail.split('@')[0] ||
    'Punit Caterers'
  ).slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);

  if (!existingSnap.exists()) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        email: safeEmail,
        displayName: safeDisplayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { isNewUser: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  const data = existingSnap.data();
  if (data.displayName !== safeDisplayName || data.email !== safeEmail) {
    try {
      await updateDoc(userRef, {
        email: safeEmail,
        displayName: safeDisplayName,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  return { isNewUser: false };
}

export function subscribeToUserOrders(
  uid: string,
  onOrders: (orders: CateringOrder[]) => void,
  onFatalError: (err: Error) => void
): () => void {
  const ordersPath = 'orders';
  const q = query(collection(db, ordersPath), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const now = Date.now();
      const items: CateringOrder[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (
          typeof data.date !== 'string' ||
          !BLUEPRINT_LIMITS.DATE_PATTERN.test(data.date) ||
          typeof data.customerName !== 'string' ||
          !isValidMealSlot(data.mealSlot) ||
          typeof data.menuItems !== 'string'
        ) {
          return;
        }
        items.push({
          id: docSnap.id,
          date: data.date,
          customerName: data.customerName,
          mealSlot: data.mealSlot,
          guests:
            typeof data.guests === 'number' && Number.isInteger(data.guests) && data.guests > 0
              ? data.guests
              : undefined,
          menuItems: data.menuItems,
          createdAt: toEpochMs(data.createdAt, now),
          updatedAt: toEpochMs(data.updatedAt, now),
        });
      });
      onOrders(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      } catch (wrapped) {
        onFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createFirestoreOrder(
  uid: string,
  input: {
    id?: string;
    date: string;
    customerName: string;
    mealSlot: MealSlot;
    guests?: number;
    menuItems: string;
  }
): Promise<string> {
  const orderId = sanitizeOrderId(input.id);
  const path = `orders/${orderId}`;

  const payload: Record<string, unknown> = {
    ownerId: uid,
    date: input.date.trim().slice(0, 10),
    customerName: input.customerName.trim().slice(0, BLUEPRINT_LIMITS.CUSTOMER_NAME_MAX),
    mealSlot: input.mealSlot,
    menuItems: input.menuItems.trim().slice(0, BLUEPRINT_LIMITS.MENU_ITEMS_MAX),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (
    typeof input.guests === 'number' &&
    Number.isInteger(input.guests) &&
    input.guests >= BLUEPRINT_LIMITS.GUESTS_MIN &&
    input.guests <= BLUEPRINT_LIMITS.GUESTS_MAX
  ) {
    payload.guests = input.guests;
  }

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreOrder(
  orderId: string,
  input: {
    customerName: string;
    mealSlot: MealSlot;
    guests?: number;
    menuItems: string;
  }
): Promise<void> {
  const path = `orders/${orderId}`;
  const payload: Record<string, unknown> = {
    customerName: input.customerName.trim().slice(0, BLUEPRINT_LIMITS.CUSTOMER_NAME_MAX),
    mealSlot: input.mealSlot,
    menuItems: input.menuItems.trim().slice(0, BLUEPRINT_LIMITS.MENU_ITEMS_MAX),
    updatedAt: serverTimestamp(),
  };

  if (
    typeof input.guests === 'number' &&
    Number.isInteger(input.guests) &&
    input.guests >= BLUEPRINT_LIMITS.GUESTS_MIN &&
    input.guests <= BLUEPRINT_LIMITS.GUESTS_MAX
  ) {
    payload.guests = input.guests;
  } else {
    payload.guests = deleteField();
  }

  try {
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialCloudOrders(
  uid: string,
  ordersToUpload: CateringOrder[]
): Promise<void> {
  for (const order of ordersToUpload) {
    await createFirestoreOrder(uid, {
      id: `${uid.slice(0, 8)}-${sanitizeOrderId(order.id).slice(0, 48)}`,
      date: order.date,
      customerName: order.customerName,
      mealSlot: order.mealSlot,
      guests: order.guests,
      menuItems: order.menuItems,
    });
  }
}
