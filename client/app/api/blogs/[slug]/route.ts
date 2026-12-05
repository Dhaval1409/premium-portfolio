import { NextResponse } from 'next/server';
import { getBlogBySlug } from '@/src/lib/store';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const blog = getBlogBySlug(slug);

  if (!blog) {
    return NextResponse.json({ message: 'Article not found' }, { status: 404 });
  }

  return NextResponse.json(blog, { status: 200 });
}
