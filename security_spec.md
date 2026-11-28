# Firestore Security Specification — Punit Caterers

## 1. Data Invariants & Relationship Mapping

- **Master Source of Truth**: `/users/{userId}` holds the authenticated owner's private profile (`uid`, `email`, `displayName`, `createdAt`, `updatedAt`).
- **Orders Ownership**: Every document in `/orders/{orderId}` MUST have `ownerId == request.auth.uid`, and on `create` the parent `/users/{ownerId}` document MUST already exist (`exists(...)`).
- **Verified Identity**: All read and write operations require `request.auth != null && request.auth.token.email_verified == true`.
- **PII Isolation**: `/users/{userId}` contains `email`; `get` is restricted strictly to `userId == request.auth.uid`, and `list` is explicitly denied (`false`).
- **Secure List Queries**: `/orders/{orderId}` `allow list` enforces `resource.data.ownerId == request.auth.uid` directly without any `get()` or `exists()` lookups.
- **Temporal Integrity & Immutability**:
  - On `create`: `createdAt == request.time && updatedAt == request.time`.
  - On `update`: `createdAt == existing().createdAt`, `ownerId == existing().ownerId`, `updatedAt == request.time`.
  - On `/users/{userId}` update: `uid == existing().uid` and `createdAt == existing().createdAt`.
- **Strict Field Allowlists & Bounds** (synchronized verbatim with `firebase-blueprint.json`):
  - `isValidId(id)`: `id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$')`
  - `date`: `^\\d{4}-\\d{2}-\\d{2}$`, length 10
  - `customerName`: 1–120 chars
  - `mealSlot`: one of `['Breakfast', 'Lunch', 'Hi-Tea / Snacks', 'Dinner', 'Full Day']`, length <= 20
  - `guests` (optional): integer `1 <= guests <= 100000`
  - `menuItems`: 1–4000 chars

## 2. The "Dirty Dozen" Adversarial Payloads

All 12 payloads below MUST evaluate to `PERMISSION_DENIED`:

1. **Unauthenticated Read/Write**: Reading `/orders/ord-1` or creating `/orders/ord-1` with `auth == null`.
2. **Unverified Email Spoof**: Creating `/orders/ord-1` with `auth.uid == 'user-a'` and `auth.token.email_verified == false`.
3. **Cross-User Identity Spoofing (Create)**: Creating `/orders/ord-1` as `user-a` with `ownerId: 'user-b'`.
4. **Orphaned Order Create**: Creating `/orders/ord-1` as `user-a` when `/users/user-a` does not exist yet.
5. **Shadow / Ghost Field Injection (Create)**: Creating `/orders/ord-1` with an extra unlisted key `{ isAdmin: true }`.
6. **Shadow / Ghost Field Injection (Update)**: Updating `/orders/ord-1` with `{ customerName: 'New', role: 'admin' }`.
7. **Immutable Ownership Hijack (Update)**: Updating `/orders/ord-1` to change `ownerId` or `createdAt`.
8. **Client-Forged Timestamp**: Creating or updating `/orders/ord-1` with a client-supplied past/future `createdAt` or `updatedAt != request.time`.
9. **ID Poisoning**: Creating `/orders/` with a 200-char or invalid-character document ID (`'bad$id...'`).
10. **Value Poisoning (Oversized / Invalid Type)**: Updating `menuItems` with a 5000-char string, or setting `guests: "100"` (string instead of int) or `guests: 0`, or invalid `mealSlot: "Midnight"`.
11. **PII Blanket Read / User Enumeration**: `get` on `/users/user-b` as `user-a`, or `list` on `/users`.
12. **Unscoped Orders List Query**: `list` on `/orders` without restricting to `resource.data.ownerId == request.auth.uid`.
