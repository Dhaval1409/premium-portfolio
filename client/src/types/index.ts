export interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  thumbnail: string;
  images?: string[];
  tags: string[];
  category?: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  createdAt: string;
}

export type BlogCategory = 'movies' | 'drama' | 'news' | 'rumours' | 'tech' | 'study';

export type RumourStatus = 'Confirmed' | 'Reported' | 'Unverified' | 'Debunked';

export interface CastMember {
  name: string;
  characterName: string;
  description: string;
  actorImage?: string;
}

export interface GalleryImage {
  url: string;
  caption?: string;
}

export interface ReviewerComparisonItem {
  reviewerName: string;
  channel?: string;
  opinion: string;
  verdict: string;
  rating?: string;
  videoUrl?: string;
}

export interface EpisodeEntry {
  episodeNumber: number;
  title: string;
  airDate?: string;
  rating?: string;
  spoilerWarning?: boolean;
  summary: string;
  whatWorked?: string;
  whatDidntWork?: string;
}

export interface RumourItem {
  claim: string;
  status: RumourStatus;
  sourceNote: string;
  verifiedAt: string;
}

export interface WhereToWatchItem {
  platform: string;
  region: string;
  availability: string;
  lastVerified: string;
}

export interface BoxOfficeSnapshot {
  advanceBooking?: string;
  openingDay?: string;
  worldwideTotal?: string;
  audienceScore?: string;
  verdict?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ContentBlock {
  type: 'markdown' | 'cast_grid' | 'highlight_alert';
  body?: string;
  castMembers?: CastMember[];
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: BlogCategory;
  subCategory?: string;
  coverImage: string;
  galleryImages?: GalleryImage[];
  castMembers?: CastMember[];
  tags: string[];
  relatedSlugs?: string[];
  contentBlocks?: ContentBlock[];
  rating?: string;
  releaseDate?: string;
  director?: string;
  production?: string;
  trailerUrl?: string;
  pros?: string[];
  cons?: string[];
  audienceReaction?: string;
  finalVerdict?: string;
  rumourStatus?: RumourStatus;
  reviewerComparisons?: ReviewerComparisonItem[];
  episodes?: EpisodeEntry[];
  rumoursList?: RumourItem[];
  whereToWatch?: WhereToWatchItem[];
  boxOffice?: BoxOfficeSnapshot;
  faqs?: FaqItem[];
  featured?: boolean;
  status: 'draft' | 'published';
  publishedAt: string;
  createdAt?: string;
  updatedAt?: string;
  readTime: string;
}

export interface UpcomingRelease {
  id: string;
  title: string;
  format: 'Bollywood' | 'Hollywood' | 'South Indian' | 'K-Drama' | 'C-Drama' | 'J-Drama';
  releaseDate: string;
  month: string;
  directorOrCreator: string;
  cast: string;
  platform: string;
  status: 'Confirmed' | 'Reported' | 'Anticipated';
  linkedSlug?: string;
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}