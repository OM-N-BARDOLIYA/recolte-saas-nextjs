import { NextResponse } from 'next/server';
import { clearAdminSession, clearCustomerSession } from '@/lib/auth';

export async function POST(request: Request) {
  const referer = request.headers.get('referer') || '';

  if (referer.includes('/portal')) {
    await clearCustomerSession();
    return NextResponse.redirect(new URL('/portal/login', request.url));
  } else {
    await clearAdminSession();
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }
}
