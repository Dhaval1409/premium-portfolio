import { NextResponse } from 'next/server';
import { deleteProjectEntry, updateProjectEntry } from '@/src/lib/store';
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
    const updated = updateProjectEntry(id, body);

    if (!updated) {
      return NextResponse.json(
        { message: 'Target project record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updated, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: 'Failed to update project data matrix' },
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
  const deleted = deleteProjectEntry(id);

  if (!deleted) {
    return NextResponse.json(
      { message: 'Target project record not found' },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { success: true, message: 'Project deleted' },
    { status: 200 }
  );
}
