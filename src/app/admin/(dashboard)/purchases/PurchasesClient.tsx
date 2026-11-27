'use client';

import React, { useState, useTransition } from 'react';
import {
  Plus,
  Search,
  Calendar,
  FileText,
  Edit,
  Trash2,
  X,
  ShoppingBag,
} from 'lucide-react';
import { Purchase, Customer, Product } from '@/lib/data/recolteData';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';
import { ReceiptModal } from '@/components/admin/ReceiptModal';
import { RecordPurchaseModal } from '@/components/admin/RecordPurchaseModal';
import { toast } from 'sonner';
import { savePurchaseAction, deletePurchaseAction } from './actions';

interface PurchasesClientProps {
  initialPurchases: Purchase[];
  customers: Customer[];
  products: Product[];
}

export function PurchasesClient({
  initialPurchases,
  customers,
  products,
}: PurchasesClientProps) {
  const [purchases, setPurchases] = useState<Purchase[]>(initialPurchases);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isPending, startTransition] = useTransition();

  // Receipt Modal State
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptPurchase, setReceiptPurchase] = useState<Purchase | null>(null);

  // POS Add/Edit Purchase Modal State
  const [showPOSModal, setShowPOSModal] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [purchaseToDelete, setPurchaseToDelete] = useState<Purchase | null>(null);

  // Filter purchases
  const filteredPurchases = purchases.filter((p) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      q === '' ||
      p.purchase_code.toLowerCase().includes(q) ||
      p.customer?.name.toLowerCase().includes(q) ||
      p.customer?.customer_code.toLowerCase().includes(q) ||
      p.customer?.phone.includes(q) ||
      (p.notes && p.notes.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    if (startDate) {
      if (new Date(p.purchased_at) < new Date(startDate)) return false;
    }
    if (endDate) {
      if (new Date(p.purchased_at) > new Date(endDate + 'T23:59:59')) return false;
    }

    return true;
  });

  // Group filtered purchases by date
  const groupedPurchases = filteredPurchases.reduce((groups, purchase) => {
    const dateStr = formatDate(purchase.purchased_at);
    if (!groups[dateStr]) {
      groups[dateStr] = [];
    }
    groups[dateStr].push(purchase);
    return groups;
  }, {} as Record<string, Purchase[]>);

  function handleOpenReceipt(p: Purchase) {
    setReceiptPurchase(p);
    setShowReceiptModal(true);
  }

  function handleOpenEdit(p: Purchase) {
    setEditingPurchase(p);
    setShowPOSModal(true);
  }

  function handleOpenCreate() {
    setEditingPurchase(null);
    setShowPOSModal(true);
  }

  async function handleSavePOS(data: any) {
    startTransition(async () => {
      const res = await savePurchaseAction(data);
      if (res.success && res.purchase) {
        if (data.id) {
          setPurchases((prev) =>
            prev.map((item) => (item.id === res.purchase!.id ? res.purchase! : item))
          );
          toast.success('Purchase updated successfully.');
        } else {
          setPurchases((prev) => [res.purchase!, ...prev]);
          toast.success('Purchase recorded successfully.');
        }
        setShowPOSModal(false);
      } else {
        toast.error(res.error || 'Failed to save purchase.');
      }
    });
  }

  async function handleDeletePurchase() {
    if (!purchaseToDelete) return;
    startTransition(async () => {
      const res = await deletePurchaseAction(purchaseToDelete.id);
      if (res.success) {
        setPurchases((prev) => prev.filter((p) => p.id !== purchaseToDelete.id));
        toast.success(`Purchase ${purchaseToDelete.purchase_code} deleted.`);
        setShowDeleteModal(false);
        setPurchaseToDelete(null);
      } else {
        toast.error(res.error || 'Failed to delete purchase.');
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Purchase Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit salon transactions, view product breakdown receipts, and record customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-semibold shadow-md shadow-rose-500/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Record Purchase</span>
        </button>
      </div>

      {/* Search & Date Range Filters */}
      <div className="bg-white p-3.5 rounded-2xl border border-rose-100 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="w-full md:w-80 relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice code, client name, notes..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 outline-none focus:border-rose-500 transition"
          />
          <span className="text-slate-400 text-xs">&ndash;</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 outline-none focus:border-rose-500 transition"
          />
          {(search || startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStartDate('');
                setEndDate('');
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Grouped Purchases List */}
      <div className="space-y-6">
        {Object.keys(groupedPurchases).length > 0 ? (
          Object.entries(groupedPurchases).map(([dateStr, dayPurchases]) => {
            const dayTotal = dayPurchases.reduce((sum, p) => sum + p.total_amount, 0);

            return (
              <div
                key={dateStr}
                className="bg-white rounded-2xl border border-rose-100 shadow-2xs overflow-hidden"
              >
                {/* Day Header Banner */}
                <div className="px-5 py-3.5 bg-rose-50/50 border-b border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rose-600" />
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">
                      {dateStr}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      &bull; {dayPurchases.length} transaction(s)
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">
                      Day Total:{' '}
                      <span className="font-black text-rose-700">
                        {formatCurrency(dayTotal)}
                      </span>
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Verified Paid
                    </span>
                  </div>
                </div>

                {/* Day Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 px-4">Invoice #</th>
                        <th className="py-2.5 px-4">Customer</th>
                        <th className="py-2.5 px-4">Time</th>
                        <th className="py-2.5 px-4">Items Summary</th>
                        <th className="py-2.5 px-4">Recorded By</th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                        <th className="py-2.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {dayPurchases.map((purchase) => {
                        const totalBottles = purchase.items.reduce(
                          (acc, it) => acc + it.quantity,
                          0
                        );
                        const itemsSummary = purchase.items
                          .map((it) => `${it.product?.name || 'Product'} (${it.quantity})`)
                          .join(', ');

                        return (
                          <tr key={purchase.id} className="hover:bg-rose-50/20 transition group">
                            {/* Invoice Code */}
                            <td className="py-3 px-4 whitespace-nowrap align-middle">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                {purchase.purchase_code}
                              </span>
                            </td>

                            {/* Customer */}
                            <td className="py-3 px-4 whitespace-nowrap align-middle">
                              <div className="font-bold text-slate-900">
                                {purchase.customer?.name || 'Walk-in Client'}
                              </div>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {purchase.customer?.customer_code} &bull; {purchase.customer?.phone}
                              </span>
                            </td>

                            {/* Time */}
                            <td className="py-3 px-4 whitespace-nowrap align-middle text-slate-600">
                              {formatTime(purchase.purchased_at)}
                            </td>

                            {/* Items Summary */}
                            <td className="py-3 px-4 align-middle max-w-xs">
                              <div className="text-slate-900 font-medium truncate" title={itemsSummary}>
                                {itemsSummary}
                              </div>
                              <span className="text-[10px] text-slate-400">
                                {totalBottles} bottle(s) total
                              </span>
                            </td>

                            {/* Staff */}
                            <td className="py-3 px-4 whitespace-nowrap align-middle text-slate-500">
                              {purchase.creator?.name || 'Recolte Studio Admin'}
                            </td>

                            {/* Amount */}
                            <td className="py-3 px-4 whitespace-nowrap text-right align-middle font-extrabold text-slate-900">
                              {formatCurrency(purchase.total_amount)}
                            </td>

                            {/* Actions */}
                            <td className="py-3 px-4 whitespace-nowrap text-right align-middle">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenReceipt(purchase)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition border border-rose-200/70 shadow-2xs cursor-pointer"
                                  title="View / Print Tax Receipt"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Receipt</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(purchase)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                                  title="Edit Purchase Record"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setPurchaseToDelete(purchase);
                                    setShowDeleteModal(true);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                  title="Delete Purchase"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-2xl border border-rose-100 p-12 text-center text-slate-400 text-xs">
            No purchase records found matching your criteria.
          </div>
        )}
      </div>

      {/* Official Receipt Modal */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        purchase={receiptPurchase}
      />

      {/* POS Add/Edit Purchase Modal */}
      <RecordPurchaseModal
        isOpen={showPOSModal}
        onClose={() => setShowPOSModal(false)}
        customers={customers}
        products={products}
        editingPurchase={editingPurchase}
        onSave={handleSavePOS}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteModal && purchaseToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowDeleteModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 mx-auto flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Purchase?</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete purchase{' '}
              <span className="font-semibold text-slate-800">
                {purchaseToDelete.purchase_code}
              </span>{' '}
              ({formatCurrency(purchaseToDelete.total_amount)})? The products in this purchase will be replenished back into inventory stock.
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeletePurchase}
                disabled={isPending}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer shadow-md shadow-rose-500/20"
              >
                {isPending ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
