import { HERO_IMAGE_PATH, type GalleryItem, type SahabaEvent, type StoryItem } from '../types';

// Historical record provided directly in the brief.
// Marked strictly as Completed so it is never presented as an upcoming event.
export const HISTORICAL_EVENTS: SahabaEvent[] = [
  {
    id: 'fajr-run-002',
    title: 'Fajr Run',
    slug: 'fajr-run-002',
    edition: '002',
    date: '',
    time: 'Post-Fajr gathering',
    location: 'Qudsiah Bagh, Delhi',
    meetingPoint: 'Qudsiah Bagh Mosque',
    plusCode: 'M6CH+98V',
    description:
      'An early morning gathering rooted in prayer, movement, and quiet companionship. Runners met outside Qudsiah Bagh Mosque before moving together through the fog-covered grounds of Qudsiah Bagh.\n\nThis archive entry preserves the record of Edition 002. Check the Upcoming section or join the community for notices on future editions.',
    coverImage: HERO_IMAGE_PATH,
    galleryImages: [HERO_IMAGE_PATH],
    registrationUrl: '',
    guidelines:
      'Arrive prior to departure time. Dress modestly and weather-appropriately. Follow the lead pacer and respect fellow runners and park visitors.',
    status: 'Completed',
    featured: true,
  },
];

// Archive slots: frame 01 uses the uploaded runner photograph; remaining frames
// are clearly marked replaceable editorial placeholders until uploaded via Admin.
export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-fajr-002-fog',
    title: 'Stillness Before the Miles',
    imageUrl: HERO_IMAGE_PATH,
    caption: 'Quiet pause before moving through the morning fog. Qudsiah Bagh, Delhi — Fajr Run 002.',
    category: 'Fajr Run editions',
    eventId: 'fajr-run-002',
    aspect: 'portrait',
  },
  {
    id: 'gal-fajr-002-pack',
    title: 'First Light Stride',
    imageUrl: '',
    caption: 'Replaceable archive slot — Upload a Fajr Run group photograph from the admin dashboard.',
    category: 'Fajr Run editions',
    eventId: 'fajr-run-002',
    aspect: 'landscape',
  },
  {
    id: 'gal-community-circle',
    title: 'After the Finish',
    imageUrl: '',
    caption: 'Replaceable archive slot — Post-run reflections and community gathering.',
    category: 'Community gatherings',
    eventId: '',
    aspect: 'square',
  },
  {
    id: 'gal-running-pace',
    title: 'Steady Together',
    imageUrl: '',
    caption: 'Replaceable archive slot — Documentary running moment on the route.',
    category: 'Running moments',
    eventId: '',
    aspect: 'wide',
  },
  {
    id: 'gal-bts-arrival',
    title: 'Before Anyone Arrives',
    imageUrl: '',
    caption: 'Replaceable archive slot — Early morning preparation and route check.',
    category: 'Behind the scenes',
    eventId: '',
    aspect: 'portrait',
  },
  {
    id: 'gal-community-tea',
    title: 'Shared Ground',
    imageUrl: '',
    caption: 'Replaceable archive slot — Companions staying back after the miles.',
    category: 'Community gatherings',
    eventId: '',
    aspect: 'landscape',
  },
];

// Editorial pillar dispatches (no fabricated member names or quotes).
export const DEFAULT_STORIES: StoryItem[] = [
  {
    id: 'story-movement',
    title: 'Discipline Begins Before Sunrise',
    slug: 'discipline-begins-before-sunrise',
    category: 'Movement',
    coverImage: '',
    excerpt: 'Consistency is built quietly, one morning and one mile at a time.',
    content:
      'Physical effort shapes more than endurance. When we choose to wake early, lace up, and move together, we practice turning intention into steady action.\n\nSahabaclub treats running not as a chase for medals, but as a weekly anchor for resilience, stewardship of the body, and showing up even when comfort asks us to stay home.',
    authorName: 'Sahabaclub Editorial',
    published: true,
  },
  {
    id: 'story-brotherhood',
    title: 'The Company You Keep on the Road',
    slug: 'the-company-you-keep-on-the-road',
    category: 'Brotherhood',
    coverImage: '',
    excerpt: 'Running alone tests the body. Running together strengthens character.',
    content:
      'You rarely remember every pace split, but you remember who stood beside you in the cold morning air. Good companionship steadies our steps and reminds us why we began.\n\nWhether it is your first five kilometres or a returning habit, the pace here always leaves room for conversation and encouragement.',
    authorName: 'Sahabaclub Editorial',
    published: true,
  },
  {
    id: 'story-purpose',
    title: 'Companions Towards Akhirah',
    slug: 'companions-towards-akhirah',
    category: 'Purpose',
    coverImage: HERO_IMAGE_PATH,
    excerpt: 'Why movement, faith, and friendship belong in the same conversation.',
    content:
      'Every gathering starts with intention. We come together not merely to cover distance, but to remember what lasts beyond the finish line.\n\nFaith gives our discipline direction. Companionship gives it warmth. Movement keeps us grounded, grateful, and ready to serve.',
    authorName: 'Sahabaclub Editorial',
    published: true,
  },
];
