import {
  BlogCategory,
  CastMember,
  EpisodeEntry,
  FaqItem,
  WhereToWatchItem,
} from '@/src/types';

export const VERIFIED_COVER_IMAGES = [
  { path: '/images/hero-cinema.jpg', label: 'Cinema Editorial (Default)' },
  { path: '/images/kdrama-banner.jpg', label: 'K-Drama Spotlight' },
  { path: '/images/cdrama-banner.jpg', label: 'C-Drama & Asian Series' },
  { path: '/images/100-days-deception-banner.jpg', label: 'Period / Spy Drama' },
  { path: '/images/good-partner-2-banner.jpg', label: 'Legal / Workplace Drama' },
  { path: '/images/the-blue-road-banner.jpg', label: 'Thriller / Mystery Series' },
  { path: '/images/nine-to-six-banner.jpg', label: 'Rom-Com / Office Drama' },
  { path: '/images/remarried-empress-banner.jpg', label: 'Fantasy / Royal Romance' },
  { path: '/images/final-table-banner.jpg', label: 'OTT Show / Competition' },
  { path: '/images/eetha-banner.jpg', label: 'Bollywood / Biopic' },
  { path: '/images/matrubhumi-banner.jpg', label: 'Bollywood / Period Drama' },
  { path: '/images/scene-banner.jpg', label: 'South Indian / OTT Crime Comedy' },
  { path: '/images/doomsday-banner.jpg', label: 'Hollywood / Sci-Fi Tentpole' },
  { path: '/images/doomsday-collection-banner.jpg', label: 'Box Office & Ticket Sales' },
  { path: '/images/dunesday-clash-banner.jpg', label: 'IMAX / Blockbuster Clash' },
  { path: '/images/spider-verse-banner.jpg', label: 'Animation / Superhero' },
  { path: '/images/noobmaster69-banner.jpg', label: 'Pop Culture & Rumours' },
] as const;

export type TrendNiche = 'all' | 'kdrama' | 'bollywood' | 'hollywood' | 'ott';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface TrendingTopicIdea {
  topic: string;
  suggestedTitle: string;
  angle: string;
  whyTrendingNow: string;
  category: BlogCategory;
  subCategory: string;
  targetKeywords: string[];
  estimatedTrafficPotential: 'High' | 'Rising' | 'Breakout';
  isSeries: boolean;
}

export interface GeneratedBlogDraft {
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: BlogCategory;
  subCategory: string;
  coverImage: string;
  tags: string[];
  rating: string;
  releaseDate: string;
  director: string;
  production: string;
  trailerUrl?: string;
  pros: string[];
  cons: string[];
  audienceReaction: string;
  finalVerdict: string;
  castMembers: CastMember[];
  whereToWatch: WhereToWatchItem[];
  faqs: FaqItem[];
  episodes?: EpisodeEntry[];
  readTime: string;
  wordCount: number;
  groundingSources: GroundingSource[];
}
