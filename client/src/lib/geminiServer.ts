import { GoogleGenAI } from '@google/genai';
import firebaseConfig from '../../../firebase-applet-config.json';
import {
  BlogCategory,
  CastMember,
  EpisodeEntry,
  FaqItem,
  WhereToWatchItem,
} from '@/src/types';
import {
  GeneratedBlogDraft,
  GroundingSource,
  TrendingTopicIdea,
  TrendNiche,
  VERIFIED_COVER_IMAGES,
} from '@/src/lib/autoBlogShared';

export type { GeneratedBlogDraft, GroundingSource, TrendingTopicIdea, TrendNiche };
export { VERIFIED_COVER_IMAGES };

export const PRIMARY_ADMIN_EMAIL = 'dhavalbofar@gmail.com';

const ALLOWED_IMAGE_SET = new Set<string>(VERIFIED_COVER_IMAGES.map((i) => i.path));

const ALLOWED_CATEGORIES: BlogCategory[] = [
  'movies',
  'drama',
  'news',
  'rumours',
  'tech',
  'study',
];

export interface VerifiedAdminIdentity {
  uid: string;
  email: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'Server GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to your deployment environment variables to enable AI Trend Finder & Auto-Blog.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Verifies a Firebase ID token from the Authorization header server-side via
 * Firebase Identity Toolkit and checks authorization against PRIMARY_ADMIN_EMAIL
 * or Firestore settings/access.allowedEmails.
 */
export async function verifyAdminFirebaseToken(
  authHeader: string | null
): Promise<{ ok: true; admin: VerifiedAdminIdentity } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing admin authentication token.' };
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    return { ok: false, status: 401, error: 'Invalid authentication token.' };
  }

  const lookupUrl = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
    firebaseConfig.apiKey
  )}`;

  let lookupRes: Response;
  try {
    lookupRes = await fetch(lookupUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      cache: 'no-store',
    });
  } catch {
    return { ok: false, status: 503, error: 'Could not reach Firebase Auth verification service.' };
  }

  if (!lookupRes.ok) {
    return { ok: false, status: 401, error: 'Expired or invalid Firebase session. Please sign in again.' };
  }

  const lookupJson = (await lookupRes.json()) as {
    users?: Array<{
      localId?: string;
      email?: string;
      emailVerified?: boolean;
    }>;
  };

  const userRecord = lookupJson.users?.[0];
  const email = (userRecord?.email || '').trim().toLowerCase();
  const uid = userRecord?.localId || '';
  const emailVerified = Boolean(userRecord?.emailVerified);

  if (!uid || !email || !emailVerified) {
    return { ok: false, status: 403, error: 'A verified Google admin account is required.' };
  }

  if (email === PRIMARY_ADMIN_EMAIL) {
    return { ok: true, admin: { uid, email } };
  }

  // Check Firestore settings/access.allowedEmails using the caller's verified ID token
  try {
    const accessDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId
    )}/documents/settings/access`;

    const fsRes = await fetch(accessDocUrl, {
      method: 'GET',
      headers: { Authorization: `Bearer ${idToken}` },
      cache: 'no-store',
    });

    if (fsRes.ok) {
      const fsJson = (await fsRes.json()) as {
        fields?: {
          allowedEmails?: {
            arrayValue?: {
              values?: Array<{ stringValue?: string }>;
            };
          };
        };
      };
      const values = fsJson.fields?.allowedEmails?.arrayValue?.values || [];
      const allowed = values
        .map((v) => (v.stringValue || '').trim().toLowerCase())
        .filter(Boolean);
      if (allowed.includes(email)) {
        return { ok: true, admin: { uid, email } };
      }
    }
  } catch {
    // Fall through to 403
  }

  return { ok: false, status: 403, error: 'Your Google account does not have editor access.' };
}

