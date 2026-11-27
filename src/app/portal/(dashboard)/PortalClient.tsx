'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Lock,
  Phone,
  Calendar,
  Receipt,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Customer, Purchase } from '@/lib/data/recolteData';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';
import { ReceiptModal } from '@/components/admin/ReceiptModal';

interface PortalClientProps {
  customer: Customer;
  purchases: Purchase[];
}

export function PortalClient({ customer, purchases }: PortalClientProps) {
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [allHistory, setAllHistory] = useState(true);

  const [selectedReceipt, setSelectedReceipt] = useState<Purchase | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const lifetimeOrders = purchases.length;
  const lifetimeSpent = purchases.reduce((sum, p) => sum + p.total_amount, 0);
  const latestPurchase = purchases.length > 0 ? purchases[0] : null;

  const filteredPurchases = purchases.filter((p) => {
    if (allHistory && !search && !startDate && !endDate) return true;

    const q = search.toLowerCase().trim();
    if (
      q &&
      !p.purchase_code.toLowerCase().includes(q) &&
      !String(p.total_amount).includes(q) &&
      (!p.notes || !p.notes.toLowerCase().includes(q))
    ) {
      return false;
    }

    if (startDate && new Date(p.purchased_at) < new Date(startDate)) return false;
    if (endDate && new Date(p.purchased_at) > new Date(endDate + 'T23:59:59')) return false;

    return true;
  });

  function handleReset() {
    setAllHistory(true);
    setSearch('');
    setStartDate('');
    setEndDate('');
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Client Profile & VIP Summary Card matching screenshots 1:1 */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-rose-100 shadow-xs sm:shadow-sm p-5 sm:p-7 lg:p-9 relative overflow-hidden">
        {/* Ambient Decorative Rose Glow */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-br from-rose-100/60 via-pink-100/40 to-transparent blur-3xl pointer-events-none" />

        {/* Client Header Row */}
        <div className="flex items-center justify-between gap-3 sm:gap-4 relative z-10 flex-wrap">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
            {/* Avatar Initial (Matching media_1793457475404_471ebfae.png) */}
            <div
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-[#BE185D] to-[#F43F5E] text-white flex items-center justify-center font-bold text-2xl sm:text-3xl shadow-md shadow-rose-500/20 shrink-0"
              style={{ width: '56px', height: '56px', minWidth: '56px', minHeight: '56px' }}
            >
              {customer.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight truncate">
                  {customer.name}
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 font-mono shadow-2xs shrink-0">
                  {customer.customer_code}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap">
                <span className="font-mono font-medium text-slate-700 flex items-center gap-1 shrink-0">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {customer.phone}
                </span>
                <span className="text-slate-300 shrink-0">&bull;</span>
                <span className="text-slate-500 text-[11px] sm:text-xs truncate">
                  Surat Client since {formatDate(customer.created_at)}
                </span>
              </div>
            </div>
          </div>

          {/* Change Password Button */}
          <Link
            href="/portal/change-password"
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 hover:border-rose-200 transition shadow-2xs shrink-0"
          >
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Change Password</span>
            <span className="sm:hidden">Password</span>
          </Link>
        </div>

        {/* 3 Stat Blocks */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 mt-5 pt-5 sm:mt-7 sm:pt-6 border-t border-rose-100/70">
          <div className="bg-gradient-to-br from-rose-50/50 to-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-rose-100 shadow-2xs">
            <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Purchases
            </span>
            <div className="text-xl sm:text-3xl font-extrabold text-slate-900 mt-1 sm:mt-2">
              {lifetimeOrders} Orders
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 sm:mt-1">
              Recorded at Surat Salon
            </div>
          </div>

          <div className="bg-gradient-to-br from-rose-50/50 to-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-rose-100 shadow-2xs">
            <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              Lifetime Investment
            </span>
            <div className="text-xl sm:text-3xl font-extrabold text-rose-700 mt-1 sm:mt-2">
              {formatCurrency(lifetimeSpent)}
            </div>
            <div className="text-[10px] sm:text-[11px] text-emerald-600 font-medium mt-0.5 sm:mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Verified purchases
            </div>
          </div>

          <div className="bg-gradient-to-br from-rose-50/50 to-white p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-rose-100 shadow-2xs">
            <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
              Latest Order
            </span>
            <div className="text-base sm:text-xl font-bold text-slate-900 mt-1 sm:mt-2">
              {latestPurchase ? formatDate(latestPurchase.purchased_at) : 'No purchases yet'}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 sm:mt-1">
              {latestPurchase ? `${formatTime(latestPurchase.purchased_at)} (IST)` : 'First order pending'}
            </div>
          </div>
        </div>
      </div>

      {/* Unified Datatable with Integrated Filters */}
      <div className="bg-white rounded-2xl border border-rose-100 shadow-xs overflow-hidden">
        {/* Integrated Filters Toolbar */}
        <div className="p-3.5 sm:p-5 border-b border-rose-100/80 flex flex-col md:flex-row gap-2.5 sm:gap-3 items-stretch md:items-center justify-between bg-white">
          <div className="w-full md:w-72 lg:w-80 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setAllHistory(false);
              }}
              placeholder="Search by amount, notes..."
              className="w-full pl-9 pr-3.5 py-2 sm:py-2.5 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition shadow-2xs"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAllHistory(true);
                  setSearch('');
                  setStartDate('');
                  setEndDate('');
                }}
                className={`flex-1 sm:flex-none justify-center px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs ${
                  allHistory && !search && !startDate && !endDate
                    ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-500/20'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-rose-50 hover:text-rose-700'
                }`}
              >
                <span>All History</span>
              </button>

              {(search || startDate || endDate) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 transition border border-slate-200 shadow-2xs"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setAllHistory(false);
                }}
                className="w-full sm:w-36 px-2.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 outline-none focus:border-rose-500 shadow-2xs"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setAllHistory(false);
                }}
                className="w-full sm:w-36 px-2.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 outline-none focus:border-rose-500 shadow-2xs"
              />
            </div>
          </div>
        </div>

        {/* Table (Date, Time, Amount, Receipt) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-rose-50/60 border-b border-rose-100 text-[10px] sm:text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4 sm:px-6">Date</th>
                <th className="py-3 px-4 sm:px-6">Time</th>
                <th className="py-3 px-4 sm:px-6">Shades & Items</th>
                <th className="py-3 px-4 sm:px-6 text-right">Amount</th>
                <th className="py-3 px-4 sm:px-6 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPurchases.length > 0 ? (
                filteredPurchases.map((p) => {
                  const summary = p.items
                    .map((it) => `${it.product?.name || 'Item'} (${it.quantity})`)
                    .join(', ');

                  return (
                    <tr key={p.id} className="hover:bg-rose-50/20 transition group">
                      <td className="py-3 sm:py-3.5 px-4 sm:px-6 whitespace-nowrap text-slate-900 font-semibold text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-500 shrink-0" />
                          <span>{formatDate(p.purchased_at)}</span>
                        </div>
                      </td>

                      <td className="py-3 sm:py-3.5 px-4 sm:px-6 whitespace-nowrap text-slate-700 font-medium text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-xs" />
                          <span className="font-bold text-slate-800">{formatTime(p.purchased_at)}</span>
                        </div>
                      </td>

                      <td className="py-3 sm:py-3.5 px-4 sm:px-6 text-slate-700 max-w-xs truncate" title={summary}>
                        {summary}
                      </td>

                      <td className="py-3 sm:py-3.5 px-4 sm:px-6 whitespace-nowrap text-right font-extrabold text-slate-900 text-xs sm:text-sm md:text-base">
                        {formatCurrency(p.total_amount)}
                      </td>

                      <td className="py-3 sm:py-3.5 px-4 sm:px-6 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReceipt(p);
                            setShowReceiptModal(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition border border-rose-200/70 shadow-2xs cursor-pointer"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 sm:py-16 text-center text-slate-400 text-xs space-y-2">
                    <div className="font-bold text-slate-700 text-xs sm:text-sm">No purchases found</div>
                    <p className="text-[11px] sm:text-xs text-slate-400 max-w-sm mx-auto">
                      Try clearing your search query, adjusting your date filters, or click "All History".
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Branded Receipt Modal */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        purchase={selectedReceipt}
      />
    </div>
  );
}
