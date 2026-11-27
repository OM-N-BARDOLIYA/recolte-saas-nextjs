'use server';

import {
  createCustomer,
  deleteCustomer,
  createPurchase,
  getCustomerById,
} from '@/lib/data/recolteData';
import { revalidatePath } from 'next/cache';

export async function createCustomerAction(data: {
  name: string;
  phone: string;
  notes?: string;
  initial_product_id?: number;
  initial_quantity?: number;
}) {
  try {
    const customer = await createCustomer(data);
    revalidatePath('/admin/customers');
    revalidatePath('/admin/dashboard');
    return { success: true, customer };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error creating customer.' };
  }
}

export async function deleteCustomerAction(id: number) {
  try {
    await deleteCustomer(id);
    revalidatePath('/admin/customers');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error deleting customer.' };
  }
}

export async function recordPurchaseFromCustomerAction(data: {
  customer_id: number;
  purchased_at: string;
  notes?: string;
  items: {
    product_id: number;
    quantity: number;
    unit_price: number;
  }[];
}) {
  try {
    const purchase = await createPurchase(data);
    revalidatePath('/admin/customers');
    revalidatePath('/admin/purchases');
    revalidatePath('/admin/dashboard');
    return { success: true, purchase };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error recording purchase.' };
  }
}

export async function getCustomerDossierDataAction(customerId: number) {
  try {
    const dossier = await getCustomerById(customerId);
    return { success: true, dossier };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error fetching dossier.' };
  }
}
