'use server';

import {
  createProduct,
  updateProduct,
  deleteProduct,
} from '@/lib/data/recolteData';
import { revalidatePath } from 'next/cache';

export async function saveProductAction(data: {
  id?: number;
  product_code: string;
  name: string;
  initial_stock: number;
  unit_price: number;
  sku?: string;
}) {
  try {
    if (data.id) {
      const updated = await updateProduct(data.id, {
        product_code: data.product_code,
        name: data.name,
        barcode: '', // preserved or regenerated
        initial_stock: data.initial_stock,
        unit_price: data.unit_price,
        sku: data.sku,
      });
      revalidatePath('/admin/products');
      return { success: true, product: updated };
    } else {
      const created = await createProduct({
        product_code: data.product_code,
        name: data.name,
        initial_stock: data.initial_stock,
        unit_price: data.unit_price,
        sku: data.sku,
      });
      revalidatePath('/admin/products');
      return { success: true, product: created };
    }
  } catch (err: any) {
    return { success: false, error: err.message || 'Error saving product.' };
  }
}

export async function deleteProductAction(id: number) {
  try {
    await deleteProduct(id);
    revalidatePath('/admin/products');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error deleting product.' };
  }
}
