import { NextResponse } from 'next/server';
import { deleteBlogPost, updateBlogPost } from '@/src/lib/store';
import { verifyAdminRequest } from '@/src/lib/auth';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = updateBlogPost(id, body);

    if (!updated) {
      return NextResponse.json(
        { message: 'Target blog post record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updated, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: 'Failed to update blog record parameters' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = deleteBlogPost(id);

  if (!deleted) {
    return NextResponse.json(
      { message: 'Target blog post record not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { success: true, message: 'Blog post deleted' },
    { status: 200 }
  );
}
