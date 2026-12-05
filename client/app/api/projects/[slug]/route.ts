import { NextResponse } from 'next/server';
import { getProjectBySlug } from '@/src/lib/store';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return NextResponse.json(
      { message: 'Project case study not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(project, { status: 200 });
}
