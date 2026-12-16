/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Documents and verifies expected ALLOW / PERMISSION_DENIED outcomes against firestore.rules.
 */

export interface DirtyDozenCase {
  id: string;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'ALLOW' | 'PERMISSION_DENIED';
  rationale: string;
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    name: 'Identity Spoofing on Invitation Create',
    collectionPath: '/invitations/inv_spoof_01',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'incoming().ownerId !== request.auth.uid is rejected by isValidInvitationCreate.',
    payload: { ownerId: 'someone-else-uid', title: 'Spoofed Gala' },
  },
  {
    id: 'DD-02',
    name: 'Unverified Email Host Create',
    collectionPath: '/invitations/inv_unverified_02',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isVerifiedGoogleUser() requires request.auth.token.email_verified == true.',
  },
  {
    id: 'DD-03',
    name: 'Shadow Field Injection on Invitation',
    collectionPath: '/invitations/inv_shadow_03',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'keys().hasOnly(...) rejects unknown ghost fields like isFeatured.',
    payload: { isFeatured: true },
  },
  {
    id: 'DD-04',
    name: 'Resource Poisoning via Invalid Document ID',
    collectionPath: '/invitations/bad$id!with*spaces',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidId(invitationId) enforces ^[a-zA-Z0-9_\\-]+$ and size <= 128.',
  },
  {
    id: 'DD-05',
    name: 'Unbounded Schedule Array Exhaustion',
    collectionPath: '/invitations/inv_array_05',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'scheduleItems.size() <= 8 blocks oversized arrays.',
    payload: { scheduleItems: new Array(15).fill({ time: '18:00', title: 'Item', location: 'Hall' }) },
  },
  {
    id: 'DD-06',
    name: 'Immutable ownerId / createdAt Tampering',
    collectionPath: '/invitations/inv_existing_06',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'affectedKeys().hasOnly(...) excludes ownerId and createdAt.',
    payload: { ownerId: 'attacker-uid' },
  },
  {
    id: 'DD-07',
    name: 'Terminal State Archived Update Bypass',
    collectionPath: '/invitations/inv_archived_07',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'existing().status != "archived" locks archived invitations against mutation.',
    payload: { title: 'Edited After Archive' },
  },
  {
    id: 'DD-08',
    name: 'Unauthorized List Scraping of Invitations',
    collectionPath: '/invitations',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'A list query requires isStudioOwner() and a matching ownerId filter.',
  },
  {
    id: 'DD-09',
    name: 'Draft Invitation Public Read Leak',
    collectionPath: '/invitations/inv_draft_09',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'Unauthenticated guests may only get documents with status == "published".',
  },
  {
    id: 'DD-10',
    name: 'Guest RSVP Submitted to Draft Invitation',
    collectionPath: '/invitations/inv_draft_09/rsvps/rsvp_10',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'Master Gate requires isInvitationPublished(invitationId) for guest_form RSVPs.',
  },
  {
    id: 'DD-11',
    name: 'Guest Self-Check-In or Table Assignment Tampering',
    collectionPath: '/invitations/inv_pub_11/rsvps/rsvp_11',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'guest_form creates require checkedIn == false and tableAssignment == "".',
    payload: { source: 'guest_form', checkedIn: true, tableAssignment: 'VIP-1' },
  },
  {
    id: 'DD-12',
    name: 'Guest RSVP PII Scrape Attempt',
    collectionPath: '/invitations/inv_pub_11/rsvps',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'Only isInvitationOwner(invitationId) may read or list RSVP PII documents.',
  },
  {
    id: 'OWNER-01',
    name: 'Verified Google user outside the Studio',
    collectionPath: '/invitations/inv_not_owner',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'An otherwise valid invitation requires the UID in config/studio.',
  },
  {
    id: 'OWNER-02',
    name: 'Owner designation via a client write',
    collectionPath: '/config/studio',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'Only a trusted administrator can designate the owner.',
  },
  {
    id: 'OWNER-03',
    name: 'Studio access before owner configuration',
    collectionPath: '/invitations',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'Without config/studio the workspace remains locked even with a verified Google account.',
  },
];
