# CareerOS Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: Every document in `tasks`, `habits`, `studyLogs`, `mentorChats`, `roadmapProgress`, `academyProgress`, and `users` must store `uid == request.auth.uid` on creation, and `uid` is immutable after creation.
2. **PII Isolation**: User email addresses and personal notification settings live strictly in `/users/{userId}/private/info`, readable and writable only when `request.auth.uid == userId` and `email_verified == true`.
3. **Leaderboard Privacy Control**: Public profile documents `/users/{userId}` can only be listed by other authenticated students when `resource.data.leaderboardOptIn == true`, or read by the owner (`resource.data.uid == request.auth.uid`).
4. **Temporal & Volumetric Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time`; `createdAt` is immutable. All strings and arrays have explicit `.size()` bounds.
5. **Path Hardening**: All single-document path parameters must match `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Task Create**: Authenticated as `userA`, create `/tasks/t1` with `uid: "userB"`. Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection on Profile**: Create `/users/userA` with valid fields plus `isAdmin: true`. Expected: `PERMISSION_DENIED`.
3. **Unverified Email Write**: Authenticated with `email_verified: false`, write `/tasks/t2`. Expected: `PERMISSION_DENIED`.
4. **Cross-User PII Read**: Authenticated as `userB`, `get(/users/userA/private/info)`. Expected: `PERMISSION_DENIED`.
5. **Opted-Out Leaderboard Scrape**: Authenticated as `userB`, `get(/users/userA)` when `userA.leaderboardOptIn == false`. Expected: `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Create `/studyLogs/s1` with `createdAt` in the past instead of `request.time`. Expected: `PERMISSION_DENIED`.
7. **Immutable UID Mutation**: Update `/tasks/t1` changing `uid` from `userA` to `userB`. Expected: `PERMISSION_DENIED`.
8. **Resource Exhaustion String**: Create `/tasks/t3` with `title` length 5000 chars (> 140 max). Expected: `PERMISSION_DENIED`.
9. **ID Poisoning**: Create `/tasks/invalid$id!with*badchars` exceeding pattern/length. Expected: `PERMISSION_DENIED`.
10. **Unbounded Array Injection**: Update `/users/userA` with `skills` array of 50 items (> 20 max). Expected: `PERMISSION_DENIED`.
11. **Unauthenticated List Query**: Unauthenticated `list` on `/tasks`. Expected: `PERMISSION_DENIED`.
12. **Type Poisoning on Quiz Scores**: Update `/academyProgress/userA` setting `quizScores` to a string instead of a map. Expected: `PERMISSION_DENIED`.
