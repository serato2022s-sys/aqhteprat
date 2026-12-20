# Security Specification — إتقان (Quran Examination Platform)

## 1. Data Invariants
1. **Identity & Verification**: Every read and write requires an authenticated Firebase user with `request.auth.token.email_verified == true`.
2. **RBAC Anti-Escalation**: Only the bootstrapped verified admin email (`serato2022s@gmail.com`) or an existing record in `/admins/{uid}` grants admin privileges. Non-admin users can only create `/users/{uid}` with `role == "examiner"` and cannot modify `role` on update.
3. **Owner Isolation**: Students and exams carry an immutable `ownerId == request.auth.uid`. List and get queries enforce `resource.data.ownerId == request.auth.uid || isAdmin()`.
4. **Master Gate for Subcollections**: `/exams/{examId}/questions/{questionId}` requires the parent `/exams/{examId}` document to exist (or exist after batch commit via `getAfter()`) and belong to `request.auth.uid` or an admin.
5. **Relational Integrity**: Creating `/exams/{examId}` verifies via `exists()` and `get()` that `studentId` exists in `/students/` and belongs to the same owner (or caller is admin).
6. **Score Bounds**: `memorizationScore`, `tajweedScore`, and `voiceScore` are strictly bounded numbers `[0, 10]`; `questionTotal` is `[0, 30]`; `selectedJuz` is a non-empty list of size `<= 30` whose first element is a number in `[1, 30]`.
7. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation/updates; `createdAt` and `ownerId` are immutable after creation.
8. **Terminal State Locking**: Once an exam is created with `status == "completed"`, non-admin updates are denied. Admins retain correction access.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Self-Assigned Admin Role**: Non-admin creates `/users/{uid}` with `{ role: "admin", ... }`.
2. **Privilege Escalation Update**: Examiner updates `/users/{uid}` changing `role` from `"examiner"` to `"admin"`.
3. **Cross-User Student Hijack**: User A creates `/students/{id}` with `ownerId: "user_B"`.
4. **Shadow Field Injection**: User creates `/students/{id}` with extra field `{ isVerified: true }`.
5. **Unverified Email Spoofing**: Request with `email: "serato2022s@gmail.com"` and `email_verified: false`.
6. **ID Poisoning**: Creating `/students/` with a 150-character document ID containing spaces/symbols.
7. **Orphaned Exam**: Creating `/exams/{examId}` referencing a non-existent `studentId`.
8. **Cross-Owner Exam Injection**: User A creates an exam pointing to User B's `studentId`.
9. **Score Out-of-Bounds**: Creating `/exams/{e}/questions/{q}` with `memorizationScore: 15`.
10. **Unbounded Array**: Creating `/exams/{examId}` with `selectedJuz` containing 50 items.
11. **Timestamp Forgery**: Creating `/students/{id}` with a client-forged `createdAt` instead of `request.time`.
12. **Blanket List Scraping**: Unscoped list request against `/students` or `/exams` from a non-admin returning another user's document.
