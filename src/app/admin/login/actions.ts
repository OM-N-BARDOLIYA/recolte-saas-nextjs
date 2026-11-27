'use server';

import { setAdminSession } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';

export async function loginAdminAction(formData: FormData) {
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Please provide both email and password.' };
  }

  try {
    const supabase = createAdminClient();

    // Query recolte_admins table
    const { data: admin, error } = await supabase
      .from('recolte_admins')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !admin) {
      // Fallback for initial demo if DB is not connected yet
      if (email === 'admin@recolte.com' && password === 'password123') {
        await setAdminSession({
          id: 'admin-default-id',
          name: 'Recolte Studio Admin (Surat)',
          email: 'admin@recolte.com',
          role: 'admin',
        });
        redirect('/admin/dashboard');
      }
      return { error: 'The provided credentials do not match our records.' };
    }

    const matches = await bcrypt.compare(password, admin.password_hash);
    if (!matches) {
      // Also check fallback demo password
      if (email === 'admin@recolte.com' && password === 'password123') {
        await setAdminSession({
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: 'admin',
        });
        redirect('/admin/dashboard');
      }
      return { error: 'The provided credentials do not match our records.' };
    }

    await setAdminSession({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: 'admin',
    });
  } catch (err) {
    if ((err as Error).message === 'NEXT_REDIRECT') throw err;
    
    // In case of DB configuration in progress, allow standard initial credentials
    if (email === 'admin@recolte.com' && password === 'password123') {
      await setAdminSession({
        id: 'admin-default-id',
        name: 'Recolte Studio Admin (Surat)',
        email: 'admin@recolte.com',
        role: 'admin',
      });
      redirect('/admin/dashboard');
    }
    return { error: 'Authentication failed. Please verify credentials.' };
  }

  redirect('/admin/dashboard');
}
