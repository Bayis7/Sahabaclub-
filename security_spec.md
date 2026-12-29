# Sahabaclub Security Specification

## 1. Data Invariants
1. **Public Read / Admin Write Content**: `events`, `gallery`, and published `stories` (`published == true`) are publicly readable; only verified admins may create, update, or delete them.
2. **PII Isolation**: `events/{eventId}/registrations`, `members`, `contact_messages`, and `newsletter_subscribers` contain PII (names, emails, phones, emergency contacts). They are write-only (create) for the public and strictly readable/listable/updatable/deletable ONLY by verified admins.
3. **Master Gate on Registrations**: Every registration under `/events/{eventId}/registrations/{registrationId}` must match the path `eventId`, require `agreedToGuidelines == true`, enforce `status == 'Confirmed'` on creation, and verify via `get()` that the parent event exists and has `status == 'Registration Open'`.
4. **Immutable Timestamps & Keys**: `createdAt` must equal `request.time` on creation and cannot be changed on update. `updatedAt` must equal `request.time` on create and update.
5. **Email Verification for Admin**: Bootstrapped admin email (`bayisbasheer@gmail.com`) is only granted admin access when `request.auth.token.email_verified == true`. No unverified email spoofing is allowed.
6. **Strict Schema / Zero Shadow Fields**: Every `create` uses `hasAll()` + `hasOnly()`; every `update` uses `affectedKeys().hasOnly()` and invokes `isValid[Entity]()`.
7. **Path ID Hardening**: Single-document operations validate `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`).
8. **Array Bounds**: `galleryImages` (max 12, first element string when non-empty) and `interests` (1..8, first element string).

## 2. Dirty Dozen Malicious Payloads
1. **Shadow Field Injection on Event**: `{ ...validEvent, isOfficial: true }` -> DENIED (`hasOnly`).
2. **Unverified Admin Email Spoof**: Auth token with `email: "bayisbasheer@gmail.com"`, `email_verified: false` reading `/members` -> DENIED.
3. **PII Scraping on Members**: Anonymous or non-admin `list` on `/members` -> DENIED.
4. **PII Scraping on Contact Messages**: Anonymous or non-admin `get` on `/contact_messages/{id}` -> DENIED.
5. **Registration on Closed/Historical Event**: Creating registration under `FAJR RUN 002` (`status: 'Completed'`) -> DENIED (`parent status == 'Registration Open'`).
6. **Self-Approved Membership**: Submitting `/members/{id}` with `applicationStatus: 'Approved'` -> DENIED (must be `'Pending'`).
7. **Mismatched Path eventId**: Creating `/events/evt_a/registrations/r1` with `{ eventId: 'evt_b' }` -> DENIED.
8. **Forged Client Timestamp**: Creating `/contact_messages/m1` with `createdAt: "2020-01-01T00:00:00Z"` -> DENIED (`request.time`).
9. **Consent Bypass**: Submitting `/members/{id}` with `consent: false` or registration with `agreedToGuidelines: false` -> DENIED.
10. **ID Poisoning**: Document ID > 128 chars or containing spaces/special chars on `/contact_messages/{id}` -> DENIED (`isValidId`).
11. **Draft Story Exposure**: Public `get` on `/stories/{id}` where `published == false` -> DENIED.
12. **Unbounded Array / Wrong Type**: Event `galleryImages` with 15 items or non-string first item -> DENIED.
