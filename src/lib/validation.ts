import type { Invitation, RsvpRecord, ScheduleItem } from '../types';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const FIELD_LIMITS = {
  id: 128,
  ownerId: 128,
  templateId: 64,
  title: 120,
  subtitle: 160,
  hostDisplayName: 100,
  eventDate: 40,
  eventTime: 40,
  rsvpDeadline: 40,
  venueName: 120,
  venueAddress: 240,
  dressCode: 100,
  welcomeMessage: 1200,
  coverImage: 300,
  themePalette: 40,
  typographyPair: 40,
  accentColor: 20,
  registryTitle: 100,
  registryNote: 400,
  customFieldsLabel: 80,
  scheduleMaxItems: 8,
  scheduleTime: 24,
  scheduleTitle: 80,
  scheduleLocation: 100,
  guestName: 100,
  guestEmail: 140,
  partySizeMin: 1,
  partySizeMax: 10,
  dietaryNotes: 240,
  customResponse: 160,
  message: 400,
  tableAssignment: 40,
} as const;

export function clampString(value: string | undefined | null, max: number, fallback = ''): string {
  const trimmed = (value ?? fallback).toString().trim();
  return trimmed.slice(0, max);
}

export function clampNonEmpty(value: string | undefined | null, max: number, fallback: string): string {
  const cleaned = clampString(value, max);
  return cleaned.length > 0 ? cleaned : fallback.slice(0, max);
}

export function sanitizeScheduleItems(items: ScheduleItem[]): ScheduleItem[] {
  return items
    .slice(0, FIELD_LIMITS.scheduleMaxItems)
    .map((item) => ({
      time: clampString(item.time, FIELD_LIMITS.scheduleTime, '18:00'),
      title: clampString(item.title, FIELD_LIMITS.scheduleTitle, 'Gathering'),
      location: clampString(item.location, FIELD_LIMITS.scheduleLocation, 'Main Hall'),
    }));
}

export function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  const raw = `${prefix}_${randomPart}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, FIELD_LIMITS.id);
}

export function isValidDocumentId(id: string): boolean {
  return id.length >= 1 && id.length <= FIELD_LIMITS.id && ID_PATTERN.test(id);
}

export function buildValidatedInvitationPayload(
  draft: Invitation,
  ownerId: string,
): Omit<Invitation, 'createdAt' | 'updatedAt'> {
  return {
    id: clampNonEmpty(draft.id, FIELD_LIMITS.id, generateSafeId('inv')),
    ownerId: clampNonEmpty(ownerId, FIELD_LIMITS.ownerId, ownerId),
    category: draft.category,
    templateId: clampNonEmpty(draft.templateId, FIELD_LIMITS.templateId, 'courtyard-ivory'),
    status: draft.status,
    title: clampNonEmpty(draft.title, FIELD_LIMITS.title, 'Untitled Celebration'),
    subtitle: clampString(draft.subtitle, FIELD_LIMITS.subtitle),
    hostDisplayName: clampNonEmpty(draft.hostDisplayName, FIELD_LIMITS.hostDisplayName, 'Event Host'),
    eventDate: clampNonEmpty(draft.eventDate, FIELD_LIMITS.eventDate, '2026-10-24'),
    eventTime: clampString(draft.eventTime, FIELD_LIMITS.eventTime),
    rsvpDeadline: clampString(draft.rsvpDeadline, FIELD_LIMITS.rsvpDeadline),
    venueName: clampNonEmpty(draft.venueName, FIELD_LIMITS.venueName, 'Venue To Be Announced'),
    venueAddress: clampString(draft.venueAddress, FIELD_LIMITS.venueAddress),
    dressCode: clampString(draft.dressCode, FIELD_LIMITS.dressCode),
    welcomeMessage: clampString(draft.welcomeMessage, FIELD_LIMITS.welcomeMessage),
    coverImage: clampString(draft.coverImage, FIELD_LIMITS.coverImage),
    themePalette: draft.themePalette,
    typographyPair: draft.typographyPair,
    accentColor: clampNonEmpty(draft.accentColor, FIELD_LIMITS.accentColor, '#3F4A3C'),
    showCountdown: Boolean(draft.showCountdown),
    showDressCode: Boolean(draft.showDressCode),
    showSchedule: Boolean(draft.showSchedule),
    showRegistryOrNotes: Boolean(draft.showRegistryOrNotes),
    registryTitle: clampString(draft.registryTitle, FIELD_LIMITS.registryTitle),
    registryNote: clampString(draft.registryNote, FIELD_LIMITS.registryNote),
    customFieldsLabel: clampString(draft.customFieldsLabel, FIELD_LIMITS.customFieldsLabel),
    scheduleItems: sanitizeScheduleItems(draft.scheduleItems || []),
  };
}

export function buildValidatedRsvpPayload(
  input: Omit<RsvpRecord, 'createdAt' | 'updatedAt'>,
): Omit<RsvpRecord, 'createdAt' | 'updatedAt'> {
  const safeParty = Math.min(
    FIELD_LIMITS.partySizeMax,
    Math.max(FIELD_LIMITS.partySizeMin, Math.round(Number(input.partySize) || 1)),
  );
  return {
    id: clampNonEmpty(input.id, FIELD_LIMITS.id, generateSafeId('rsvp')),
    invitationId: clampNonEmpty(input.invitationId, FIELD_LIMITS.id, input.invitationId),
    guestName: clampNonEmpty(input.guestName, FIELD_LIMITS.guestName, 'Guest'),
    guestEmail: clampString(input.guestEmail, FIELD_LIMITS.guestEmail),
    attendance: input.attendance,
    partySize: safeParty,
    dietaryNotes: clampString(input.dietaryNotes, FIELD_LIMITS.dietaryNotes),
    customResponse: clampString(input.customResponse, FIELD_LIMITS.customResponse),
    message: clampString(input.message, FIELD_LIMITS.message),
    tableAssignment:
      input.source === 'guest_form'
        ? ''
        : clampString(input.tableAssignment, FIELD_LIMITS.tableAssignment),
    checkedIn: input.source === 'guest_form' ? false : Boolean(input.checkedIn),
    source: input.source,
  };
}
