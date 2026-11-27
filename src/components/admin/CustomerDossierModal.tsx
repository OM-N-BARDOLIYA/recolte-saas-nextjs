'use client';

import React, { useState } from 'react';
import { X, Plus, ChevronDown, ChevronUp, FileText, CheckCircle2 } from 'lucide-react';
import { Customer, Purchase } from '@/lib/data/recolteData';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';

interface CustomerDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  purchases: Purchase[];
  onAddPurchase: (customerId: number) => void;
  onViewReceipt?: (purchaseId: number) => void;
}

export function CustomerDossierModal({
  isOpen,
  onClose,
  customer,
  purchases,
  onAddPurchase,
  onViewReceipt,
}: CustomerDossierModalProps) {
  const [expandedPurchaseId, setExpandedPurchaseId] = useState<number | null>(
    purchases.length > 0 ? purchases[0].id : null
  );

  if (!isOpen || !customer) return null;

  const lifetimeSpend = purchases.reduce((sum, p) => sum + p.total_amount, 0);
  const totalOrders = purchases.length;
  const initialLetter = customer.name.charAt(0).toUpperCase();

  const toggleAccordion = (id: number) => {
    setExpandedPurchaseId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-rose-100 z-10 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header (Exact match to screenshot media_1789304580577.png) */}
        <div className="flex items-center justify-between gap-3 pb-6 border-b border-rose-100">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
            {/* Hot Pink Circular Avatar */}
            <div
              className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#E11D48] to-[#F43F5E] text-white flex items-center justify-center font-bold text-2xl shadow-md shadow-rose-500/20 shrink-0 aspect-square"
              style={{ width: '56px', height: '56px', minWidth: '56px', minHeight: '56px' }}
            >
              {initialLetter}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xl font-bold text-slate-900 tracking-tight truncate">
                  {customer.name}
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200 font-mono shrink-0">
                  {customer.customer_code}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                <span className="font-mono font-medium text-slate-700">{customer.phone}</span>
                <span>&bull;</span>
                <span>Client registered {formatDate(customer.created_at)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Emerald + Add Purchase Button */}
            <button
              type="button"
              onClick={() => onAddPurchase(customer.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Purchase</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 3 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 my-6">
          <div className="p-4 rounded-2xl bg-rose-50/30 border border-rose-100/80 text-center">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
              LIFETIME SPEND
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 block mt-1">
              {formatCurrency(lifetimeSpend)}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/30 border border-rose-100/80 text-center">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
              TOTAL PURCHASES
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 block mt-1">
              {totalOrders} Orders
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/30 border border-rose-100/80 text-center">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
              PASSWORD STATUS
            </span>
            <span className="text-xs sm:text-sm font-bold text-emerald-600 block mt-2">
              Active / Customized
            </span>
          </div>
        </div>

        {/* Section: PURCHASE HISTORY & INVOICES */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              PURCHASE HISTORY &amp; INVOICES
            </span>
            <span className="text-[11px] text-slate-400 italic">
              Click any row to view product breakdown
            </span>
          </div>

          <div className="space-y-3">
            {purchases.length > 0 ? (
              purchases.map((purchase) => {
                const isExpanded = expandedPurchaseId === purchase.id;
                const totalItems = purchase.items.reduce((acc, it) => acc + it.quantity, 0);

                // Build highlights list
                const highlights = purchase.items
                  .map((it) => `${it.product?.name || 'Product'} (${it.quantity})`)
                  .join(', ');

                return (
                  <div
                    key={purchase.id}
                    className="border border-rose-100 rounded-2xl overflow-hidden bg-white shadow-2xs transition"
                  >
                    {/* Accordion Row Header */}
                    <div
                      onClick={() => toggleAccordion(purchase.id)}
                      className="p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer hover:bg-rose-50/20 transition select-none"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                          {purchase.purchase_code}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-sm font-bold text-slate-900">
                            {formatDate(purchase.purchased_at)} at {formatTime(purchase.purchased_at)}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {totalItems} items &bull; Recorded by {purchase.creator?.name || 'Recolte admin'}
                          </div>
                          <div className="text-[11px] text-rose-600 font-medium truncate mt-0.5">
                            {highlights}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-base sm:text-lg font-black text-slate-900">
                          {formatCurrency(purchase.total_amount)}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Expanded Breakdown Table */}
                    {isExpanded && (
                      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2 border-t border-rose-100/60 bg-rose-50/15">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-rose-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              <th className="py-2 px-2">GEL POLISH PRODUCT</th>
                              <th className="py-2 px-2 text-center">QTY</th>
                              <th className="py-2 px-2 text-right">UNIT PRICE</th>
                              <th className="py-2 px-2 text-right">SUBTOTAL</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-rose-100/50">
                            {purchase.items.map((item, idx) => (
                              <tr key={idx}>
                                <td className="py-2 px-2">
                                  <div className="font-bold text-slate-800">
                                    {item.product?.name || 'Product'}
                                  </div>
                                  {item.product?.sku && (
                                    <div className="text-[10px] font-mono text-slate-400 uppercase">
                                      {item.product.sku}
                                    </div>
                                  )}
                                </td>
                                <td className="py-2 px-2 text-center font-bold text-slate-700">
                                  {item.quantity}
                                </td>
                                <td className="py-2 px-2 text-right text-slate-600">
                                  {formatCurrency(item.unit_price)}
                                </td>
                                <td className="py-2 px-2 text-right font-bold text-slate-900">
                                  {formatCurrency(item.subtotal)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        {onViewReceipt && (
                          <div className="mt-3 pt-3 border-t border-rose-100 flex justify-end">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewReceipt(purchase.id);
                              }}
                              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>View / Print Official Receipt</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                No purchases recorded for this customer yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
