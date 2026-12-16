export const designs = [
  {
    slug: 'petit-ange',
    name: 'Petit Ange',
    occasion: 'Christening',
    title: 'Lucas Gabriel',
    date: '12 September 2027',
    time: '10:00 AM',
    startsAt: '2027-09-12T10:00:00+08:00',
    venue: 'Santuario de San Antonio',
    address: 'Forbes Park, Makati',
    description: 'A white dove and clusters of blue forget-me-nots frame a baptism invitation. Guests can check the church schedule, find the venue and leave a blessing for the child.',
    style: 'Watercolor',
    palette: 'Powder blue',
    color: '#536e88',
    paper: '#e0eaf1',
    accent: '#a3b1a1',
  },
  {
    slug: 'one-sweet-day',
    name: 'One Sweet Day',
    occasion: 'Birthday',
    title: 'Sofia',
    date: '8 May 2027',
    time: '3:00 PM',
    startsAt: '2027-05-08T15:00:00+08:00',
    venue: 'The Glass Garden',
    address: 'Pasig City',
    description: 'A first birthday in cherry red and blush, with a ribbon, a frosted cake and room for a wish. Families can see when the games start and reply for adults and children together.',
    style: 'Playful',
    palette: 'Blush pink',
    color: '#ae293a',
    paper: '#fbe0de',
    accent: '#e7a4ae',
  },
  {
    slug: 'toujours',
    name: 'Toujours',
    occasion: 'Anniversary',
    title: 'Elena & Mateo',
    date: '20 November 2027',
    time: '6:00 PM',
    startsAt: '2027-11-20T18:00:00+08:00',
    venue: 'Palacio de Memoria',
    address: 'Parañaque City',
    description: 'Engraved roses and burgundy calligraphy mark twenty-five years together. Follow the evening from the renewal of vows to the first dance, then leave a favorite memory for the couple.',
    style: 'Romantic',
    palette: 'Burgundy',
    color: '#702435',
    paper: '#faf0dd',
    accent: '#c7aa83',
  },
].map(design => ({
  ...design,
  image: `/collection/${design.slug}.webp`,
  card: `/collection/${design.slug}-sample.png`,
}));

export type Design = (typeof designs)[number];

export function findDesign(slug?: string | null) {
  return designs.find(design => design.slug === slug);
}
