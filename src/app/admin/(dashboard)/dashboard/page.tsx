import React from 'react';
import Link from 'next/link';
import { Users, ShoppingBag, IndianRupee, TrendingUp, ArrowRight } from 'lucide-react';
import { getDashboardStats } from '@/lib/data/recolteData';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';

export default async function AdminDashboardPage() {
  const {
    totalCustomers,
    todayPurchasesCount,
    todayRevenue,
    monthlyRevenue,
    recentPurchases,
    topProducts,
  } = await getDashboardStats();

  const currentMonthName = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Executive Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Récolte Gelpolish Studio • Surat, Gujarat Performance (IST)
          </p>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* Total Customers */}
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Customers
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {totalCustomers.toLocaleString()}
            </div>
            <div className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active Directory
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Today's Purchases */}
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Today's Purchases
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {todayPurchasesCount.toLocaleString()}
            </div>
            <div className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1">
              <span>Recorded today</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Today's Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Today's Revenue
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {formatCurrency(todayRevenue)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">Daily gross</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        {/* Month to Date */}
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Month to Date
            </span>
            <div className="text-2xl font-bold text-slate-900 mt-1">
              {formatCurrency(monthlyRevenue)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-medium">
              {currentMonthName} sales
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 2 Column Section: Recent Purchases + Top Shades */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
        {/* Recent Purchases (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-rose-100 shadow-xs p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Purchase Activity</h3>
              <p className="text-xs text-slate-500">
                Latest recorded purchases across customer accounts
              </p>
            </div>
            <Link
              href="/admin/purchases"
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Date & Time</th>
                  <th className="py-3 px-3">Items</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {recentPurchases.length > 0 ? (
                  recentPurchases.map((purchase) => (
                    <tr key={purchase.id} className="hover:bg-rose-50/30 transition">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">
                          {purchase.customer?.name || 'Walk-in Client'}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {purchase.customer?.customer_code || 'N/A'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {formatDate(purchase.purchased_at)}
                        <span className="text-[11px] text-slate-400 block">
                          {formatTime(purchase.purchased_at)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {purchase.totalBottles} bottle(s)
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        {formatCurrency(purchase.total_amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400 text-xs">
                      No recent purchases recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Selling Shades (1 col) */}
        <div className="bg-white rounded-2xl border border-rose-100 shadow-xs p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Top Gelpolish Shades</h3>
              <p className="text-xs text-slate-500">Highest volume bottles sold</p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1"
            >
              <span>Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {topProducts.length > 0 ? (
              topProducts.map((prod, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-rose-50/40 border border-rose-100/70 flex items-center justify-between gap-3 overflow-hidden"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                    <span className="w-6 h-6 rounded-lg bg-rose-200/80 text-rose-800 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4
                        className="text-xs font-bold text-slate-900 truncate"
                        title={prod.name}
                      >
                        {prod.name}
                      </h4>
                      <span className="text-[11px] font-mono text-slate-500 truncate block">
                        {prod.sku}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 whitespace-nowrap pl-2">
                    <div className="text-xs font-bold text-slate-900">
                      {prod.total_sold} sold
                    </div>
                    <div className="text-[11px] text-rose-600 font-semibold">
                      {formatCurrency(prod.total_sales)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                No sales data recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
