import { NextResponse } from 'next/server';
import { signAdminToken } from '@/src/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const password = typeof body?.password === 'string' ? body.password : '';
    const masterPassword = process.env.ADMIN_PASSWORD || 'fallbackpassword';

    if (password !== masterPassword) {
      return NextResponse.json(
        { message: 'Invalid admin authentication signature' },
        { status: 401 }
      );
    }

    const token = signAdminToken();
    return NextResponse.json({ token }, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: 'Login internal task process error' },
      { status: 500 }
    );
  }
}
