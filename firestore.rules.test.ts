/**
 * Phase 0 Security Test Specification for firestore.rules
 * Covers all 12 Dirty Dozen adversarial payloads from security_spec.md.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified admin email spoof blocked on settings/access',
    operation: 'get',
    path: '/settings/access',
    auth: { uid: 'spoof-1', email: 'dhavalbofar@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unauthorized verified Gmail blocked on blog create',
    operation: 'create',
    path: '/blogs/unauthorized-post',
    auth: { uid: 'user-2', email: 'intruder@gmail.com', email_verified: true },
    payload: { title: 'Injected Post', slug: 'unauthorized-post', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Non-admin privilege escalation on settings/access blocked',
    operation: 'update',
    path: '/settings/access',
    auth: { uid: 'user-3', email: 'intruder@gmail.com', email_verified: true },
    payload: { allowedEmails: ['dhavalbofar@gmail.com', 'intruder@gmail.com'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Non-admin PII read on messages collection blocked',
    operation: 'list',
    path: '/messages',
    auth: { uid: 'user-4', email: 'reader@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Non-admin PII read on settings/access blocked',
    operation: 'get',
    path: '/settings/access',
    auth: { uid: 'user-5', email: 'reader@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Anonymous read on draft blog document blocked',
    operation: 'get',
    path: '/blogs/internal-draft',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow ghost field injection on blog create blocked',
    operation: 'create',
    path: '/blogs/shadow-test',
    auth: { uid: 'admin-1', email: 'dhavalbofar@gmail.com', email_verified: true },
    payload: {
      title: 'Valid Headline',
      slug: 'shadow-test',
      summary: 'Summary deck for shadow test.',
      content: 'Article content long enough to pass length check.',
      category: 'movies',
      coverImage: '/images/hero-cinema.jpg',
      tags: ['Cinema'],
      readTime: '3 min read',
      featured: false,
      status: 'published',
      authorUid: 'admin-1',
      authorEmail: 'dhavalbofar@gmail.com',
      publishedAt: '2026-12-04T00:00:00.000Z',
      isSuperVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Author UID spoofing on blog create blocked',
    operation: 'create',
    path: '/blogs/uid-spoof',
    auth: { uid: 'admin-1', email: 'dhavalbofar@gmail.com', email_verified: true },
    payload: { authorUid: 'other-admin-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable createdAt mutation on blog update blocked',
    operation: 'update',
    path: '/blogs/existing-post',
    auth: { uid: 'admin-1', email: 'dhavalbofar@gmail.com', email_verified: true },
    payload: { createdAt: '1999-01-01T00:00:00.000Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path ID poisoning with invalid characters blocked',
    operation: 'create',
    path: '/blogs/invalid$id..poison',
    auth: { uid: 'admin-1', email: 'dhavalbofar@gmail.com', email_verified: true },
    payload: { title: 'Poison ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unbounded allowedEmails array (>10) blocked',
    operation: 'update',
    path: '/settings/access',
    auth: { uid: 'admin-1', email: 'dhavalbofar@gmail.com', email_verified: true },
    payload: {
      allowedEmails: Array.from({ length: 15 }, (_, i) => `user${i}@gmail.com`),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Contact message status forgery & shadow field blocked',
    operation: 'create',
    path: '/messages/msg-forge',
    auth: null,
    payload: {
      name: 'Visitor',
      email: 'visitor@example.com',
      subject: 'Hello',
      message: 'Test inquiry',
      status: 'archived',
      adminNote: 'forged',
    },
    expected: 'PERMISSION_DENIED',
  },
];