function extractGroundingSources(response: unknown): GroundingSource[] {
  const sources: GroundingSource[] = [];
  const seen = new Set<string>();

  const candidates = (
    response as {
      candidates?: Array<{
        groundingMetadata?: {
          groundingChunks?: Array<{
            web?: { uri?: string; title?: string };
          }>;
        };
      }>;
    }
  )?.candidates;

  const chunks = candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return sources;

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    const title = chunk?.web?.title?.trim();
    if (!uri || seen.has(uri)) continue;
    try {
      const parsed = new URL(uri);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
      seen.add(uri);
      sources.push({
        uri,
        title: title || parsed.hostname,
      });
    } catch {
      continue;
    }
    if (sources.length >= 8) break;
  }

  return sources;
}

function extractJsonBlock<T>(rawText: string): T {
  const trimmed = rawText.trim();

  // Try direct parse first
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // Continue to fence extraction
  }

  // Strip ```json ... ``` fences if present
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    try {
      return JSON.parse(fencedMatch[1].trim()) as T;
    } catch {
      // Fall through to brace matching
    }
  }

  // Extract outermost JSON object
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const candidate = trimmed.slice(firstBrace, lastBrace + 1);
    return JSON.parse(candidate) as T;
  }

  throw new Error('AI response could not be parsed as structured JSON. Please retry.');
}

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 95);
  return cleaned.length >= 3 ? cleaned : `cinema-desk-post-${Date.now()}`;
}

function sanitizeCategory(raw: unknown): BlogCategory {
  if (typeof raw === 'string' && ALLOWED_CATEGORIES.includes(raw as BlogCategory)) {
    return raw as BlogCategory;
  }
  return 'movies';
}

function sanitizeCoverImage(raw: unknown, category: BlogCategory): string {
  if (typeof raw === 'string' && ALLOWED_IMAGE_SET.has(raw.trim())) {
    return raw.trim();
  }
  if (category === 'drama') return '/images/kdrama-banner.jpg';
  if (category === 'rumours') return '/images/noobmaster69-banner.jpg';
  if (category === 'news') return '/images/doomsday-collection-banner.jpg';
  return '/images/hero-cinema.jpg';
}

function sanitizeYoutubeUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol === 'https:' &&
      (host === 'www.youtube.com' || host === 'youtube.com' || host === 'youtu.be')
    ) {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function getNicheInstruction(niche: TrendNiche): string {
  switch (niche) {
    case 'kdrama':
      return 'Latest trending K-Dramas, C-Dramas, and Netflix/Viki/Prime Korean & Asian series premiering or going viral right now (reviews, episode guides, ending explained, cast updates).';
    case 'bollywood':
      return 'Latest trending Bollywood & South Indian theatrical releases, box office collections, opening day reactions, and Indian OTT premieres right now.';
    case 'hollywood':
      return 'Latest trending Hollywood blockbusters, worldwide box office milestones, trailer drops, IMAX clashes, and superhero/sci-fi releases right now.';
    case 'ott':
      return 'Latest trending Netflix, Amazon Prime Video, JioHotstar, Apple TV+, and Rakuten Viki web series and movies trending in India and globally right now.';
    default:
      return 'A high-traffic mix of trending Bollywood/Indian movies, Hollywood box office news, viral K-Dramas/C-Dramas, and new Netflix/Prime OTT releases right now.';
  }
}

export async function discoverTrendingTopics(params: {
  niche: TrendNiche;
  existingTitles: string[];
}): Promise<{ topics: TrendingTopicIdea[]; groundingSources: GroundingSource[] }> {
  const ai = getGeminiClient();
  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const alreadyCovered = params.existingTitles
    .slice(0, 35)
    .map((t) => `- ${t}`)
    .join('\n');

  const prompt = `You are the senior SEO editor of "Cinema Desk", an Indian & global entertainment publication focused on movies, K-Dramas, box office tracking, and OTT reviews.
Today's date is ${todayStr}.

Use Google Search to discover 6 REAL, CURRENTLY TRENDING entertainment topics that people are actively searching right now in this niche:
${getNicheInstruction(params.niche)}

AVOID duplicating topics already published on our site:
${alreadyCovered || '- (none yet)'}

Focus on high-intent, rankable long-tail search angles (e.g., "Ending Explained", "Episode Review Guide", "Box Office Collection & Verdict", "OTT Release Date & Review", "Cast & Real Story").
STRICT POLICY: Never suggest piracy, illegal downloads, Telegram links, or leak topics.

Return ONLY valid JSON (no markdown commentary outside the JSON object) matching this exact structure:
{
  "topics": [
    {
      "topic": "Short movie/drama name + focus (e.g., 'Good Partner 2 Finale Ending Explained')",
      "suggestedTitle": "Compelling 55-68 character SEO blog headline",
      "angle": "Specific search-intent angle that beats big news sites",
      "whyTrendingNow": "1-2 sentences citing the real current trigger (release date, viral episode, box office milestone, or OTT drop)",
      "category": "movies" | "drama" | "news" | "rumours",
      "subCategory": "2-3 word badge like 'K-Drama Review', 'Bollywood Box Office', 'Netflix OTT', 'Hollywood News'",
      "targetKeywords": ["keyword 1", "keyword 2", "keyword 3", "keyword 4"],
      "estimatedTrafficPotential": "Breakout" | "High" | "Rising",
      "isSeries": true or false
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const rawText = response.text || '';
  const parsed = extractJsonBlock<{ topics?: unknown[] }>(rawText);
  const rawList = Array.isArray(parsed.topics) ? parsed.topics : [];

  const topics: TrendingTopicIdea[] = rawList
    .slice(0, 6)
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const pot = String(obj.estimatedTrafficPotential || 'High');
      const estimatedTrafficPotential: TrendingTopicIdea['estimatedTrafficPotential'] =
        pot === 'Breakout' || pot === 'Rising' ? pot : 'High';

      return {
        topic: String(obj.topic || '').trim().slice(0, 140),
        suggestedTitle: String(obj.suggestedTitle || obj.topic || '').trim().slice(0, 160),
        angle: String(obj.angle || '').trim().slice(0, 220),
        whyTrendingNow: String(obj.whyTrendingNow || '').trim().slice(0, 320),
        category: sanitizeCategory(obj.category),
        subCategory: String(obj.subCategory || 'Entertainment Desk').trim().slice(0, 50),
        targetKeywords: Array.isArray(obj.targetKeywords)
          ? obj.targetKeywords
              .filter((k): k is string => typeof k === 'string' && k.trim().length > 0)
              .map((k) => k.trim().slice(0, 60))
              .slice(0, 6)
          : [],
        estimatedTrafficPotential,
        isSeries: Boolean(obj.isSeries),
      };
    })
    .filter((t) => t.topic.length > 0);

  if (topics.length === 0) {
    throw new Error('Could not discover trending topics right now. Please try scanning again.');
  }

  return {
    topics,
    groundingSources: extractGroundingSources(response),
  };
}

export async function generateSeoBlogDraft(params: {
  topic: string;
  angle?: string;
  category?: BlogCategory;
  includeEpisodes?: boolean;
  existingSlugs?: string[];
}): Promise<GeneratedBlogDraft> {
  const ai = getGeminiClient();
  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const coverList = VERIFIED_COVER_IMAGES.map((i) => `"${i.path}" (${i.label})`).join(', ');
  const existingSlugsNote = (params.existingSlugs || []).slice(0, 25).join(', ');

  const episodeInstruction = params.includeEpisodes
    ? `ALSO include an "episodes" array containing 6 to 10 episode entries (Episode 1 through the latest aired episodes or finale) with: episodeNumber (number), title (string), airDate (string), rating (e.g. "8.6 / 10"), spoilerWarning (true), summary (2 sentences), whatWorked (1 sentence), whatDidntWork (1 sentence).`
    : `Omit "episodes" or return an empty array [].`;

  const prompt = `You are the lead film & television critic at "Cinema Desk" (a high-authority editorial publication following Google AdSense and Google Discover editorial quality standards).
Today's date is ${todayStr}.

Use Google Search to verify REAL, UP-TO-DATE facts (cast, director, release date, streaming platform, IMDb/audience reception, box office numbers if applicable) for this topic:
TOPIC: ${params.topic}
${params.angle ? `EDITORIAL ANGLE: ${params.angle}` : ''}
${params.category ? `PREFERRED CATEGORY: ${params.category}` : ''}

WRITING & ADSENSE QUALITY RULES:
1. Write an ORIGINAL, insightful, human-sounding editorial article of **900 to 1,150 words** in the "content" field.
2. Structure "content" with clear Markdown H3 subheadings ("### Heading") and rich paragraphs (at least 5 distinct sections: Opening Hook & Context, Story & Setup without Major Spoilers, Performances & Craft Analysis, Standout Strengths vs Pacing Drawbacks, Audience Verdict & Should You Watch).
3. Include specific factual details verified via Google Search—do not invent fake cast members or fake box office figures. If a figure is estimated or early, label it transparently.
4. ZERO piracy, ZERO illegal streaming or download mentions, ZERO copyrighted script dumps. Only list official legal streaming/theatrical availability in "whereToWatch".
5. Include 4 high-intent "People Also Ask" style FAQs in "faqs" so the article qualifies for Google FAQ rich results.
6. Choose the best-matching "coverImage" STRICTLY from this verified local asset list: ${coverList}.
7. Ensure "slug" is clean kebab-case, SEO-friendly, and does NOT match any of these existing slugs: ${existingSlugsNote || '(none)'}.
8. ${episodeInstruction}

Return ONLY valid JSON (no prose before or after the JSON object) matching this exact schema:
{
  "title": "60-72 char compelling SEO headline",
  "slug": "clean-seo-kebab-slug",
  "summary": "140-160 character meta description / editorial deck",
  "content": "Full 900-1150 word original article using ### subheadings and blank lines between paragraphs",
  "category": "movies" | "drama" | "news" | "rumours",
  "subCategory": "2-3 word label e.g. 'K-Drama Review' or 'Box Office Report'",
  "coverImage": "/images/...",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6"],
  "rating": "e.g. '4.0 / 5' or '8.4 / 10'",
  "releaseDate": "e.g. 'December 2026'",
  "director": "Real director or creator name",
  "production": "Studio or network + OTT platform",
  "pros": ["Strength 1", "Strength 2", "Strength 3", "Strength 4"],
  "cons": ["Drawback 1", "Drawback 2", "Drawback 3"],
  "audienceReaction": "2-3 sentence synthesis of real viewer & social discussion",
  "finalVerdict": "2-3 sentence decisive editorial recommendation",
  "castMembers": [
    { "name": "Actor Name", "characterName": "Role Name", "description": "1 sentence on their performance" }
  ],
  "whereToWatch": [
    { "platform": "Netflix / Prime Video / Theaters", "region": "India & Global", "availability": "Streaming with subtitles / Now in Theaters", "lastVerified": "${todayStr}" }
  ],
  "faqs": [
    { "question": "High-search question 1?", "answer": "Clear factual 2-sentence answer." }
  ],
  "episodes": []
}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const rawText = response.text || '';
  const data = extractJsonBlock<Record<string, unknown>>(rawText);

  const title = String(data.title || params.topic).trim().slice(0, 220);
  const category = sanitizeCategory(data.category || params.category);
  const content = String(data.content || '').trim().slice(0, 48000);
  if (content.length < 250) {
    throw new Error('Generated article body was too short. Please try generating again.');
  }

  let slug = sanitizeSlug(String(data.slug || title));
  if (params.existingSlugs?.includes(slug)) {
    slug = sanitizeSlug(`${slug}-${new Date().getFullYear()}-${Math.floor(Math.random() * 90 + 10)}`);
  }

  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const readTime = `${Math.max(3, Math.ceil(wordCount / 200))} min read`;

  const stringList = (val: unknown, max: number): string[] =>
    Array.isArray(val)
      ? val
          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
          .map((x) => x.trim().slice(0, 240))
          .slice(0, max)
      : [];

  const castMembers: CastMember[] = Array.isArray(data.castMembers)
    ? data.castMembers
        .slice(0, 8)
        .map((c) => {
          const obj = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
          return {
            name: String(obj.name || '').trim().slice(0, 80),
            characterName: String(obj.characterName || 'Lead Role').trim().slice(0, 80),
            description: String(obj.description || '').trim().slice(0, 240),
          };
        })
        .filter((c) => c.name.length > 0)
    : [];

  const whereToWatch: WhereToWatchItem[] = Array.isArray(data.whereToWatch)
    ? data.whereToWatch
        .slice(0, 5)
        .map((w) => {
          const obj = (w && typeof w === 'object' ? w : {}) as Record<string, unknown>;
          return {
            platform: String(obj.platform || '').trim().slice(0, 80),
            region: String(obj.region || 'India & Global').trim().slice(0, 80),
            availability: String(obj.availability || 'Official release').trim().slice(0, 140),
            lastVerified: String(obj.lastVerified || todayStr).trim().slice(0, 60),
          };
        })
        .filter((w) => w.platform.length > 0)
    : [];

  const faqs: FaqItem[] = Array.isArray(data.faqs)
    ? data.faqs
        .slice(0, 6)
        .map((f) => {
          const obj = (f && typeof f === 'object' ? f : {}) as Record<string, unknown>;
          return {
            question: String(obj.question || '').trim().slice(0, 200),
            answer: String(obj.answer || '').trim().slice(0, 600),
          };
        })
        .filter((f) => f.question.length > 0 && f.answer.length > 0)
    : [];

  const episodes: EpisodeEntry[] | undefined =
    params.includeEpisodes && Array.isArray(data.episodes) && data.episodes.length > 0
      ? data.episodes
          .slice(0, 20)
          .map((ep, idx) => {
            const obj = (ep && typeof ep === 'object' ? ep : {}) as Record<string, unknown>;
            const num = Number(obj.episodeNumber);
            return {
              episodeNumber: Number.isFinite(num) && num > 0 ? Math.floor(num) : idx + 1,
              title: String(obj.title || `Episode ${idx + 1}`).trim().slice(0, 140),
              airDate: obj.airDate ? String(obj.airDate).trim().slice(0, 60) : undefined,
              rating: obj.rating ? String(obj.rating).trim().slice(0, 24) : undefined,
              spoilerWarning: obj.spoilerWarning !== false,
              summary: String(obj.summary || '').trim().slice(0, 500),
              whatWorked: obj.whatWorked ? String(obj.whatWorked).trim().slice(0, 300) : undefined,
              whatDidntWork: obj.whatDidntWork
                ? String(obj.whatDidntWork).trim().slice(0, 300)
                : undefined,
            };
          })
          .filter((ep) => ep.summary.length > 0)
      : undefined;

  return {
    title,
    slug,
    summary: String(data.summary || title).trim().slice(0, 420),
    content,
    category,
    subCategory: String(data.subCategory || 'Editorial Review').trim().slice(0, 60),
    coverImage: sanitizeCoverImage(data.coverImage, category),
    tags: stringList(data.tags, 10),
    rating: String(data.rating || '3.8 / 5').trim().slice(0, 28),
    releaseDate: String(data.releaseDate || todayStr).trim().slice(0, 60),
    director: String(data.director || 'Cinema Desk Verified').trim().slice(0, 120),
    production: String(data.production || 'Official Theatrical / OTT Release').trim().slice(0, 120),
    trailerUrl: sanitizeYoutubeUrl(data.trailerUrl),
    pros: stringList(data.pros, 6),
    cons: stringList(data.cons, 6),
    audienceReaction: String(data.audienceReaction || '').trim().slice(0, 1000),
    finalVerdict: String(data.finalVerdict || '').trim().slice(0, 1000),
    castMembers,
    whereToWatch,
    faqs,
    episodes,
    readTime,
    wordCount,
    groundingSources: extractGroundingSources(response),
  };
}
