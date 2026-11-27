'use client';

import React, { useState, useTransition } from 'react';
import {
  KeyRound,
  Users,
  User,
  Lock,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { AdminUser } from '@/lib/data/recolteData';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  updateProfileAction,
  updatePasswordAction,
  createAdminAction,
  deleteAdminAction,
} from './actions';

interface SettingsClientProps {
  currentAdmin: AdminUser;
  adminList: AdminUser[];
}

export function SettingsClient({ currentAdmin, adminList }: SettingsClientProps) {
  const [activeTab, setActiveTab] = useState<'credentials' | 'admins'>('credentials');
  const [admins, setAdmins] = useState<AdminUser[]>(adminList);
  const [isPending, startTransition] = useTransition();

  // Profile Form
  const [name, setName] = useState(currentAdmin.name);
  const [email, setEmail] = useState(currentAdmin.email);

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Add Admin Modal
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  // Delete Admin Modal
  const [adminToDelete, setAdminToDelete] = useState<AdminUser | null>(null);

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error('Name and email cannot be empty.');
      return;
    }

    startTransition(async () => {
      const res = await updateProfileAction(currentAdmin.id, name, email);
      if (res.success) {
        toast.success('Admin account profile updated successfully!');
      } else {
        toast.error(res.error || 'Failed to update profile.');
      }
    });
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password confirmation does not match.');
      return;
    }

    startTransition(async () => {
      const res = await updatePasswordAction(currentAdmin.id, currentPassword, newPassword);
      if (res.success) {
        toast.success('Admin password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(res.error || 'Failed to update password.');
      }
    });
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!newAdminName.trim() || !newAdminEmail.trim()) {
      toast.error('Name and email are required.');
      return;
    }

    startTransition(async () => {
      const res = await createAdminAction(newAdminName, newAdminEmail);
      if (res.success && res.admin) {
        setAdmins((prev) => [...prev, res.admin!]);
        toast.success(`Admin ${res.admin.name} added successfully.`);
        setShowAddAdminModal(false);
        setNewAdminName('');
        setNewAdminEmail('');
      } else {
        toast.error(res.error || 'Failed to add administrator.');
      }
    });
  }

  async function handleDeleteAdmin() {
    if (!adminToDelete) return;
    startTransition(async () => {
      const res = await deleteAdminAction(adminToDelete.id);
      if (res.success) {
        setAdmins((prev) => prev.filter((a) => a.id !== adminToDelete.id));
        toast.success(`Administrator ${adminToDelete.name} removed.`);
        setAdminToDelete(null);
      } else {
        toast.error(res.error || 'Failed to delete administrator.');
      }
    });
  }

  return (
    <div className="p-2 sm:p-4 max-w-7xl mx-auto space-y-6">
      {/* Header Section matching media_1793457557299_6a190306.png 1:1 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-rose-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700">
              Administration
            </span>
            <span className="text-xs text-slate-400 font-medium">Surat Studio &bull; Asia/Kolkata</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
            Settings & User Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your personal studio login credentials and administer staff access accounts.
          </p>
        </div>

        {/* Active Staff Badge */}
        <div className="flex items-center gap-2.5 bg-white border border-rose-100 px-3.5 py-2 rounded-2xl shadow-xs self-start sm:self-auto">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div className="text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-tight">
              Active Staff
            </span>
            <span className="text-xs font-bold text-slate-800 block leading-tight">
              {currentAdmin.name}
            </span>
            <span className="text-[10px] text-rose-600 font-mono block leading-tight">
              {currentAdmin.email}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-rose-50/70 border border-rose-100 rounded-2xl w-fit shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab('credentials')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
            activeTab === 'credentials'
              ? 'bg-white text-rose-700 shadow-sm border border-rose-100'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <KeyRound
            className={`w-4 h-4 ${activeTab === 'credentials' ? 'text-rose-600' : 'text-slate-400'}`}
          />
          <span>My Account & Credentials</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('admins')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
            activeTab === 'admins'
              ? 'bg-white text-rose-700 shadow-sm border border-rose-100'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Users
            className={`w-4 h-4 ${activeTab === 'admins' ? 'text-rose-600' : 'text-slate-400'}`}
          />
          <span>Admin Team & Users</span>
          <span
            className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
              activeTab === 'admins' ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {admins.length}
          </span>
        </button>
      </div>

      {/* TAB 1: MY ACCOUNT & LOGIN CREDENTIALS */}
      {activeTab === 'credentials' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Administrator Profile */}
          <div className="bg-white rounded-2xl border border-rose-100 shadow-xs overflow-hidden flex flex-col justify-between">
            <div className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-pink-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Administrator Profile</h2>
                  <p className="text-xs text-slate-500">
                    Update your public display name and login email address.
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Surat Salon Staff Admin"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Login Email Address <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@recolte.com"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    This email address is required to sign in at the Admin login portal.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-bold text-xs shadow-md shadow-rose-500/20 transition cursor-pointer flex items-center gap-2"
                  >
                    <span>{isPending ? 'Saving...' : 'Save Profile Changes'}</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="px-6 py-3 bg-rose-50/40 border-t border-rose-100 text-[11px] text-slate-500 flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span>Account changes take effect immediately across all active sessions.</span>
            </div>
          </div>

          {/* Card 2: Change Password */}
          <div className="bg-white rounded-2xl border border-rose-100 shadow-xs overflow-hidden flex flex-col justify-between">
            <div className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Change Admin Password</h2>
                  <p className="text-xs text-slate-500">
                    Update your security key for administrator access.
                  </p>
                </div>
              </div>

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Current Password <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      New Password <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Confirm New Password <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs shadow-xs transition cursor-pointer flex items-center gap-2"
                  >
                    <span>{isPending ? 'Updating...' : 'Update Login Password'}</span>
                  </button>
                </div>
              </form>
            </div>

            <div className="px-6 py-3 bg-amber-50/50 border-t border-amber-100 text-[11px] text-amber-800 flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Passwords are salted and securely hashed using Bcrypt encryption.</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADMIN TEAM & USERS */}
      {activeTab === 'admins' && (
        <div className="bg-white rounded-2xl border border-rose-100 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-rose-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Administrator Accounts</h3>
              <p className="text-xs text-slate-500">
                Staff members authorized to manage catalog and customer records.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddAdminModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Administrator</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-rose-50/50 border-b border-rose-100 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Admin Name</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((adm) => (
                  <tr key={adm.id} className="hover:bg-rose-50/20 transition">
                    <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 font-bold flex items-center justify-center text-xs">
                        {adm.name.charAt(0)}
                      </div>
                      <span>{adm.name}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{adm.email}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {adm.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(adm.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                      {adm.id !== currentAdmin.id && (
                        <button
                          type="button"
                          onClick={() => setAdminToDelete(adm)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Remove Administrator"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Admin Modal */}
      {showAddAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowAddAdminModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-rose-100">
              <h3 className="text-base font-bold text-slate-900">Add Administrator Account</h3>
              <button
                type="button"
                onClick={() => setShowAddAdminModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddAdmin} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="e.g. Surat Frontdesk Staff"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="staff@recolte.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                >
                  {isPending ? 'Adding...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Admin Modal */}
      {adminToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setAdminToDelete(null)}
          />
          <div className="relative bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 mx-auto flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Remove Administrator?</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete <span className="font-semibold text-slate-800">{adminToDelete.name}</span> ({adminToDelete.email})?
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setAdminToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAdmin}
                disabled={isPending}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer shadow-md shadow-rose-500/20"
              >
                {isPending ? 'Deleting...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
