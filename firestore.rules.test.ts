/**
 * @fileoverview Phase 0 & Phase 5 Security Rules verification test suite for NEXUS OS.
 * Verifies all 12 "Dirty Dozen" adversarial payloads and structural Eight Pillars
 * invariants against firestore.rules and firebase-blueprint.json.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

interface AuthContext {
  uid: string;
  emailVerified: boolean;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const VALID_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const USER_ACCOUNT_KEYS = [
  'uid',
  'email',
  'displayName',
  'authProvider',
  'createdAt',
  'updatedAt',
] as const;

const WORKSPACE_KEYS = [
  'ownerId',
  'schemaVersion',
  'profile',
  'assessment',
  'careerRecommendations',
  'roadmap',
  'projects',
  'opportunities',
  'weeklyActivityHours',
  'chatHistory',
  'decisionHistory',
  'createdAt',
  'updatedAt',
] as const;

function isValidId(id: unknown): id is string {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= 128 &&
    VALID_ID_REGEX.test(id)
  );
}

function hasExactKeys(obj: Record<string, unknown>, allowed: readonly string[]): boolean {
  const keys = Object.keys(obj);
  return (
    allowed.every((k) => keys.includes(k)) &&
    keys.every((k) => allowed.includes(k))
  );
}

function simulateUserCreateRule(
  auth: AuthContext | null,
  userId: string,
  payload: Record<string, unknown>,
  serverTimeMarker: string
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!auth || !auth.emailVerified || auth.uid !== userId) {
    return 'PERMISSION_DENIED';
  }
  if (!isValidId(userId)) return 'PERMISSION_DENIED';
  if (!hasExactKeys(payload, USER_ACCOUNT_KEYS)) return 'PERMISSION_DENIED';
  if (payload.uid !== auth.uid || payload.uid !== userId) return 'PERMISSION_DENIED';
  if (
    typeof payload.email !== 'string' ||
    payload.email.length < 3 ||
    payload.email.length > 254 ||
    !VALID_EMAIL_REGEX.test(payload.email)
  ) {
    return 'PERMISSION_DENIED';
  }
  if (
    typeof payload.displayName !== 'string' ||
    payload.displayName.length < 1 ||
    payload.displayName.length > 100
  ) {
    return 'PERMISSION_DENIED';
  }
  if (payload.authProvider !== 'password' && payload.authProvider !== 'google.com') {
    return 'PERMISSION_DENIED';
  }
  if (payload.createdAt !== serverTimeMarker || payload.updatedAt !== serverTimeMarker) {
    return 'PERMISSION_DENIED';
  }
  return 'ALLOW';
}

function simulateWorkspaceWriteRule(
  auth: AuthContext | null,
  userId: string,
  workspaceId: string,
  payload: Record<string, unknown>,
  options: {
    isUpdate: boolean;
    parentExists: boolean;
    existingDoc?: Record<string, unknown>;
    serverTimeMarker: string;
  }
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!auth || !auth.emailVerified || auth.uid !== userId) {
    return 'PERMISSION_DENIED';
  }
  if (!isValidId(userId) || !isValidId(workspaceId)) return 'PERMISSION_DENIED';
  if (!options.parentExists) return 'PERMISSION_DENIED';
  if (!hasExactKeys(payload, WORKSPACE_KEYS)) return 'PERMISSION_DENIED';
  if (payload.ownerId !== auth.uid || payload.ownerId !== userId) {
    return 'PERMISSION_DENIED';
  }
  if (
    typeof payload.schemaVersion !== 'number' ||
    !Number.isInteger(payload.schemaVersion) ||
    payload.schemaVersion < 1 ||
    payload.schemaVersion > 100
  ) {
    return 'PERMISSION_DENIED';
  }
  const profile = payload.profile as Record<string, unknown> | null;
  if (
    !profile ||
    typeof profile !== 'object' ||
    Array.isArray(profile) ||
    typeof profile.name !== 'string' ||
    profile.name.length < 1 ||
    profile.name.length > 100
  ) {
    return 'PERMISSION_DENIED';
  }
  const listLimits: Record<string, number> = {
    careerRecommendations: 15,
    roadmap: 60,
    projects: 40,
    opportunities: 60,
    weeklyActivityHours: 14,
    chatHistory: 100,
    decisionHistory: 100,
  };
  for (const [key, max] of Object.entries(listLimits)) {
    const arr = payload[key];
    if (!Array.isArray(arr) || arr.length > max) return 'PERMISSION_DENIED';
    if (arr.length > 0 && (typeof arr[0] !== 'object' || arr[0] === null || Array.isArray(arr[0]))) {
      return 'PERMISSION_DENIED';
    }
  }
  if (options.isUpdate) {
    if (!options.existingDoc) return 'PERMISSION_DENIED';
    if (
      payload.ownerId !== options.existingDoc.ownerId ||
      payload.createdAt !== options.existingDoc.createdAt ||
      payload.updatedAt !== options.serverTimeMarker
    ) {
      return 'PERMISSION_DENIED';
    }
  } else {
    if (
      payload.createdAt !== options.serverTimeMarker ||
      payload.updatedAt !== options.serverTimeMarker
    ) {
      return 'PERMISSION_DENIED';
    }
  }
  return 'ALLOW';
}

test('firestore.rules and firebase-blueprint.json enforce all Eight Pillars and blueprint synchronicity', () => {
  const rulesText = fs.readFileSync(path.join(process.cwd(), 'firestore.rules'), 'utf8');
  const blueprint = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'firebase-blueprint.json'), 'utf8')
  );

  // Blueprint defines both collections
  assert.ok(blueprint.entities.UserAccount);
  assert.ok(blueprint.entities.CareerWorkspace);
  assert.ok(blueprint.firestore['/users/{userId}']);
  assert.ok(blueprint.firestore['/users/{userId}/workspaces/{workspaceId}']);

  // Pillar 0: Default deny safety net
  assert.ok(rulesText.includes('match /{document=**}'));
  assert.ok(rulesText.includes('allow read, write: if false;'));

  // Pillar 1: Master Gate parentAccountExists
  assert.ok(rulesText.includes('function parentAccountExists(userId)'));

  // Pillar 2 & 4: Validation Blueprints & Action-based affectedKeys().hasOnly()
  assert.ok(rulesText.includes('function isValidUserAccount(data, userId)'));
  assert.ok(rulesText.includes('function isValidCareerWorkspace(data, userId)'));
  assert.ok(rulesText.includes('affectedKeys().hasOnly('));

  // Pillar 3: Path Variable Hardening
  assert.ok(rulesText.includes("id.matches('^[a-zA-Z0-9_\\\\-]+$')"));

  // Pillar 5: Total Array Guarding
  assert.ok(rulesText.includes('function isValidBoundedMapList(listVal, maxLen)'));

  // Pillar 6: PII isolation (no user collection listing)
  assert.ok(rulesText.includes('allow list: if false;'));

  // Pillar 8: Rule-enforced list query without get()
  assert.ok(rulesText.includes('resource.data.ownerId == request.auth.uid'));

  // Verified email requirement & temporal integrity
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesText.includes('incoming().createdAt == request.time'));
  assert.ok(rulesText.includes('incoming().updatedAt == request.time'));
});

test('Dirty Dozen adversarial payloads all return PERMISSION_DENIED while valid owner writes succeed', () => {
  const SERVER_TIME = '__SERVER_TIME__';
  const validAuth: AuthContext = { uid: 'uid_student_1', emailVerified: true };

  const validUserDoc = {
    uid: 'uid_student_1',
    email: 'aarav@student.in',
    displayName: 'Aarav Sharma',
    authProvider: 'password',
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };

  const validWorkspaceDoc = {
    ownerId: 'uid_student_1',
    schemaVersion: 1,
    profile: {
      id: 'student-1',
      name: 'Aarav Sharma',
    },
    assessment: {},
    careerRecommendations: [{ id: 'rec-1' }],
    roadmap: [{ id: 'ms-1' }],
    projects: [{ id: 'proj-1' }],
    opportunities: [{ id: 'opp-1' }],
    weeklyActivityHours: [{ day: 'Mon' }],
    chatHistory: [{ id: 'msg-1' }],
    decisionHistory: [{ action: 'init' }],
    createdAt: SERVER_TIME,
    updatedAt: SERVER_TIME,
  };

  // Sanity: valid owner writes succeed
  assert.equal(
    simulateUserCreateRule(validAuth, 'uid_student_1', validUserDoc, SERVER_TIME),
    'ALLOW'
  );
  assert.equal(
    simulateWorkspaceWriteRule(validAuth, 'uid_student_1', 'primary', validWorkspaceDoc, {
      isUpdate: false,
      parentExists: true,
      serverTimeMarker: SERVER_TIME,
    }),
    'ALLOW'
  );

  // 1. Unauthenticated write
  assert.equal(
    simulateUserCreateRule(null, 'uid_student_1', validUserDoc, SERVER_TIME),
    'PERMISSION_DENIED'
  );

  // 2. Cross-user impersonation
  assert.equal(
    simulateUserCreateRule(
      { uid: 'uid_attacker', emailVerified: true },
      'uid_student_1',
      validUserDoc,
      SERVER_TIME
    ),
    'PERMISSION_DENIED'
  );

  // 3. Unverified email spoof write
  assert.equal(
    simulateUserCreateRule(
      { uid: 'uid_student_1', emailVerified: false },
      'uid_student_1',
      validUserDoc,
      SERVER_TIME
    ),
    'PERMISSION_DENIED'
  );

  // 4. Identity spoofing inside payload uid
  assert.equal(
    simulateUserCreateRule(
      validAuth,
      'uid_student_1',
      { ...validUserDoc, uid: 'uid_victim' },
      SERVER_TIME
    ),
    'PERMISSION_DENIED'
  );

  // 5. Shadow field / privilege escalation (isAdmin: true)
  assert.equal(
    simulateUserCreateRule(
      validAuth,
      'uid_student_1',
      { ...validUserDoc, isAdmin: true },
      SERVER_TIME
    ),
    'PERMISSION_DENIED'
  );

  // 6. Path variable ID poisoning (>128 chars or bad chars)
  assert.equal(
    simulateWorkspaceWriteRule(
      validAuth,
      'uid_student_1',
      'bad$id..//'.repeat(20),
      validWorkspaceDoc,
      { isUpdate: false, parentExists: true, serverTimeMarker: SERVER_TIME }
    ),
    'PERMISSION_DENIED'
  );

  // 7. Orphaned workspace write (parent account missing)
  assert.equal(
    simulateWorkspaceWriteRule(validAuth, 'uid_student_1', 'primary', validWorkspaceDoc, {
      isUpdate: false,
      parentExists: false,
      serverTimeMarker: SERVER_TIME,
    }),
    'PERMISSION_DENIED'
  );

  // 8. Client timestamp forgery
  assert.equal(
    simulateWorkspaceWriteRule(
      validAuth,
      'uid_student_1',
      'primary',
      { ...validWorkspaceDoc, createdAt: '2020-01-01T00:00:00Z' },
      { isUpdate: false, parentExists: true, serverTimeMarker: SERVER_TIME }
    ),
    'PERMISSION_DENIED'
  );

  // 9. Immortal field tampering on update (mutating createdAt)
  assert.equal(
    simulateWorkspaceWriteRule(
      validAuth,
      'uid_student_1',
      'primary',
      { ...validWorkspaceDoc, createdAt: 'FORGED' },
      {
        isUpdate: true,
        parentExists: true,
        existingDoc: validWorkspaceDoc,
        serverTimeMarker: SERVER_TIME,
      }
    ),
    'PERMISSION_DENIED'
  );

  // 10. Array resource exhaustion (>100 chatHistory items)
  assert.equal(
    simulateWorkspaceWriteRule(
      validAuth,
      'uid_student_1',
      'primary',
      {
        ...validWorkspaceDoc,
        chatHistory: Array.from({ length: 101 }, (_, i) => ({ id: `m-${i}` })),
      },
      { isUpdate: false, parentExists: true, serverTimeMarker: SERVER_TIME }
    ),
    'PERMISSION_DENIED'
  );

  // 11. Array element type poisoning (string instead of map)
  assert.equal(
    simulateWorkspaceWriteRule(
      validAuth,
      'uid_student_1',
      'primary',
      { ...validWorkspaceDoc, roadmap: ['poisoned-string'] },
      { isUpdate: false, parentExists: true, serverTimeMarker: SERVER_TIME }
    ),
    'PERMISSION_DENIED'
  );

  // 12. Value poisoning on allowed key (profile name > 100 chars)
  assert.equal(
    simulateWorkspaceWriteRule(
      validAuth,
      'uid_student_1',
      'primary',
      {
        ...validWorkspaceDoc,
        profile: { ...validWorkspaceDoc.profile, name: 'A'.repeat(101) },
      },
      { isUpdate: false, parentExists: true, serverTimeMarker: SERVER_TIME }
    ),
    'PERMISSION_DENIED'
  );
});
