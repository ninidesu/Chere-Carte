export type EventCategory = 'wedding' | 'birthday' | 'debut' | 'corporate';

export type InvitationStatus = 'draft' | 'published' | 'archived';

export type AttendanceStatus = 'attending' | 'declined' | 'pending';

export type RsvpSource = 'guest_form' | 'host_manual';

export type ThemePaletteId =
  | 'alabaster-olive'
  | 'obsidian-champagne'
  | 'swiss-slate'
  | 'nocturne-cobalt'
  | 'linen-charcoal';

export type TypographyPairId =
  | 'cormorant-editorial'
  | 'playfair-classic'
  | 'jakarta-architectural';

export interface ScheduleItem {
  time: string;
  title: string;
  location: string;
}

export interface Invitation {
  id: string;
  ownerId: string;
  category: EventCategory;
  templateId: string;
  status: InvitationStatus;
  title: string;
  subtitle: string;
  hostDisplayName: string;
  eventDate: string;
  eventTime: string;
  rsvpDeadline: string;
  venueName: string;
  venueAddress: string;
  dressCode: string;
  welcomeMessage: string;
  coverImage: string;
  themePalette: ThemePaletteId;
  typographyPair: TypographyPairId;
  accentColor: string;
  showCountdown: boolean;
  showDressCode: boolean;
  showSchedule: boolean;
  showRegistryOrNotes: boolean;
  registryTitle: string;
  registryNote: string;
  customFieldsLabel: string;
  scheduleItems: ScheduleItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RsvpRecord {
  id: string;
  invitationId: string;
  guestName: string;
  guestEmail: string;
  attendance: AttendanceStatus;
  partySize: number;
  dietaryNotes: string;
  customResponse: string;
  message: string;
  tableAssignment: string;
  checkedIn: boolean;
  source: RsvpSource;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category: EventCategory;
  summary: string;
  coverImage: string;
  themePalette: ThemePaletteId;
  typographyPair: TypographyPairId;
  accentColor: string;
  defaults: Omit<
    Invitation,
    'id' | 'ownerId' | 'status' | 'createdAt' | 'updatedAt'
  >;
}
