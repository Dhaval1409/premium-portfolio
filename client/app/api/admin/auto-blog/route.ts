import { NextRequest, NextResponse } from 'next/server';
import {
  discoverTrendingTopics,
  GeminiApiError,
  generateSeoBlogDraft,
  TrendNiche,
  verifyAdminFirebaseToken,
} from '@/src/lib/geminiServer';
import { BlogCategory } from '@/src/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const ALLOWED_NICHES: TrendNiche[] = ['all', 'kdrama', 'bollywood', 'hollywood', 'ott'];
const ALLOWED_CATEGORIES: BlogCategory[] = ['movies', 'drama', 'news', 'rumours', 'tech', 'study'];

export async function POST(request: NextRequest) {
  // 1. Server-side Firebase Admin token verification
  const authResult = await verifyAdminFirebaseToken(request.headers.get('authorization'));
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  // 2. Parse and validate request JSON
  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Invalid JSON request payload.' }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const action = typeof body.action === 'string' ? body.action.trim() : '';

  try {
    if (action === 'discover') {
      const rawNiche = typeof body.niche === 'string' ? body.niche.trim() : 'all';
      const niche: TrendNiche = ALLOWED_NICHES.includes(rawNiche as TrendNiche)
        ? (rawNiche as TrendNiche)
        : 'all';

      const existingTitles = Array.isArray(body.existingTitles)
        ? body.existingTitles
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
            .map((t) => t.trim().slice(0, 160))
            .slice(0, 50)
        : [];

      const result = await discoverTrendingTopics({ niche, existingTitles });
      return NextResponse.json(result, { status: 200 });
    }

    if (action === 'generate') {
      const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 200) : '';
      if (topic.length < 3) {
        return NextResponse.json(
          { error: 'Please provide a movie, drama, or trending topic (at least 3 characters).' },
          { status: 400 }
        );
      }

      const angle =
        typeof body.angle === 'string' ? body.angle.trim().slice(0, 260) : undefined;
      const rawCat = typeof body.category === 'string' ? body.category.trim() : '';
      const category = ALLOWED_CATEGORIES.includes(rawCat as BlogCategory)
        ? (rawCat as BlogCategory)
        : undefined;
      const includeEpisodes = Boolean(body.includeEpisodes);

      const existingSlugs = Array.isArray(body.existingSlugs)
        ? body.existingSlugs
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .map((s) => s.trim().slice(0, 120))
            .slice(0, 60)
        : [];

      const draft = await generateSeoBlogDraft({
        topic,
        angle,
        category,
        includeEpisodes,
        existingSlugs,
      });

      return NextResponse.json({ draft }, { status: 200 });
    }

    return NextResponse.json(
      { error: 'Unsupported action. Expected "discover" or "generate".' },
      { status: 400 }
    );
  } catch (error: unknown) {
    console.error('AI Auto-Blog API error:', error);
    if (error instanceof GeminiApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message =
      error instanceof Error
        ? error.message
        : 'AI generation failed. Please check server logs and try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
