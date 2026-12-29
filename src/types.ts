import type { Timestamp } from 'firebase/firestore/lite';

export type EventStatus =
  | 'Upcoming'
  | 'Registration Open'
  | 'Fully Booked'
  | 'Completed'
  | 'Cancelled';

export type RegistrationStatus = 'Confirmed' | 'Cancelled' | 'Attended';

export type AgeRange = '18-24' | '25-34' | '35-44' | '45+';

export type RunningExperience = 'Beginner' | 'Intermediate' | 'Advanced' | 'Returning';

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export type GalleryCategory =
  | 'Fajr Run editions'
  | 'Community gatherings'
  | 'Running moments'
  | 'Behind the scenes';

export type GalleryAspect = 'portrait' | 'landscape' | 'square' | 'wide';

export type StoryCategory =
  | 'Movement'
  | 'Brotherhood'
  | 'Purpose'
  | 'Member Story'
  | 'Dispatch';

export type ContactSubject =
  | 'General Enquiry'
  | 'Community Collaboration'
  | 'Event Partnership'
  | 'Press & Media'
  | 'Other';

export type ContactMessageStatus = 'New' | 'Read' | 'Replied' | 'Archived';

export interface SahabaEvent {
  id: string;
  title: string;
  slug: string;
  edition: string;
  date: string;
  time: string;
  location: string;
  meetingPoint: string;
  plusCode: string;
  description: string;
  coverImage: string;
  galleryImages: string[];
  registrationUrl: string;
  guidelines: string;
  status: EventStatus;
  featured: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  emergencyContact: string;
  agreedToGuidelines: boolean;
  status: RegistrationStatus;
  createdAt?: Timestamp | null;
}

export interface MemberApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  ageRange: AgeRange;
  runningExperience: RunningExperience;
  interests: string[];
  applicationReason: string;
  consent: boolean;
  applicationStatus: ApplicationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface GalleryItem {
  id: string;
  title: string;
  imageUrl: string;
  caption: string;
  category: GalleryCategory;
  eventId: string;
  aspect: GalleryAspect;
  createdAt?: Timestamp | null;
}

export interface StoryItem {
  id: string;
  title: string;
  slug: string;
  category: StoryCategory;
  coverImage: string;
  excerpt: string;
  content: string;
  authorName: string;
  published: boolean;
  publishedAt?: Timestamp | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: ContactSubject;
  message: string;
  status: ContactMessageStatus;
  createdAt?: Timestamp | null;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt?: Timestamp | null;
}

export const EVENT_STATUSES: EventStatus[] = [
  'Upcoming',
  'Registration Open',
  'Fully Booked',
  'Completed',
  'Cancelled',
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Fajr Run editions',
  'Community gatherings',
  'Running moments',
  'Behind the scenes',
];

export const STORY_CATEGORIES: StoryCategory[] = [
  'Movement',
  'Brotherhood',
  'Purpose',
  'Member Story',
  'Dispatch',
];

export const CONTACT_SUBJECTS: ContactSubject[] = [
  'General Enquiry',
  'Community Collaboration',
  'Event Partnership',
  'Press & Media',
  'Other',
];

export const AGE_RANGES: AgeRange[] = ['18-24', '25-34', '35-44', '45+'];

export const RUNNING_EXPERIENCES: RunningExperience[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Returning',
];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Pending',
  'Approved',
  'Rejected',
];

export const FITNESS_INTERESTS = [
  'Fajr Runs',
  'Distance Running',
  'Interval Training',
  'Strength & Mobility',
  'Walking & Recovery',
  'Community Gatherings',
  'Volunteer & Pacing',
  'Photography & Archive',
] as const;

export const HERO_IMAGE_PATH = '/assets/aistudio/IMG_20261226_014413_b4634f90.jpg';
export const SAHABACLUB_GROUP_IMAGE_PATH =
  '/assets/aistudio/file_0000000053c09211b2250ee1c13ba1f0_8af3800b.png';
export const EVENTS_HERO_IMAGE_PATH =
  '/assets/aistudio/IMG_20261222_003652_8c13fd84.jpg';
export const EVENTS_HUB_BG_IMAGE_PATH =
  '/assets/aistudio/IMG_20261224_231658_622_884f50c4.jpg';
export const SAHABACLUB_LOGO_PATH = '/assets/sahabaclub-logo.png';
export const SAHABA_LOGO_PATH = '/assets/sahaba-logo.png';
export const ADMIN_BOOTSTRAP_EMAIL = 'bayisbasheer@gmail.com';
