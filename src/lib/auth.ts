import { cookies } from 'next/headers';
import crypto from 'crypto';
import { SessionUser } from '@/types/database';

const SECRET = process.env.SESSION_SECRET || 'recolte_secret_key_2026_surat_saas_auth';
const ADMIN_COOKIE = 'recolte_admin_session';
const CUSTOMER_COOKIE = 'recolte_customer_session';

function sign(data: string): string {
  const hmac = crypto.createHmac('sha256', SECRET);
  hmac.update(data);
  return `${data}.${hmac.digest('base64url')}`;
}

function verify(token: string): string | null {
  const lastDot = token.lastIndexOf('.');
  if (lastDot === -1) return null;
  const data = token.substring(0, lastDot);
  const signature = token.substring(lastDot + 1);

  const hmac = crypto.createHmac('sha256', SECRET);
  hmac.update(data);
  const expectedSignature = hmac.digest('base64url');

  if (crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return data;
  }
  return null;
}

export async function setAdminSession(user: SessionUser) {
  const cookieStore = await cookies();
  const payload = JSON.stringify({ ...user, role: 'admin', exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  const signed = sign(Buffer.from(payload).toString('base64url'));

  cookieStore.set(ADMIN_COOKIE, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

export async function getAdminSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  try {
    const data = verify(token);
    if (!data) return null;
    const json = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (json.exp && json.exp < Date.now()) return null;
    if (json.role !== 'admin') return null;
    return json;
  } catch {
    return null;
  }
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

export async function setCustomerSession(user: SessionUser) {
  const cookieStore = await cookies();
  const payload = JSON.stringify({ ...user, role: 'customer', exp: Date.now() + 30 * 24 * 60 * 60 * 1000 });
  const signed = sign(Buffer.from(payload).toString('base64url'));

  cookieStore.set(CUSTOMER_COOKIE, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
}

export async function getCustomerSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;

  try {
    const data = verify(token);
    if (!data) return null;
    const json = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (json.exp && json.exp < Date.now()) return null;
    if (json.role !== 'customer') return null;
    return json;
  } catch {
    return null;
  }
}

export async function clearCustomerSession() {
  const cookieStore = await cookies();
  cookieStore.delete(CUSTOMER_COOKIE);
}
