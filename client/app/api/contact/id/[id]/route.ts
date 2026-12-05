import { NextResponse } from 'next/server';
import { deleteMessage } from '@/src/lib/store';
import { verifyAdminRequest } from '@/src/lib/auth';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = deleteMessage(id);

  if (!deleted) {
    return NextResponse.json(
      { error: 'Message not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { success: true, message: 'Message deleted.' },
    { status: 200 }
  );
}
