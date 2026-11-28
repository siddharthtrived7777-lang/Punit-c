import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { KHATABOOK_LIMITS, roundMoney } from './ledgerUtils';
import { createKhatabookId } from './storage';
import { EntryType, KhatabookEntry, KhatabookParty, PartyType } from './types';

function sanitizeId(prefix: 'pty' | 'ent', candidate?: string): string {
  if (
    candidate &&
    candidate.length >= 1 &&
    candidate.length <= 128 &&
    KHATABOOK_LIMITS.ID_PATTERN.test(candidate)
  ) {
    return candidate;
  }
  return createKhatabookId(prefix).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
}

function toEpochMs(value: unknown, fallback: number): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return fallback;
}

export function subscribeToKhatabookParties(
  uid: string,
  onParties: (parties: KhatabookParty[]) => void,
  onFatalError: (err: Error) => void
): () => void {
  const path = 'khatabook_parties';
  const q = query(collection(db, path), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const now = Date.now();
      const items: KhatabookParty[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (
          typeof data.name !== 'string' ||
          typeof data.phone !== 'string' ||
          (data.type !== 'customer' && data.type !== 'supplier')
        ) {
          return;
        }
        items.push({
          id: docSnap.id,
          name: data.name,
          phone: data.phone,
          type: data.type,
          createdAt: toEpochMs(data.createdAt, now),
          updatedAt: toEpochMs(data.updatedAt, now),
        });
      });
      onParties(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeToKhatabookEntries(
  uid: string,
  onEntries: (entries: KhatabookEntry[]) => void,
  onFatalError: (err: Error) => void
): () => void {
  const path = 'khatabook_entries';
  const q = query(collection(db, path), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const now = Date.now();
      const items: KhatabookEntry[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (
          typeof data.partyId !== 'string' ||
          (data.type !== 'gave' && data.type !== 'got') ||
          typeof data.amount !== 'number' ||
          !Number.isFinite(data.amount) ||
          data.amount <= 0 ||
          typeof data.note !== 'string' ||
          typeof data.date !== 'string' ||
          !KHATABOOK_LIMITS.DATE_PATTERN.test(data.date)
        ) {
          return;
        }
        items.push({
          id: docSnap.id,
          partyId: data.partyId,
          type: data.type,
          amount: roundMoney(data.amount),
          note: data.note,
          date: data.date,
          ...(typeof data.billPhoto === 'string' && data.billPhoto.length > 0
            ? { billPhoto: data.billPhoto }
            : {}),
          createdAt: toEpochMs(data.createdAt, now),
          updatedAt: toEpochMs(data.updatedAt, now),
        });
      });
      onEntries(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createFirestoreParty(
  uid: string,
  input: { id?: string; name: string; phone: string; type: PartyType }
): Promise<string> {
  const partyId = sanitizeId('pty', input.id);
  const path = `khatabook_parties/${partyId}`;

  const payload = {
    ownerId: uid,
    name: input.name.trim().slice(0, KHATABOOK_LIMITS.NAME_MAX),
    phone: input.phone.trim().slice(0, KHATABOOK_LIMITS.PHONE_MAX),
    type: input.type,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'khatabook_parties', partyId), payload);
    return partyId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreParty(
  partyId: string,
  input: { name: string; phone: string; type: PartyType }
): Promise<void> {
  const path = `khatabook_parties/${partyId}`;
  try {
    await updateDoc(doc(db, 'khatabook_parties', partyId), {
      name: input.name.trim().slice(0, KHATABOOK_LIMITS.NAME_MAX),
      phone: input.phone.trim().slice(0, KHATABOOK_LIMITS.PHONE_MAX),
      type: input.type,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreParty(
  partyId: string,
  entryIdsForParty: string[]
): Promise<void> {
  for (const entryId of entryIdsForParty) {
    await deleteFirestoreEntry(entryId);
  }
  const path = `khatabook_parties/${partyId}`;
  try {
    await deleteDoc(doc(db, 'khatabook_parties', partyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createFirestoreEntry(
  uid: string,
  input: {
    id?: string;
    partyId: string;
    type: EntryType;
    amount: number;
    note: string;
    date: string;
    billPhoto?: string;
  }
): Promise<string> {
  const entryId = sanitizeId('ent', input.id);
  const path = `khatabook_entries/${entryId}`;

  const payload: Record<string, unknown> = {
    ownerId: uid,
    partyId: input.partyId,
    type: input.type,
    amount: Math.min(KHATABOOK_LIMITS.AMOUNT_MAX, Math.max(0.01, roundMoney(input.amount))),
    note: input.note.trim().slice(0, KHATABOOK_LIMITS.NOTE_MAX),
    date: input.date.trim().slice(0, 10),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (
    typeof input.billPhoto === 'string' &&
    input.billPhoto.length > 0 &&
    input.billPhoto.length <= KHATABOOK_LIMITS.BILL_PHOTO_MAX_CHARS
  ) {
    payload.billPhoto = input.billPhoto;
  }

  try {
    await setDoc(doc(db, 'khatabook_entries', entryId), payload);
    return entryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFirestoreEntry(entryId: string): Promise<void> {
  const path = `khatabook_entries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'khatabook_entries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Seeds or restores parties & entries into Firestore.
 * Strictly creates all parties BEFORE their entries to satisfy the Firestore Master Gate rule.
 */
export async function uploadKhatabookToCloud(
  uid: string,
  parties: KhatabookParty[],
  entries: KhatabookEntry[]
): Promise<void> {
  const idMap = new Map<string, string>();
  const prefix = uid.slice(0, 8);

  for (const party of parties) {
    const cloudPartyId = sanitizeId('pty', `${prefix}-${party.id.slice(0, 48)}`);
    await createFirestoreParty(uid, {
      id: cloudPartyId,
      name: party.name,
      phone: party.phone,
      type: party.type,
    });
    idMap.set(party.id, cloudPartyId);
  }

  for (const entry of entries) {
    const mappedPartyId = idMap.get(entry.partyId);
    if (!mappedPartyId) continue;
    const cloudEntryId = sanitizeId('ent', `${prefix}-${entry.id.slice(0, 48)}`);
    await createFirestoreEntry(uid, {
      id: cloudEntryId,
      partyId: mappedPartyId,
      type: entry.type,
      amount: entry.amount,
      note: entry.note,
      date: entry.date,
      billPhoto: entry.billPhoto,
    });
  }
}
