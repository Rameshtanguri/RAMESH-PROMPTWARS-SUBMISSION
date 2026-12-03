// Reference security test runner specification for CareerOS Firestore rules.
// Evaluates the 12 Dirty Dozen payloads against firestore.rules invariants.

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Identity Spoofing on Task Create', path: '/tasks/t1', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Shadow Field Injection on Profile', path: '/users/userA', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified Email Write', path: '/tasks/t2', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Cross-User PII Read', path: '/users/userA/private/info', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Opted-Out Leaderboard Scrape', path: '/users/userA', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Client Timestamp Forgery', path: '/studyLogs/s1', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Immutable UID Mutation', path: '/tasks/t1', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Resource Exhaustion String', path: '/tasks/t3', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'ID Poisoning', path: '/tasks/invalid$id', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Unbounded Array Injection', path: '/users/userA', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unauthenticated List Query', path: '/tasks', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Type Poisoning on Quiz Scores', path: '/academyProgress/userA', expected: 'PERMISSION_DENIED' },
] as const;
