import { NextResponse } from 'next/server';
import { createMessage, listMessages } from '@/src/lib/store';
import { verifyAdminRequest } from '@/src/lib/auth';

export async function GET(request: Request) {
  if (!verifyAdminRequest(request)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json(listMessages(), { status: 200 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body || {};

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields are required.' },
        { status: 400 }
      );
    }

    const saved = createMessage({ name, email, subject, message });
    return NextResponse.json({ success: true, data: saved }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    );
  }
}
