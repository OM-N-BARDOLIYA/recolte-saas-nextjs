'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  Settings,
  ExternalLink,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  adminName?: string;
}

export function Sidebar({ adminName = 'Recolte Studio Admin (Surat)' }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Customer Directory', href: '/admin/customers', icon: Users },
    { label: 'Purchase Directory', href: '/admin/purchases', icon: ShoppingBag },
    { label: 'Product Management', href: '/admin/products', icon: Package },
    { label: 'Settings & Staff', href: '/admin/settings', icon: Settings },
  ];

  const getActiveIndex = () => {
    if (pathname.includes('/admin/customers')) return 1;
    if (pathname.includes('/admin/purchases')) return 2;
    if (pathname.includes('/admin/products')) return 3;
    if (pathname.includes('/admin/settings')) return 4;
    return 0; // dashboard
  };

  const activeIdx = getActiveIndex();

  return (
    <aside className="w-full md:w-64 md:h-screen md:sticky md:top-0 bg-white border-r border-rose-100 flex flex-col justify-between shrink-0 shadow-xs relative z-20">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-rose-100/70 bg-gradient-to-br from-rose-50/50 to-white">
        <Link href="/admin/dashboard" className="block">
          <div className="relative h-11 w-36">
            <Image
              src="/images/logo.svg"
              alt="Récolte"
              fill
              className="object-contain object-left"
              priority
            />
          </div>
          <p className="text-[10px] font-semibold text-rose-600 tracking-wider uppercase mt-1">
            Gelpolish Studio • Surat
          </p>
        </Link>
      </div>

      {/* Navigation Menu with Animated Sliding Indicator Pill */}
      <nav className="p-4 relative flex-1 select-none">
        {/* Animated Sliding Active Indicator Pill */}
        <div
          className="absolute left-4 right-4 h-11 rounded-xl bg-gradient-to-r from-rose-600 via-rose-500 to-pink-500 shadow-md shadow-rose-500/30 pointer-events-none z-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{
            top: '16px',
            transform: `translateY(${activeIdx * 52}px)`,
          }}
        />

        {/* Navigation Links */}
        <div className="space-y-2 relative z-10">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeIdx === idx;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 h-11 rounded-xl text-sm font-semibold transition-colors duration-200 group ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 hover:text-rose-700 hover:bg-rose-50/50'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 group-hover:text-rose-600'
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Portal Demo Link & Staff Profile Footer */}
      <div className="p-4 border-t border-rose-100 bg-rose-50/30 space-y-3 mt-auto shrink-0">
        <Link
          href="/portal"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-rose-800 bg-rose-100/70 hover:bg-rose-200/70 transition"
        >
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Open Customer Portal
          </span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center justify-between pt-1">
          <Link
            href="/admin/settings"
            className="flex items-center gap-2.5 group hover:opacity-85 transition"
          >
            <div className="w-8 h-8 rounded-full bg-rose-200 text-rose-800 flex items-center justify-center font-bold text-xs group-hover:bg-rose-300 transition">
              {adminName.charAt(0)}
            </div>
            <div className="text-left leading-tight">
              <div className="text-xs font-bold text-slate-800 truncate max-w-[110px]">
                {adminName}
              </div>
              <div className="text-[10px] text-slate-500 group-hover:text-rose-600 transition">
                Staff &bull; Settings
              </div>
            </div>
          </Link>

          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              title="Log Out"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
