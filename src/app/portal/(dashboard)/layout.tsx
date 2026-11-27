import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getCustomerSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default async function CustomerPortalDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const customer = await getCustomerSession();
  if (!customer) {
    redirect('/portal/login');
  }

  return (
    <div className="min-h-full antialiased text-slate-800 flex flex-col bg-[#FFF9F8]">
      {/* Header */}
      <header className="bg-white border-b border-rose-100 shadow-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/portal" className="flex items-center gap-3">
              <div className="relative h-10 w-36">
                <Image
                  src="/images/logo.svg"
                  alt="Récolte"
                  fill
                  className="object-contain object-left"
                  priority
                />
              </div>
              <div className="hidden sm:block border-l border-rose-200 pl-3">
                <span className="text-[10px] font-semibold text-rose-600 uppercase tracking-wider block leading-tight">
                  Surat Studio
                </span>
                <span className="text-[11px] font-medium text-slate-500 block leading-tight">
                  Client Portal
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs text-slate-500">Welcome,</span>
              <span className="text-xs font-bold text-slate-900">{customer.name}</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                {customer.customer_code}
              </span>
            </div>

            <form action="/api/auth/logout" method="POST">
              <input type="hidden" name="type" value="customer" />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition border border-slate-200 hover:border-rose-200 cursor-pointer"
                title="Sign out of portal"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-rose-100 bg-white py-6 mt-auto">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Récolte Gelpolish Studio • Surat, Gujarat. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
