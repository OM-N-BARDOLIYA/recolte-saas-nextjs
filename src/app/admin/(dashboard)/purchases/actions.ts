'use server';

import {
  getPurchases,
  getPurchaseById,
  createPurchase,
  updatePurchase,
  deletePurchase,
} from '@/lib/data/recolteData';
import { revalidatePath } from 'next/cache';

export async function savePurchaseAction(data: {
  id?: number;
  customer_id: number;
  purchased_at?: string;
  notes?: string;
  items: { product_id: number; quantity: number; unit_price: number }[];
}) {
  try {
    if (data.id) {
      const p = await updatePurchase(data.id, data);
      revalidatePath('/admin/purchases');
      revalidatePath('/admin/products');
      revalidatePath('/admin/customers');
      revalidatePath('/admin/dashboard');
      return { success: true, purchase: p };
    } else {
      const p = await createPurchase(data);
      revalidatePath('/admin/purchases');
      revalidatePath('/admin/products');
      revalidatePath('/admin/customers');
      revalidatePath('/admin/dashboard');
      return { success: true, purchase: p };
    }
  } catch (err: any) {
    return { success: false, error: err.message || 'Error processing purchase.' };
  }
}

export async function deletePurchaseAction(id: number) {
  try {
    await deletePurchase(id);
    revalidatePath('/admin/purchases');
    revalidatePath('/admin/products');
    revalidatePath('/admin/customers');
    revalidatePath('/admin/dashboard');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error deleting purchase.' };
  }
}
