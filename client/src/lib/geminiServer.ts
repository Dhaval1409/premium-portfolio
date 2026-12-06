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

export class GeminiApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'GeminiApiError';
    this.status = status;
  }
}

interface LiveRssHeadline {
  title: string;
  source: string;
  link: string;
  pubDate: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
  if (!apiKey) {
    throw new GeminiApiError(
      500,
      'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in AI Studio Settings > Secrets (or Vercel Project Settings > Environment Variables).'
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

function isQuotaOrRateLimitError(err: unknown): boolean {
  const text = err instanceof Error ? err.message : String(err || '');
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  return (
    status === 429 ||
    text.includes('429') ||
    text.includes('RESOURCE_EXHAUSTED') ||
    text.toLowerCase().includes('exceeded your current quota') ||
    text.toLowerCase().includes('rate limit')
  );
}

function formatReadableGeminiError(err: unknown): GeminiApiError {
  if (err instanceof GeminiApiError) return err;
  if (isQuotaOrRateLimitError(err)) {
    return new GeminiApiError(
      429,
      'Your Gemini API key has reached its current free-tier quota (429). Wait ~60 seconds if you hit a per-minute limit, check your usage at https://ai.dev/rate-limit, or use a billing-enabled Gemini API key in Settings > Secrets / Vercel Environment Variables.'
    );
  }

  const raw = err instanceof Error ? err.message : String(err || 'AI generation failed.');
  // Avoid leaking raw JSON error payloads directly into UI banners
  if (raw.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { error?: { message?: string; code?: number } };
      if (parsed.error?.message) {
        return new GeminiApiError(parsed.error.code || 500, parsed.error.message);
      }
    } catch {
      // Fallback to raw message
    }
  }

  return new GeminiApiError(500, raw.slice(0, 320));
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

/**
 * Fetches real-time entertainment headlines from Google News RSS (hardcoded host, zero API quota).
 */
async function fetchLiveNewsRss(query: string, maxItems = 10): Promise<LiveRssHeadline[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
    query
  )}&hl=en-IN&gl=IN&ceid=IN:en`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'CinemaDesk-RSS-Reader/1.0',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
      signal: AbortSignal.timeout(6000),
      cache: 'no-store',
    });

    if (!res.ok) return [];
    const xml = await res.text();
    const items: LiveRssHeadline[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(xml)) !== null && items.length < maxItems) {
      const block = match[1];
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

      const rawTitle = titleMatch ? decodeXmlEntities(titleMatch[1]) : '';
      const rawLink = linkMatch ? decodeXmlEntities(linkMatch[1]) : '';
      const source = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : 'Google News';
      const pubDate = pubDateMatch ? decodeXmlEntities(pubDateMatch[1]) : '';

      if (!rawTitle || !rawLink) continue;
      try {
        const parsedUrl = new URL(rawLink);
        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') continue;
      } catch {
        continue;
      }

      // Strip trailing " - SourceName" from Google News titles
      const cleanTitle = rawTitle.replace(/\s+-\s+[^-]+$/, '').trim();
      items.push({
        title: cleanTitle || rawTitle,
        source,
        link: rawLink,
        pubDate,
      });
    }

    return items;
  } catch {
    return [];
  }
}

async function fetchNicheLiveHeadlines(niche: TrendNiche): Promise<LiveRssHeadline[]> {
  if (niche === 'kdrama') {
    return fetchLiveNewsRss('K-Drama Netflix OR Viki OR Prime review OR episode when:7d', 12);
  }
  if (niche === 'bollywood') {
    return fetchLiveNewsRss('Bollywood OR Indian movie box office collection OR review when:7d', 12);
  }
  if (niche === 'hollywood') {
    return fetchLiveNewsRss('Hollywood movie box office collection OR review when:7d', 12);
  }
  if (niche === 'ott') {
    return fetchLiveNewsRss('Netflix OR Prime Video new movie OR web series review India when:7d', 12);
  }

  // 'all' niche: combine K-Drama + Movies/OTT
  const [kdrama, cinema] = await Promise.all([
    fetchLiveNewsRss('K-Drama Netflix OR Prime review OR release when:7d', 6),
    fetchLiveNewsRss('Bollywood Hollywood box office collection OR Netflix review when:7d', 6),
  ]);
  const merged: LiveRssHeadline[] = [];
  const maxLen = Math.max(kdrama.length, cinema.length);
  for (let i = 0; i < maxLen; i++) {
    if (cinema[i]) merged.push(cinema[i]);
    if (kdrama[i]) merged.push(kdrama[i]);
  }
  return merged;
}

/**
 * Calls Gemini with automatic quota-aware fallback:
 * 1) gemini-4-hydrogen + Google Search Grounding
 * 2) gemini-4-hydrogen (using live RSS context, no Search Grounding tool)
 * 3) gemini-3.1-flash-lite (highest free-tier quota, using live RSS context)
 */
async function callGeminiWithQuotaFallback(params: {
  ai: GoogleGenAI;
  promptWithSearch: string;
  promptWithoutSearch: string;
}): Promise<{
  text: string;
  groundingSources: GroundingSource[];
  modelUsed: string;
}> {
  const attempts: Array<{ model: string; useSearch: boolean; prompt: string }> = [
    { model: 'gemini-4-hydrogen', useSearch: true, prompt: params.promptWithSearch },
    { model: 'gemini-4-hydrogen', useSearch: false, prompt: params.promptWithoutSearch },
    { model: 'gemini-3.1-flash-lite', useSearch: false, prompt: params.promptWithoutSearch },
  ];

  let lastError: unknown;

  for (const attempt of attempts) {
    try {
      const response = await params.ai.models.generateContent({
        model: attempt.model,
        contents: attempt.prompt,
        config: attempt.useSearch ? { tools: [{ googleSearch: {} }] } : undefined,
      });

      const text = response.text || '';
      if (!text.trim()) {
        throw new Error('Model returned an empty response.');
      }

      return {
        text,
        groundingSources: extractGroundingSources(response),
        modelUsed: attempt.useSearch ? `${attempt.model} + Google Search` : `${attempt.model} + Live News RSS`,
      };
    } catch (err: unknown) {
      lastError = err;
      // Only cascade on quota/rate-limit or unsupported tool errors
      if (isQuotaOrRateLimitError(err)) {
        continue;
      }
      // If search tool fails for any reason on attempt 1, fall through to RSS-grounded attempt
      if (attempt.useSearch) {
        continue;
      }
      throw formatReadableGeminiError(err);
    }
  }

  throw formatReadableGeminiError(lastError);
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

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // Continue to fence extraction
  }

  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    try {
      return JSON.parse(fencedMatch[1].trim()) as T;
    } catch {
      // Fall through to brace matching
    }
  }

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

function rssHeadlineToTopicIdea(
  item: LiveRssHeadline,
  niche: TrendNiche
): TrendingTopicIdea {
  const lower = item.title.toLowerCase();
  const isSeries =
    niche === 'kdrama' ||
    lower.includes('drama') ||
    lower.includes('season') ||
    lower.includes('episode') ||
    lower.includes('series') ||
    lower.includes('netflix');
  const category: BlogCategory = isSeries
    ? 'drama'
    : lower.includes('box office') || lower.includes('collection')
    ? 'news'
    : 'movies';

  const subCategory =
    niche === 'kdrama'
      ? 'K-Drama Trend'
      : niche === 'bollywood'
      ? 'Bollywood Desk'
      : niche === 'hollywood'
      ? 'Hollywood Desk'
      : niche === 'ott'
      ? 'OTT Release'
      : isSeries
      ? 'Trending Series'
      : 'Box Office & Cinema';

  const keywords = item.title
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .slice(0, 4)
    .map((w) => w.toLowerCase());

  return {
    topic: item.title.slice(0, 140),
    suggestedTitle: `${item.title.slice(0, 110)} — Review, Cast & Release Details`,
    angle: `Cover the trending release angle from ${item.source} with an original audience verdict, legal streaming guide, and FAQs.`,
    whyTrendingNow: `Actively trending in Google News (${item.source}${
      item.pubDate ? ` · ${item.pubDate.slice(0, 16)}` : ''
    }).`,
    category,
    subCategory,
    targetKeywords: [...keywords, 'review', 'where to watch'].slice(0, 5),
    estimatedTrafficPotential: 'Rising',
    isSeries,
  };
}

export async function discoverTrendingTopics(params: {
  niche: TrendNiche;
  existingTitles: string[];
}): Promise<{
  topics: TrendingTopicIdea[];
  groundingSources: GroundingSource[];
  quotaNotice?: string;
}> {
  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Always fetch real-time Google News RSS headlines first (zero quota, instant)
  const rssHeadlines = await fetchNicheLiveHeadlines(params.niche);
  const rssSources: GroundingSource[] = rssHeadlines.slice(0, 8).map((h) => ({
    title: `${h.source}: ${h.title.slice(0, 60)}`,
    uri: h.link,
  }));

  const rssContextBlock =
    rssHeadlines.length > 0
      ? `LIVE GOOGLE NEWS HEADLINES FROM THIS WEEK:\n${rssHeadlines
          .map((h, i) => `${i + 1}. "${h.title}" (${h.source}, ${h.pubDate})`)
          .join('\n')}`
      : '';

  const alreadyCovered = params.existingTitles
    .slice(0, 35)
    .map((t) => `- ${t}`)
    .join('\n');

  const baseInstructions = `You are the senior SEO editor of "Cinema Desk", an Indian & global entertainment publication focused on movies, K-Dramas, box office tracking, and OTT reviews.
Today's date is ${todayStr}.

Discover 6 REAL, CURRENTLY TRENDING entertainment topics that people are actively searching right now in this niche:
${getNicheInstruction(params.niche)}

${rssContextBlock}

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

  try {
    const ai = getGeminiClient();
    const result = await callGeminiWithQuotaFallback({
      ai,
      promptWithSearch: `Use Google Search AND the live headlines below to verify today's freshest trending topics.\n\n${baseInstructions}`,
      promptWithoutSearch: `Use the live Google News headlines provided below as your verified real-time source.\n\n${baseInstructions}`,
    });

    const parsed = extractJsonBlock<{ topics?: unknown[] }>(result.text);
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

    if (topics.length > 0) {
      return {
        topics,
        groundingSources:
          result.groundingSources.length > 0 ? result.groundingSources : rssSources,
      };
    }
  } catch (err: unknown) {
    // If Gemini hit quota/429, still return real live Google News RSS trends with a transparent notice!
    if (rssHeadlines.length > 0 && isQuotaOrRateLimitError(err)) {
      const existingLower = params.existingTitles.map((t) => t.toLowerCase());
      const freshRss = rssHeadlines
        .filter(
          (h) =>
            !existingLower.some((ex) =>
              ex.includes(h.title.toLowerCase().slice(0, 22))
            )
        )
        .slice(0, 6)
        .map((h) => rssHeadlineToTopicIdea(h, params.niche));

      return {
        topics: freshRss,
        groundingSources: rssSources,
        quotaNotice:
          'Showing live Google News RSS trends directly because your Gemini API key hit its current quota limit (429). Check your quota at https://ai.dev/rate-limit before generating full AI drafts.',
      };
    }
    throw formatReadableGeminiError(err);
  }

  throw new GeminiApiError(
    500,
    'Could not discover trending topics right now. Please try scanning again.'
  );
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

  // Fetch free live Google News context for this exact topic so RSS-grounded fallback stays accurate
  const topicNews = await fetchLiveNewsRss(
    `${params.topic} cast OR release OR review OR box office`,
    6
  );
  const rssSources: GroundingSource[] = topicNews.map((h) => ({
    title: `${h.source}: ${h.title.slice(0, 60)}`,
    uri: h.link,
  }));
  const topicNewsContext =
    topicNews.length > 0
      ? `RECENT LIVE NEWS CONTEXT FOR THIS TOPIC:\n${topicNews
          .map((h, i) => `${i + 1}. "${h.title}" (${h.source}, ${h.pubDate})`)
          .join('\n')}`
      : '';

  const coverList = VERIFIED_COVER_IMAGES.map((i) => `"${i.path}" (${i.label})`).join(', ');
  const existingSlugsNote = (params.existingSlugs || []).slice(0, 25).join(', ');

  const episodeInstruction = params.includeEpisodes
    ? `ALSO include an "episodes" array containing 6 to 10 episode entries (Episode 1 through the latest aired episodes or finale) with: episodeNumber (number), title (string), airDate (string), rating (e.g. "8.6 / 10"), spoilerWarning (true), summary (2 sentences), whatWorked (1 sentence), whatDidntWork (1 sentence).`
    : `Omit "episodes" or return an empty array [].`;

  const basePrompt = `You are the lead film & television critic at "Cinema Desk" (a high-authority editorial publication following Google AdSense and Google Discover editorial quality standards).
Today's date is ${todayStr}.

Write an original, deeply researched review/editorial article for this topic:
TOPIC: ${params.topic}
${params.angle ? `EDITORIAL ANGLE: ${params.angle}` : ''}
${params.category ? `PREFERRED CATEGORY: ${params.category}` : ''}

${topicNewsContext}

WRITING & ADSENSE QUALITY RULES:
1. Write an ORIGINAL, insightful, human-sounding editorial article of **900 to 1,150 words** in the "content" field.
2. Structure "content" with clear Markdown H3 subheadings ("### Heading") and rich paragraphs (at least 5 distinct sections: Opening Hook & Context, Story & Setup without Major Spoilers, Performances & Craft Analysis, Standout Strengths vs Pacing Drawbacks, Audience Verdict & Should You Watch).
3. Include accurate factual details—do not invent fake box office figures. If a figure is estimated or early, label it transparently.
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

  const result = await callGeminiWithQuotaFallback({
    ai,
    promptWithSearch: `Use Google Search to verify REAL, UP-TO-DATE facts (cast, director, release date, streaming platform, IMDb/audience reception, box office numbers if applicable).\n\n${basePrompt}`,
    promptWithoutSearch: `Use the recent live news headlines above and your verified knowledge of this title.\n\n${basePrompt}`,
  });

  const data = extractJsonBlock<Record<string, unknown>>(result.text);

  const title = String(data.title || params.topic).trim().slice(0, 220);
  const category = sanitizeCategory(data.category || params.category);
  const content = String(data.content || '').trim().slice(0, 48000);
  if (content.length < 250) {
    throw new GeminiApiError(
      500,
      'Generated article body was too short. Please try generating again.'
    );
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
    groundingSources:
      result.groundingSources.length > 0 ? result.groundingSources : rssSources,
  };
}
