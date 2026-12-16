import type {
  EventCategory,
  TemplateDefinition,
  ThemePaletteId,
  TypographyPairId,
} from '../types';

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  wedding: 'Wedding',
  birthday: 'Birthday',
  debut: 'Debut',
  corporate: 'Corporate',
};

export interface PaletteStyle {
  id: ThemePaletteId;
  name: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  defaultAccent: string;
  isDark: boolean;
}

export const THEME_PALETTES: Record<ThemePaletteId, PaletteStyle> = {
  'alabaster-olive': {
    id: 'alabaster-olive',
    name: 'Alabaster & Olive',
    bg: '#F7F6F2',
    surface: '#FFFFFF',
    text: '#1C1D1A',
    muted: '#5F6258',
    border: '#E2E0D8',
    defaultAccent: '#485942',
    isDark: false,
  },
  'obsidian-champagne': {
    id: 'obsidian-champagne',
    name: 'Obsidian & Champagne',
    bg: '#111113',
    surface: '#1A1A1E',
    text: '#F5F2EB',
    muted: '#B5AFA4',
    border: '#2C2B30',
    defaultAccent: '#C9A86A',
    isDark: true,
  },
  'swiss-slate': {
    id: 'swiss-slate',
    name: 'Swiss Paper & Slate',
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    text: '#0F172A',
    muted: '#475569',
    border: '#E2E8F0',
    defaultAccent: '#1D4ED8',
    isDark: false,
  },
  'nocturne-cobalt': {
    id: 'nocturne-cobalt',
    name: 'Midnight Conservatory',
    bg: '#0D131D',
    surface: '#151E2C',
    text: '#F1F5F9',
    muted: '#94A3B8',
    border: '#253145',
    defaultAccent: '#D9A760',
    isDark: true,
  },
  'linen-charcoal': {
    id: 'linen-charcoal',
    name: 'Warm Stone & Ink',
    bg: '#F4F1EC',
    surface: '#FAF8F5',
    text: '#1E1C1A',
    muted: '#665E57',
    border: '#DFD9D0',
    defaultAccent: '#7C4D3A',
    isDark: false,
  },
};

export interface TypographyStyle {
  id: TypographyPairId;
  name: string;
  displayFont: string;
  bodyFont: string;
}

export const TYPOGRAPHY_PAIRS: Record<TypographyPairId, TypographyStyle> = {
  'cormorant-editorial': {
    id: 'cormorant-editorial',
    name: 'Cormorant Editorial',
    displayFont: '"Cormorant Garamond", Georgia, serif',
    bodyFont: '"DM Sans", system-ui, sans-serif',
  },
  'playfair-classic': {
    id: 'playfair-classic',
    name: 'Playfair Classic',
    displayFont: '"Playfair Display", Georgia, serif',
    bodyFont: '"DM Sans", system-ui, sans-serif',
  },
  'jakarta-architectural': {
    id: 'jakarta-architectural',
    name: 'Modern Architectural',
    displayFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    bodyFont: '"DM Sans", system-ui, sans-serif',
  },
};

export const COVER_ARTWORKS = [
  {
    id: 'courtyard',
    label: 'Stone Courtyard Dinner',
    path: '/src/assets/images/wedding_editorial_cover_1797429309291.jpg',
  },
  {
    id: 'conservatory',
    label: 'Glasshouse Conservatory',
    path: '/src/assets/images/garden_pavilion_cover_1797429308973.jpg',
  },
  {
    id: 'candlelight',
    label: 'Candlelit Supper',
    path: '/src/assets/images/birthday_soiree_cover_1797429309682.jpg',
  },
  {
    id: 'staircase',
    label: 'Grand Ballroom Gala',
    path: '/src/assets/images/debut_gala_cover_1797429309402.jpg',
  },
  {
    id: 'summit',
    label: 'Travertine Atrium',
    path: '/src/assets/images/corporate_summit_cover_1797429309561.jpg',
  },
  {
    id: 'monograph',
    label: 'Typographic Monograph (No Photo)',
    path: '',
  },
];

