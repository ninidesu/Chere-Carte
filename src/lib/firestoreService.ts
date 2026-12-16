import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { Invitation, RsvpRecord, TemplateDefinition } from '../types';
import {
  buildValidatedInvitationPayload,
  buildValidatedRsvpPayload,
  generateSafeId,
  isValidDocumentId,
} from './validation';

export function createDraftFromTemplate(
  template: TemplateDefinition,
  ownerId: string,
): Invitation {
  const d = template.defaults;
  return {
    id: generateSafeId('inv'),
    ownerId,
    status: 'draft',
    category: d.category,
    templateId: template.id,
    title: d.title,
    subtitle: d.subtitle,
    hostDisplayName: d.hostDisplayName,
    eventDate: d.eventDate,
    eventTime: d.eventTime,
    rsvpDeadline: d.rsvpDeadline,
    venueName: d.venueName,
    venueAddress: d.venueAddress,
    dressCode: d.dressCode,
    welcomeMessage: d.welcomeMessage,
    coverImage: d.coverImage,
    themePalette: d.themePalette,
    typographyPair: d.typographyPair,
    accentColor: d.accentColor,
    showCountdown: d.showCountdown,
    showDressCode: d.showDressCode,
    showSchedule: d.showSchedule,
    showRegistryOrNotes: d.showRegistryOrNotes,
    registryTitle: d.registryTitle,
    registryNote: d.registryNote,
    customFieldsLabel: d.customFieldsLabel,
    scheduleItems: d.scheduleItems.map((item) => ({ ...item })),
  };
}

export function subscribeUserInvitations(
  uid: string,
  onData: (invitations: Invitation[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = 'invitations';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    orderBy('updatedAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as Invitation);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        } else {
          throw wrapped;
        }
      }
    },
  );
}

export async function getPublicInvitation(invitationId: string): Promise<Invitation | null> {
  if (!isValidDocumentId(invitationId)) {
    return null;
  }
  const path = `invitations/${invitationId}`;
  try {
    const snap = await getDoc(doc(db, 'invitations', invitationId));
    if (!snap.exists()) return null;
    return snap.data() as Invitation;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveNewInvitation(
  draft: Invitation,
  ownerId: string,
): Promise<Invitation> {
  const payload = buildValidatedInvitationPayload(draft, ownerId);
  const path = `invitations/${payload.id}`;
  try {
    await setDoc(doc(db, 'invitations', payload.id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateExistingInvitation(
  draft: Invitation,
  ownerId: string,
): Promise<Invitation> {
  const payload = buildValidatedInvitationPayload(draft, ownerId);
  const path = `invitations/${payload.id}`;
  const {
    id: _id,
    ownerId: _ownerId,
    ...mutableFields
  } = payload;
  try {
    await updateDoc(doc(db, 'invitations', payload.id), {
      ...mutableFields,
      updatedAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeInvitation(invitationId: string): Promise<void> {
  if (!isValidDocumentId(invitationId)) return;
  const path = `invitations/${invitationId}`;
  try {
    await deleteDoc(doc(db, 'invitations', invitationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeInvitationRsvps(
  invitationId: string,
  onData: (rsvps: RsvpRecord[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const path = `invitations/${invitationId}/rsvps`;
  const q = query(
    collection(db, 'invitations', invitationId, 'rsvps'),
    orderBy('createdAt', 'desc'),
    limit(200),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as RsvpRecord);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        } else {
          throw wrapped;
        }
      }
    },
  );
}

export async function submitRsvpEntry(
  input: Omit<RsvpRecord, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<RsvpRecord> {
  const id = generateSafeId('rsvp');
  const payload = buildValidatedRsvpPayload({ ...input, id });
  const path = `invitations/${payload.invitationId}/rsvps/${payload.id}`;
  try {
    await setDoc(doc(db, 'invitations', payload.invitationId, 'rsvps', payload.id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateHostRsvpEntry(
  rsvp: RsvpRecord,
): Promise<void> {
  const payload = buildValidatedRsvpPayload({
    ...rsvp,
    source: rsvp.source,
  });
  const path = `invitations/${payload.invitationId}/rsvps/${payload.id}`;
  try {
    await updateDoc(doc(db, 'invitations', payload.invitationId, 'rsvps', payload.id), {
      guestName: payload.guestName,
      guestEmail: payload.guestEmail,
      attendance: payload.attendance,
      partySize: payload.partySize,
      dietaryNotes: payload.dietaryNotes,
      customResponse: payload.customResponse,
      message: payload.message,
      tableAssignment: payload.tableAssignment,
      checkedIn: payload.checkedIn,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHostRsvpEntry(
  invitationId: string,
  rsvpId: string,
): Promise<void> {
  const path = `invitations/${invitationId}/rsvps/${rsvpId}`;
  try {
    await deleteDoc(doc(db, 'invitations', invitationId, 'rsvps', rsvpId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
