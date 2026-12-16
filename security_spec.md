# Security Specification: Chère Carte Invitation Studio

## 1. Data Invariants
1. **Invitation Ownership**: Every `/invitations/{invitationId}` document MUST have `ownerId == request.auth.uid` on creation, and `ownerId` is strictly immutable on update.
2. **Verified Host Writes**: Creating, updating, listing, or deleting invitations requires the verified Google account identified by `/config/studio.ownerUid`. Only the designated owner can read that document. All client writes to it are denied.
3. **Public Guest Viewing Isolation**: Unauthenticated guests may only `get` a single `/invitations/{invitationId}` document when `resource.data.status == 'published'`. Listing `/invitations` is strictly scoped to `resource.data.ownerId == request.auth.uid`.
4. **Terminal State Locking**: Once an invitation reaches `status == 'archived'`, no further updates are allowed (the owner may only read or delete it).
5. **Master Gate on RSVPs**: An RSVP document under `/invitations/{invitationId}/rsvps/{rsvpId}` cannot exist without an existing parent invitation at `/invitations/{invitationId}`.
6. **Guest RSVP Creation Scope**: Public guests (`source == 'guest_form'`) may only create an RSVP if the parent invitation is `'published'`, and MUST set `tableAssignment == ''` and `checkedIn == false`.
7. **PII Isolation on RSVPs**: RSVPs store `guestEmail` and personal messages. `get`, `list`, `update`, and `delete` on RSVPs are strictly restricted to the verified owner of the parent invitation.
8. **Temporal Integrity & Strict Keys**: `createdAt` and `updatedAt` MUST equal `request.time` on creation; `createdAt` is immutable and `updatedAt == request.time` on update. All writes enforce `hasAll` + `hasOnly` (or `affectedKeys().hasOnly(...)` on update) and explicit `.size()` bounds on every string and array.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Invitation Create**: Authenticated user creates an invitation with `ownerId: "victim-uid"` -> `PERMISSION_DENIED`.
2. **Unverified Email Host Create**: Authenticated user with `email_verified: false` creates an invitation -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Invitation**: Owner sends `{ ...validInvitation, isFeatured: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects ghost key).
4. **Resource Poisoning via Long ID**: Owner tries to create `/invitations/<200-char-invalid-id!>` -> `PERMISSION_DENIED` (`isValidId` rejects >128 chars or non-alphanumeric/`_`/`-`).
5. **Unbounded Schedule Array**: Owner creates an invitation with 15 `scheduleItems` -> `PERMISSION_DENIED` (`scheduleItems.size() <= 8`).
6. **Immutable Field Tampering on Update**: Owner attempts to change `ownerId` or `createdAt` during an update -> `PERMISSION_DENIED`.
7. **Terminal State Bypass**: Owner attempts to update an invitation after `status == 'archived'` -> `PERMISSION_DENIED`.
8. **Public List Scraping**: Unauthenticated or non-owner user runs `list` on `/invitations` -> `PERMISSION_DENIED` (`resource.data.ownerId == request.auth.uid`).
9. **Draft Invitation Leak**: Unauthenticated guest runs `get` on `/invitations/{id}` where `status == 'draft'` -> `PERMISSION_DENIED`.
10. **RSVP on Draft/Non-Existent Invitation**: Public guest submits RSVP (`guest_form`) to a `'draft'` or missing invitation -> `PERMISSION_DENIED` (`isInvitationPublished` Master Gate).
11. **Guest Self-Check-In / Table Tampering**: Public guest submits RSVP with `checkedIn: true` or `tableAssignment: "VIP 1"` -> `PERMISSION_DENIED`.
12. **RSVP PII Scrape / Tamper**: Non-owner user or anonymous guest attempts `get`, `list`, `update`, or `delete` on `/invitations/{id}/rsvps` -> `PERMISSION_DENIED`.
