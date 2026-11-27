'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { loginCustomerAction } from './actions';
import { toast } from 'sonner';

export default function CustomerLoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await loginCustomerAction(formData);

    if (result?.error) {
      setError(result.error);
      toast.error(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F8] via-[#FDF5F3] to-[#FCEEEA] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Ambient Decorative Rose Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-rose-200/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="inline-block mb-3">
          <div className="relative h-14 w-48 mx-auto">
            <Image
              src="/images/logo.svg"
              alt="Récolte Studio"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>
        <h2 className="text-sm font-semibold tracking-wider text-rose-600 uppercase">
          Client Self-Service Portal • Surat
        </h2>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white/95 backdrop-blur-md py-8 px-6 shadow-xl shadow-rose-950/5 sm:rounded-2xl sm:px-10 border border-rose-100">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900">Customer Sign In</h3>
            <p className="text-xs text-slate-500 mt-1">
              Log in using your registered phone number & password to view your gel polish purchases.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Registered Phone Number
              </label>
              <input
                type="text"
                name="phone"
                id="phone"
                defaultValue="9825012345"
                placeholder="e.g. 98250 12345"
                required
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 text-sm outline-none transition font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                defaultValue="012345"
                placeholder="Default: last 6 digits of phone"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 text-sm outline-none transition"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                First-time login: Use the last 6 digits of your phone number.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-semibold text-sm shadow-md shadow-rose-500/25 transition disabled:opacity-50"
            >
              {loading ? 'Accessing...' : 'Access My Purchase Directory'}
            </button>
          </form>

          {/* Quick Demo Helper matching Laravel */}
          <div className="mt-6 pt-5 border-t border-slate-100 bg-rose-50/50 -mx-6 sm:-mx-10 -mb-8 p-4 sm:px-10 rounded-b-2xl">
            <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
              Demo Accounts Available:
            </div>
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-rose-100">
                <span>Ananya Patel (Vesu, Surat):</span>
                <span className="font-mono text-slate-800 font-medium">Phone: 9825012345 | Pass: 012345</span>
              </div>
              <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-rose-100">
                <span>Diya Shah (Adajan, Surat):</span>
                <span className="font-mono text-slate-800 font-medium">Phone: 9879065432 | Pass: 065432</span>
              </div>
            </div>
            <div className="mt-3 text-center">
              <Link
                href="/admin/login"
                className="text-[11px] font-semibold text-rose-600 hover:underline"
              >
                &larr; Switch to Admin Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