export const INVITATION_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'courtyard-ivory',
    name: 'Villa Courtyard',
    category: 'wedding',
    summary: 'Sunlit stone courtyard wedding editorial with timeless serif typography and full weekend itinerary.',
    coverImage: '/src/assets/images/wedding_editorial_cover_1797429309291.jpg',
    themePalette: 'alabaster-olive',
    typographyPair: 'cormorant-editorial',
    accentColor: '#485942',
    defaults: {
      category: 'wedding',
      templateId: 'courtyard-ivory',
      title: 'Clara & Julian',
      subtitle: 'Together with their families, invite you to celebrate their marriage',
      hostDisplayName: 'Clara Vance & Julian Mercer',
      eventDate: '2026-09-19',
      eventTime: '16:30',
      rsvpDeadline: '2026-08-15',
      venueName: 'Masseria San Domenico Courtyard',
      venueAddress: 'Via del Borgo 42, Sonoma Valley, CA',
      dressCode: 'Garden Black Tie Optional',
      welcomeMessage:
        'We are delighted to gather our favorite people beneath the olive trees for an unhurried afternoon ceremony, candlelit courtyard dinner, and late-evening dancing.',
      coverImage: '/src/assets/images/wedding_editorial_cover_1797429309291.jpg',
      themePalette: 'alabaster-olive',
      typographyPair: 'cormorant-editorial',
      accentColor: '#485942',
      showCountdown: true,
      showDressCode: true,
      showSchedule: true,
      showRegistryOrNotes: true,
      registryTitle: 'Gifts & Accommodations',
      registryNote:
        'Your presence in Sonoma is the greatest gift. Shuttle service departs from Hotel El Dorado at 15:45.',
      customFieldsLabel: 'Entrée Selection',
      scheduleItems: [
        { time: '16:30', title: 'Garden Ceremony', location: 'Olive Grove Terrace' },
        { time: '17:30', title: 'Aperitivo Hour', location: 'Limonaia Loggia' },
        { time: '19:00', title: 'Courtyard Dinner', location: 'Main Stone Courtyard' },
        { time: '21:30', title: 'Dancing & Late Espresso', location: 'Cellar Pavilion' },
      ],
    },
  },
  {
    id: 'glasshouse-twilight',
    name: 'Conservatory Twilight',
    category: 'wedding',
    summary: 'Evening botanical glasshouse aesthetic with rich midnight tones and warm champagne accents.',
    coverImage: '/src/assets/images/garden_pavilion_cover_1797429308973.jpg',
    themePalette: 'nocturne-cobalt',
    typographyPair: 'playfair-classic',
    accentColor: '#D9A760',
    defaults: {
      category: 'wedding',
      templateId: 'glasshouse-twilight',
      title: 'Sora & Matteo',
      subtitle: 'Request the honor of your presence at an evening conservatory wedding',
      hostDisplayName: 'Sora Takahashi & Matteo Bellini',
      eventDate: '2026-10-10',
      eventTime: '17:30',
      rsvpDeadline: '2026-09-05',
      venueName: 'The Palm House Conservatory',
      venueAddress: '88 Botanical Walk, Pasadena, CA',
      dressCode: 'Evening Formal',
      welcomeMessage:
        'Join us as twilight settles over the glasshouse gardens. Following our vows beneath the lantern-lit dome, we will share a seasonal four-course supper.',
      coverImage: '/src/assets/images/garden_pavilion_cover_1797429308973.jpg',
      themePalette: 'nocturne-cobalt',
      typographyPair: 'playfair-classic',
      accentColor: '#D9A760',
      showCountdown: true,
      showDressCode: true,
      showSchedule: true,
      showRegistryOrNotes: true,
      registryTitle: 'Evening Notes',
      registryNote:
        'Valet parking is complimentary at the North Pavilion gate. The conservatory is climate-controlled.',
      customFieldsLabel: 'Song Request for the DJ',
      scheduleItems: [
        { time: '17:30', title: 'Guest Arrival & Champagne', location: 'West Rose Arch' },
        { time: '18:00', title: 'Vows Under the Dome', location: 'Main Conservatory' },
        { time: '19:30', title: 'Candlelit Reception Dinner', location: 'Orchid Atrium' },
      ],
    },
  },
  {
    id: 'candlelight-soiree',
    name: 'Candlelit Supper',
    category: 'birthday',
    summary: 'Intimate milestone birthday dinner invitation with warm stone palette and tactile supper club energy.',
    coverImage: '/src/assets/images/birthday_soiree_cover_1797429309682.jpg',
    themePalette: 'linen-charcoal',
    typographyPair: 'playfair-classic',
    accentColor: '#7C4D3A',
    defaults: {
      category: 'birthday',
      templateId: 'candlelight-soiree',
      title: 'Elena Turns Thirty',
      subtitle: 'An intimate autumn supper & vinyl listening night',
      hostDisplayName: 'Elena Rostova',
      eventDate: '2026-11-14',
      eventTime: '19:30',
      rsvpDeadline: '2026-11-01',
      venueName: 'Atelier Marlowe Private Dining',
      venueAddress: '214 Mercer Street, Loft 3B, New York, NY',
      dressCode: 'Warm Cocktail / Festive',
      welcomeMessage:
        'No speeches, no rush—just long communal tables, beeswax candles, natural wine, and good records to ring in a new decade together.',
      coverImage: '/src/assets/images/birthday_soiree_cover_1797429309682.jpg',
      themePalette: 'linen-charcoal',
      typographyPair: 'playfair-classic',
      accentColor: '#7C4D3A',
      showCountdown: true,
      showDressCode: true,
      showSchedule: true,
      showRegistryOrNotes: true,
      registryTitle: 'No Gifts Please',
      registryNote:
        'Truly, bring only your appetite and a favorite album recommendation for our midnight playlist.',
      customFieldsLabel: 'Cocktail or Zero-Proof Preference',
      scheduleItems: [
        { time: '19:30', title: 'Welcome Aperitifs', location: 'Fireside Lounge' },
        { time: '20:30', title: 'Family-Style Supper', location: 'Oak Dining Room' },
        { time: '22:15', title: 'Cake & Vinyl Set', location: 'Listening Salon' },
      ],
    },
  },
  {
    id: 'champagne-staircase',
    name: 'Grand Ballroom Debut',
    category: 'debut',
    summary: 'Black-tie 18th birthday debutante gala featuring traditional 18 Roses, Candles & Treasures itinerary.',
    coverImage: '/src/assets/images/debut_gala_cover_1797429309402.jpg',
    themePalette: 'obsidian-champagne',
    typographyPair: 'cormorant-editorial',
    accentColor: '#C9A86A',
    defaults: {
      category: 'debut',
      templateId: 'champagne-staircase',
      title: 'Camille at Eighteen',
      subtitle: 'A formal coming-of-age gala hosted by the Mendoza Family',
      hostDisplayName: 'Camille Isabel Mendoza',
      eventDate: '2026-12-05',
      eventTime: '18:00',
      rsvpDeadline: '2026-11-15',
      venueName: 'The Peninsula Grand Ballroom',
      venueAddress: 'Corner Ayala & Makati Avenues, Manila',
      dressCode: 'Black Tie · Champagne, Ivory & Obsidian',
      welcomeMessage:
        'With gratitude for eighteen unforgettable years, please join our family for an evening of celebration, waltzes, toasts, and cherished traditions.',
      coverImage: '/src/assets/images/debut_gala_cover_1797429309402.jpg',
      themePalette: 'obsidian-champagne',
      typographyPair: 'cormorant-editorial',
      accentColor: '#C9A86A',
      showCountdown: true,
      showDressCode: true,
      showSchedule: true,
      showRegistryOrNotes: true,
      registryTitle: 'Gala Protocol & Registry',
      registryNote:
        'Doors open at 18:00 for portraits along the Grand Staircase. Wishing well envelopes or charitable contributions in Camille’s name are warmly appreciated.',
      customFieldsLabel: 'Entourage Role (18 Roses / Candles / Treasures)',
      scheduleItems: [
        { time: '18:00', title: 'Cocktails & Portrait Gallery', location: 'Mezzanine Foyer' },
        { time: '19:00', title: 'Grand Entrance & Cotillion', location: 'Grand Ballroom' },
        { time: '20:00', title: 'Gala Dinner & 18 Candles', location: 'Grand Ballroom' },
        { time: '21:15', title: '18 Roses Waltz & Afterparty', location: 'Conservatory Deck' },
      ],
    },
  },
  {
    id: 'travertine-summit',
    name: 'Executive Summit',
    category: 'corporate',
    summary: 'Architectural Swiss-grid invitation for leadership keynotes, investor forums, and offsites.',
    coverImage: '/src/assets/images/corporate_summit_cover_1797429309561.jpg',
    themePalette: 'swiss-slate',
    typographyPair: 'jakarta-architectural',
    accentColor: '#1D4ED8',
    defaults: {
      category: 'corporate',
      templateId: 'travertine-summit',
      title: 'Northstar Annual Summit',
      subtitle: 'Designing Resilient Infrastructure · Executive Forum 2026',
      hostDisplayName: 'Northstar Executive Council',
      eventDate: '2026-10-22',
      eventTime: '08:30',
      rsvpDeadline: '2026-10-08',
      venueName: 'SFMOMA Travertine Atrium & Auditorium',
      venueAddress: '151 Third Street, San Francisco, CA',
      dressCode: 'Business Smart',
      welcomeMessage:
        'You are invited to join 180 founders, engineering leaders, and institutional partners for a full day of keynote briefings, roundtables, and an evening rooftop reception.',
      coverImage: '/src/assets/images/corporate_summit_cover_1797429309561.jpg',
      themePalette: 'swiss-slate',
      typographyPair: 'jakarta-architectural',
      accentColor: '#1D4ED8',
      showCountdown: true,
      showDressCode: true,
      showSchedule: true,
      showRegistryOrNotes: true,
      registryTitle: 'Check-In & Credentials',
      registryNote:
        'Digital QR badges will be dispatched 48 hours prior to arrival. Private briefing rooms are available upon request.',
      customFieldsLabel: 'Company, Title & Afternoon Track',
      scheduleItems: [
        { time: '08:30', title: 'Espresso & Badge Pickup', location: 'North Atrium' },
        { time: '09:30', title: 'Opening Keynote Address', location: 'Main Auditorium' },
        { time: '13:30', title: 'Executive Roundtables', location: 'Gallery Suites A–C' },
        { time: '17:30', title: 'Closing Reception', location: 'Sculpture Terrace' },
      ],
    },
  },
  {
    id: 'editorial-monograph',
    name: 'Editorial Monograph',
    category: 'corporate',
    summary: 'Pure typographic invitation without photography for gallery openings, brand dinners, and minimalist celebrations.',
    coverImage: '',
    themePalette: 'alabaster-olive',
    typographyPair: 'jakarta-architectural',
    accentColor: '#18181B',
    defaults: {
      category: 'corporate',
      templateId: 'editorial-monograph',
      title: 'Autumn Collection Preview',
      subtitle: 'Private Press Dinner & Monograph Exhibition',
      hostDisplayName: 'Kanso Architectural Press',
      eventDate: '2026-11-05',
      eventTime: '18:30',
      rsvpDeadline: '2026-10-25',
      venueName: 'Crosby Street Annex',
      venueAddress: '64 Crosby Street, Ground Floor, New York, NY',
      dressCode: 'Monochrome Tailored',
      welcomeMessage:
        'An intimate preview of our upcoming architectural monograph series, accompanied by a seated seasonal dinner and remarks from our guest curators.',
      coverImage: '',
      themePalette: 'alabaster-olive',
      typographyPair: 'jakarta-architectural',
      accentColor: '#18181B',
      showCountdown: false,
      showDressCode: true,
      showSchedule: true,
      showRegistryOrNotes: true,
      registryTitle: 'Press & Guest Notes',
      registryNote:
        'Signed first-edition copies will be presented at the conclusion of dinner. Please confirm dietary needs by October 25.',
      customFieldsLabel: 'Publication or Affiliation',
      scheduleItems: [
        { time: '18:30', title: 'Gallery Viewing', location: 'West Reading Room' },
        { time: '19:45', title: 'Curator Remarks & Dinner', location: 'Long Table Hall' },
      ],
    },
  },
];
