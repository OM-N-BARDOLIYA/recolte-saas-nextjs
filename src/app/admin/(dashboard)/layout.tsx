import React from 'react';
import { Sidebar } from '@/components/admin/Sidebar';
import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminSession();
  if (!admin) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen antialiased text-slate-800 flex flex-col md:flex-row bg-[#FDF8F6]">
      <Sidebar adminName={admin.name} />
      <main className="flex-1 overflow-y-auto flex flex-col min-w-0">
        <div className="p-6 md:p-8 flex-1 transition-all duration-300 animate-page-enter relative">
          {children}
        </div>
      </main>
    </div>
  );
}
