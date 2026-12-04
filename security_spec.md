# NEXUS Career OS — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Zero Blanket Access / Default Deny:** Any unmatched path under `/databases/{database}/documents` is unconditionally denied for both reads and writes.
2. **Strict PII Isolation (`users/{userId}`):** Account documents store student `email` and `displayName`. `get` is restricted strictly to `request.auth.uid == userId`. `list` is unconditionally `false` to prevent user directory scraping.
3. **Master Gate Relational Sync (`users/{userId}/workspaces/{workspaceId}`):** A workspace document cannot be read, created, updated, or deleted unless the parent `/users/{userId}` account document exists and its `uid` strictly matches `request.auth.uid`.
4. **Verified Identity Writes:** All `create`, `update`, and `delete` operations require `request.auth != null && request.auth.token.email_verified == true && request.auth.uid == userId`.
5. **Immutable Ownership & Creation Timestamps:** `uid`, `ownerId`, and `createdAt` can never be mutated after creation. `createdAt` (on create) and `updatedAt` (on create/update) must strictly equal `request.time`.
6. **Strict Schema & Volumetric Bounds:** Shadow keys are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update. Every string has explicit `.size()` bounds, document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every array is bounded (`careerRecommendations <= 15`, `roadmap <= 60`, `projects <= 40`, `opportunities <= 60`, `weeklyActivityHours <= 14`, `chatHistory <= 100`, `decisionHistory <= 100`) with element type verification.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Category | Target Path & Operation | Malicious Payload / Context | Expected Result |
| :- | :-- | :-- | :-- | :-- |
| 1 | Unauthenticated Read | `GET /users/uid_a` | `auth = null` | `PERMISSION_DENIED` |
| 2 | Cross-User PII Theft | `GET /users/uid_b` | `auth.uid = 'uid_a', email_verified = true` | `PERMISSION_DENIED` |
| 3 | User Collection Scraping | `LIST /users` | `auth.uid = 'uid_a', email_verified = true` | `PERMISSION_DENIED` |
| 4 | Unverified Email Spoof Write | `CREATE /users/uid_a` | `auth.uid = 'uid_a', email_verified = false` | `PERMISSION_DENIED` |
| 5 | Identity Spoofing (`uid` mismatch) | `CREATE /users/uid_a` | `{ "uid": "uid_victim", "email": "a@b.com", ... }` | `PERMISSION_DENIED` |
| 6 | Shadow Field / Privilege Escalation | `CREATE /users/uid_a` | `{ "uid": "uid_a", ..., "isAdmin": true, "role": "superadmin" }` | `PERMISSION_DENIED` |
| 7 | Path Variable ID Poisoning | `CREATE /users/uid_a/workspaces/bad$id..//1500chars` | Invalid characters / >128 char doc ID | `PERMISSION_DENIED` |
| 8 | Orphaned Workspace Write (No Parent Account) | `CREATE /users/uid_a/workspaces/primary` | Parent `/users/uid_a` does not exist | `PERMISSION_DENIED` |
| 9 | Client Timestamp Forgery | `CREATE /users/uid_a/workspaces/primary` | `createdAt: "2020-01-01T00:00:00Z"` (not `request.time`) | `PERMISSION_DENIED` |
| 10 | Immortal Field Tampering (`ownerId` / `createdAt`) | `UPDATE /users/uid_a/workspaces/primary` | Mutates `ownerId` or `createdAt` | `PERMISSION_DENIED` |
| 11 | Array Resource Exhaustion (Denial of Wallet) | `UPDATE /users/uid_a/workspaces/primary` | `chatHistory` with 101 items or non-map element `[ "string" ]` | `PERMISSION_DENIED` |
| 12 | Value Poisoning on Allowed Key | `UPDATE /users/uid_a/workspaces/primary` | Updates `profile` to `"not-a-map"` or `name` > 100 chars | `PERMISSION_DENIED` |
