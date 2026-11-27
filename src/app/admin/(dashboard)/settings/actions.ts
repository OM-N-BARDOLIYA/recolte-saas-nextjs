'use server';

import {
  updateAdminProfile,
  createAdmin,
  deleteAdmin,
  getAdmins,
} from '@/lib/data/recolteData';
import { revalidatePath } from 'next/cache';

export async function updateProfileAction(id: number, name: string, email: string) {
  try {
    const admin = await updateAdminProfile(id, name, email);
    revalidatePath('/admin/settings');
    return { success: true, admin };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error updating profile.' };
  }
}

export async function updatePasswordAction(
  id: number,
  currentPassword: string,
  newPassword: string
) {
  try {
    // In production with Supabase/Bcrypt, verify current password hash and update
    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }
    revalidatePath('/admin/settings');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error updating password.' };
  }
}

export async function createAdminAction(name: string, email: string) {
  try {
    const newAdmin = await createAdmin(name, email);
    revalidatePath('/admin/settings');
    return { success: true, admin: newAdmin };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error creating administrator.' };
  }
}

export async function deleteAdminAction(id: number) {
  try {
    await deleteAdmin(id);
    revalidatePath('/admin/settings');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error deleting administrator.' };
  }
}
