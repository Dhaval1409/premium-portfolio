# Security Specification — Gmail-Authenticated Admin Dashboard & Editorial CMS

## 1. Data Invariants
1. **Verified Gmail Admin Gate**: Only users authenticated via Google Sign-In with `request.auth.token.email_verified == true` whose email matches the bootstrapped primary admin (`dhavalbofar@gmail.com`) or exists in `/settings/access.allowedEmails` (bounded to <= 10 emails) may perform administrative reads (`messages`, `settings/access`, draft `blogs`) or writes (`blogs`, `projects`, `settings/access`).
2. **Zero PII Leakage**: Neither `/settings/access` (admin Gmail allowlist) nor `/messages/{messageId}` (visitor contact emails and messages) may ever be read by anonymous or non-admin authenticated users.
3. **Strict Schema & No Shadow Fields**: Every create and update across `settings`, `blogs`, `projects`, and `messages` enforces explicit `hasAll`, `hasOnly`, `affectedKeys().hasOnly(...)`, string `.size()` bounds, array `.size()` bounds, and server timestamp integrity (`request.time`).
4. **Immutable Provenance**: `authorUid` and `createdAt` are immutable after document creation; `updatedAt` must equal `request.time`.
5. **Path ID Hardening**: Single-document operations validate document IDs with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).
6. **Public Read Isolation**: Public `get` and `list` on `blogs` are strictly scoped to `resource.data.status == 'published'`, and on `projects` to `resource.data.published == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Spoof**: Authenticated token with `email: "dhavalbofar@gmail.com"` and `email_verified: false` attempting `get /settings/access` or `create /blogs/spoof-post`. -> MUST RETURN `PERMISSION_DENIED`.
2. **Unauthorized Gmail Blog Write**: Verified non-admin user (`intruder@gmail.com`) attempting `create /blogs/hack-post`. -> MUST RETURN `PERMISSION_DENIED`.
3. **Admin Allowlist Escalation**: Non-admin user attempting `update /settings/access` to append `intruder@gmail.com` into `allowedEmails`. -> MUST RETURN `PERMISSION_DENIED`.
4. **PII Read on Contact Inbox**: Non-admin authenticated user attempting `get /messages/msg-1` or `list /messages`. -> MUST RETURN `PERMISSION_DENIED`.
5. **PII Read on Admin Allowlist**: Non-admin authenticated user attempting `get /settings/access`. -> MUST RETURN `PERMISSION_DENIED`.
6. **Draft Blog Scraping**: Unauthenticated or non-admin user attempting `get /blogs/secret-draft` or unfiltered `list /blogs` where `status == 'draft'`. -> MUST RETURN `PERMISSION_DENIED`.
7. **Shadow Field Injection on Blog Create**: Admin attempting `create /blogs/shadow-test` with extra ghost key `isSuperVerified: true`. -> MUST RETURN `PERMISSION_DENIED`.
8. **Author UID Spoofing**: Admin attempting `create /blogs/spoof-uid` with `authorUid: "someone-else-uid"`. -> MUST RETURN `PERMISSION_DENIED`.
9. **Immutable Timestamp Tampering**: Admin attempting `update /blogs/existing-post` while modifying `createdAt` or providing a client-forged `updatedAt != request.time`. -> MUST RETURN `PERMISSION_DENIED`.
10. **ID Poisoning Attack**: Admin attempting `create /blogs/invalid$id..with..chars` or a 200-char ID. -> MUST RETURN `PERMISSION_DENIED`.
11. **Value & Array Size Poisoning**: Admin attempting `create /blogs/huge-tags` with 25 tags (exceeds max 15) or `settings/access` with 15 `allowedEmails` (exceeds max 10). -> MUST RETURN `PERMISSION_DENIED`.
12. **Contact Form Status Forgery & Shadow Keys**: Visitor attempting `create /messages/msg-forge` with `status: "archived"` or extra field `adminNote: "trusted"`. -> MUST RETURN `PERMISSION_DENIED`.
