import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const ADMIN_COOKIE = 'recolte_admin_session';
const CUSTOMER_COOKIE = 'recolte_customer_session';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasAdminCookie = request.cookies.has(ADMIN_COOKIE);
  const hasCustomerCookie = request.cookies.has(CUSTOMER_COOKIE);

  // 1. Root redirect logic
  if (pathname === '/') {
    if (hasAdminCookie) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    if (hasCustomerCookie) {
      return NextResponse.redirect(new URL('/portal', request.url));
    }
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  // 2. Admin area protection
  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/login') {
      if (hasAdminCookie) {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      }
      return NextResponse.next();
    }

    if (!hasAdminCookie) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // 3. Customer portal protection
  if (pathname.startsWith('/portal')) {
    if (pathname === '/portal/login') {
      if (hasCustomerCookie) {
        return NextResponse.redirect(new URL('/portal', request.url));
      }
      return NextResponse.next();
    }

    if (!hasCustomerCookie) {
      return NextResponse.redirect(new URL('/portal/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/admin/:path*', '/portal/:path*'],
};
