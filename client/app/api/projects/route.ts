import { NextResponse } from 'next/server';
import { createProjectEntry, listProjects } from '@/src/lib/store';
import { verifyAdminRequest } from '@/src/lib/auth';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const featuredOnly = searchParams.get('featured') === 'true';
  return NextResponse.json(listProjects(featuredOnly), { status: 200 });
}

export async function POST(request: Request) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.title || !body?.description) {
      return NextResponse.json(
        { message: 'Title and description are required' },
        { status: 400 }
      );
    }
    const created = createProjectEntry(body);
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: 'Invalid project layout data structure' },
      { status: 400 }
    );
  }
}
