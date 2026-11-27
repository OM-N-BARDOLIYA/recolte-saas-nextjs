'use server';

import { setCustomerSession } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';

export async function loginCustomerAction(formData: FormData) {
  const phone = (formData.get('phone') as string)?.trim().replace(/\D/g, '');
  const password = formData.get('password') as string;

  if (!phone || !password) {
    return { error: 'Please enter your registered phone number and password.' };
  }

  try {
    const supabase = createAdminClient();

    const { data: customer, error } = await supabase
      .from('recolte_customers')
      .select('*')
      .eq('phone', phone)
      .single();

    if (error || !customer) {
      // Demo fallback if DB is still seeding
      if (phone === '9825012345' && password === '012345') {
        await setCustomerSession({
          id: 'demo-cust-0001',
          name: 'Ananya Patel',
          phone: '9825012345',
          customer_code: 'CUST-0001',
          role: 'customer',
          must_change_password: false,
        });
        redirect('/portal');
      }
      return { error: 'No client profile found matching this phone number.' };
    }

    const matches = await bcrypt.compare(password, customer.password_hash);
    if (!matches) {
      return { error: 'Incorrect password. Default is the last 6 digits of your phone.' };
    }

    await setCustomerSession({
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      customer_code: customer.customer_code,
      role: 'customer',
      must_change_password: customer.must_change_password,
    });

    if (customer.must_change_password) {
      redirect('/portal/change-password');
    }
  } catch (err) {
    if ((err as Error).message === 'NEXT_REDIRECT') throw err;

    if (phone === '9825012345' && password === '012345') {
      await setCustomerSession({
        id: 'demo-cust-0001',
        name: 'Ananya Patel',
        phone: '9825012345',
        customer_code: 'CUST-0001',
        role: 'customer',
        must_change_password: false,
      });
      redirect('/portal');
    }
    return { error: 'Authentication failed. Please verify credentials.' };
  }

  redirect('/portal');
}
