# BYNGE Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants & Relational Map

- **Master Source of Truth**: `/users/{userId}` is the root owner document for each authenticated BYNGE account (`userId == request.auth.uid`).
- **PII Isolation**: `/users/{userId}` contains `email` and `photoURL`. Read and write access is strictly limited to the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). No blanket `isSignedIn()` reads or collection-level `list` on `/users` exist.
- **Cross-Device Streaming Providers** (`/users/{userId}/providers/{providerId}`):
  - Cannot be created or updated unless the parent `/users/{userId}` document exists (Master Gate via `exists()`).
  - `ownerId` must equal `request.auth.uid` and is immutable on update.
  - `id` must match `{providerId}` and satisfy `^[a-zA-Z0-9_\-]+$` (max 64 chars).
  - `url` must start with `http://` or `https://` and be <= 500 chars.
  - `list` queries strictly verify `resource.data.ownerId == request.auth.uid` with zero `get()`/`exists()` calls.
- **Cross-Device Watchlist** (`/users/{userId}/watchlist/{itemKey}`):
  - Cannot be created or updated unless the parent `/users/{userId}` document exists (Master Gate via `exists()`).
  - `itemKey` must match `{itemKey}` and satisfy `^(movie|tv)_[0-9]+$`.
  - `ownerId` must equal `request.auth.uid` and is immutable on update.
  - `genres` array strictly bounded (`size() <= 10`) with element type guard.
  - `list` queries strictly verify `resource.data.ownerId == request.auth.uid` with zero `get()`/`exists()` calls.
- **Temporal Integrity**: `createdAt == request.time` on create (and immutable on update); `updatedAt == request.time` on create and update.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)

1. **Identity Spoofing on User Create**: Auth UID `alice` tries to create `/users/bob` with `uid: "bob"`.
2. **Shadow Field Injection on User Profile**: Auth UID `alice` creates `/users/alice` with extra field `isAdmin: true` or `role: "superadmin"`.
3. **Unverified Email Write**: Auth token with `email_verified: false` tries to create `/users/alice`.
4. **Cross-User PII Read**: Auth UID `bob` attempts `get` on `/users/alice`.
5. **Users Collection Scraping**: Auth UID `bob` attempts `list` on `/users`.
6. **Provider Ownership Hijack**: Auth UID `alice` creates `/users/alice/providers/netflix` with `ownerId: "bob"`.
7. **Orphaned Subcollection Write**: Auth UID `alice` creates `/users/alice/providers/netflix` before `/users/alice` exists.
8. **XSS / Javascript Protocol URL Injection**: Auth UID `alice` creates provider with `url: "javascript:alert(1)"`.
9. **Path Variable ID Poisoning**: Auth UID `alice` creates `/users/alice/providers/../../evil$id` or a 500-char provider ID.
10. **Denial-of-Wallet Oversized String**: Auth UID `alice` updates `displayName` to a 50,000-character string or `searchHistory` with 50 items.
11. **Immutable Field Tampering**: Auth UID `alice` updates `/users/alice/providers/bingr` attempting to mutate `createdAt` or `ownerId` or `id`.
12. **Client-Spoofed Timestamp**: Auth UID `alice` creates `/users/alice/watchlist/movie_550` with a hardcoded past timestamp instead of `serverTimestamp()`.
