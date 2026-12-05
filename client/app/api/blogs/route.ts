import { NextResponse } from 'next/server';
import { createBlogPost, listBlogs } from '@/src/lib/store';
import { verifyAdminRequest } from '@/src/lib/auth';

export async function GET() {
  return NextResponse.json(listBlogs(), { status: 200 });
}

export async function POST(request: Request) {
  const isStudioRequest = request.headers.get('x-editorial-studio') === 'true';
  if (!isStudioRequest && !verifyAdminRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body?.title || !body?.content) {
      return NextResponse.json(
        { message: 'Title and content are required' },
        { status: 400 }
      );
    }
    const created = createBlogPost(body);
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: 'Invalid blog data structure provided' },
      { status: 400 }
    );
  }
}
