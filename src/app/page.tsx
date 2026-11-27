import { redirect } from 'next/navigation';
import { getAdminSession, getCustomerSession } from '@/lib/auth';

export default async function HomePage() {
  const admin = await getAdminSession();
  if (admin) {
    redirect('/admin/dashboard');
  }

  const customer = await getCustomerSession();
  if (customer) {
    redirect('/portal');
  }

  redirect('/admin/login');
}
