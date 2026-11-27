'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { Product, Customer } from '@/lib/data/recolteData';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

export interface POSLineItem {
  product_id: number | '';
  quantity: number | '';
  unit_price: number;
  subtotal: number;
  available_stock: number;
}

interface RecordPurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  products: Product[];
  preselectedCustomerId?: number;
  editingPurchase?: {
    id: number;
    purchase_code: string;
    customer_id: number;
    purchased_at: string;
    notes?: string;
    items: {
      product_id: number;
      quantity: number;
      unit_price: number;
      subtotal: number;
    }[];
  } | null;
  onSave: (data: {
    id?: number;
    customer_id: number;
    purchased_at: string;
    notes?: string;
    items: {
      product_id: number;
      quantity: number;
      unit_price: number;
    }[];
  }) => Promise<void>;
}

export function RecordPurchaseModal({
  isOpen,
  onClose,
  customers,
  products,
  preselectedCustomerId,
  editingPurchase,
  onSave,
}: RecordPurchaseModalProps) {
  const [customerId, setCustomerId] = useState<number | ''>('');
  const [purchasedAt, setPurchasedAt] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [items, setItems] = useState<POSLineItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (editingPurchase) {
      setCustomerId(editingPurchase.customer_id);
      setPurchasedAt(editingPurchase.purchased_at.slice(0, 16));
      setNotes(editingPurchase.notes || '');

      const loadedItems: POSLineItem[] = editingPurchase.items.map((it) => {
        const prod = products.find((p) => p.id === it.product_id);
        const baseStock = prod ? prod.in_stock + it.quantity : it.quantity;
        return {
          product_id: it.product_id,
          quantity: it.quantity,
          unit_price: it.unit_price,
          subtotal: it.subtotal,
          available_stock: baseStock,
        };
      });
      setItems(loadedItems.length > 0 ? loadedItems : [getDefaultLineItem()]);
    } else {
      setCustomerId(preselectedCustomerId || (customers[0]?.id ?? ''));
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      setPurchasedAt(now.toISOString().slice(0, 16));
      setNotes('');
      setItems([getDefaultLineItem()]);
    }
  }, [isOpen, editingPurchase, preselectedCustomerId, products, customers]);

  function getDefaultLineItem(): POSLineItem {
    const defaultProd = products[0];
    return {
      product_id: defaultProd?.id || '',
      quantity: 1,
      unit_price: defaultProd?.unit_price || 650.0,
      subtotal: defaultProd?.unit_price || 650.0,
      available_stock: defaultProd?.in_stock || 0,
    };
  }

  function handleAddLineItem() {
    setItems((prev) => [...prev, getDefaultLineItem()]);
  }

  function handleRemoveLineItem(index: number) {
    if (items.length <= 1) {
      toast.error('At least one line item is required.');
      return;
    }
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleProductChange(index: number, newProductId: number) {
    const prod = products.find((p) => p.id === newProductId);
    if (!prod) return;

    // Calculate available stock (including credit if editing)
    let available = prod.in_stock;
    if (editingPurchase) {
      const origItem = editingPurchase.items.find((it) => it.product_id === newProductId);
      if (origItem) available += origItem.quantity;
    }

    setItems((prev) => {
      const updated = [...prev];
      const currentQty = updated[index].quantity === '' ? 1 : Number(updated[index].quantity);
      const safeQty = Math.min(currentQty, available > 0 ? available : 1);

      updated[index] = {
        ...updated[index],
        product_id: prod.id,
        unit_price: prod.unit_price,
        available_stock: available,
        quantity: safeQty,
        subtotal: safeQty * prod.unit_price,
      };
      return updated;
    });
  }

  // Strictly implements the user's requirements:
  // 1. Backspace freely: allow typing down to empty string without forcing 1!
  // 2. Cannot type quantity greater than available stock!
  // 3. Purchase cannot be saved with 0 or empty quantity!
  function handleQuantityChange(index: number, rawValue: string) {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[index] };

      // User backspaced to empty
      if (rawValue === '') {
        item.quantity = '';
        item.subtotal = 0;
        updated[index] = item;
        return updated;
      }

      const num = parseInt(rawValue, 10);
      if (isNaN(num)) {
        return prev;
      }

      // Check available stock boundary
      const maxStock = item.available_stock;
      if (num > maxStock) {
        toast.warning(`Quantity cannot exceed available stock (${maxStock})!`);
        item.quantity = maxStock;
      } else if (num < 0) {
        item.quantity = 0;
      } else {
        item.quantity = num;
      }

      item.subtotal = (typeof item.quantity === 'number' ? item.quantity : 0) * item.unit_price;
      updated[index] = item;
      return updated;
    });
  }

  const grandTotal = items.reduce((sum, item) => sum + item.subtotal, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerId) {
      toast.error('Please select a customer.');
      return;
    }

    if (items.length === 0) {
      toast.error('Please add at least one line item.');
      return;
    }

    // Validate 0 or empty quantity
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.quantity === '' || it.quantity <= 0) {
        toast.error(`Line item #${i + 1} has 0 or empty quantity. Please enter a valid quantity greater than 0.`);
        return;
      }
      if (it.quantity > it.available_stock) {
        toast.error(`Line item #${i + 1} exceeds available stock (${it.available_stock}).`);
        return;
      }
    }

    setSaving(true);
    try {
      await onSave({
        id: editingPurchase ? editingPurchase.id : undefined,
        customer_id: Number(customerId),
        purchased_at: purchasedAt ? new Date(purchasedAt).toISOString() : new Date().toISOString(),
        notes,
        items: items.map((it) => ({
          product_id: Number(it.product_id),
          quantity: Number(it.quantity),
          unit_price: it.unit_price,
        })),
      });
      toast.success(editingPurchase ? 'Purchase record updated!' : 'Purchase recorded successfully!');
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Error saving purchase.');
    } finally {
      setSaving(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-rose-100 z-10 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-rose-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {editingPurchase ? `Edit Purchase (${editingPurchase.purchase_code})` : 'Record New Purchase'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select customer, add shades & supplies, and record inventory transaction.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          {/* Customer & Timestamp Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Client / Salon Patron <span className="text-rose-500">*</span>
              </label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(Number(e.target.value))}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition bg-white"
              >
                <option value="">Select Customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.customer_code} • {c.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Transaction Date & Time <span className="text-rose-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={purchasedAt}
                onChange={(e) => setPurchasedAt(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition bg-white"
              />
            </div>
          </div>

          {/* SHADES & SUPPLIES Section (Matches User Screenshot media_1789313826690.png) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                SHADES & SUPPLIES
              </span>
              <button
                type="button"
                onClick={handleAddLineItem}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Line Item</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const selectedProd = products.find((p) => p.id === item.product_id);

                return (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center gap-3 transition"
                  >
                    {/* Product Selection */}
                    <div className="flex-1 min-w-0">
                      <select
                        value={item.product_id}
                        onChange={(e) => handleProductChange(idx, Number(e.target.value))}
                        required
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:border-rose-500 outline-none transition bg-white truncate"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (₹{p.unit_price.toFixed(2)} • Stock: {p.in_stock})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quantity with live Stock badge */}
                    <div className="w-24 shrink-0 text-center">
                      <input
                        type="number"
                        min="1"
                        max={item.available_stock}
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(idx, e.target.value)}
                        placeholder="Qty"
                        required
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-center focus:border-rose-500 outline-none transition bg-white"
                      />
                      <span className="text-[10px] text-slate-500 mt-0.5 block font-medium">
                        Stock: <span className="font-bold text-slate-700">{item.available_stock}</span>
                      </span>
                    </div>

                    {/* Line Subtotal */}
                    <div className="w-28 text-right shrink-0">
                      <span className="text-xs font-extrabold text-slate-900">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>

                    {/* Remove Trash Button */}
                    <div className="shrink-0 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveLineItem(idx)}
                        disabled={items.length <= 1}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Order Notes / Salon Reference (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Bridal kit purchase, express delivery requested..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
            />
          </div>

          {/* Grand Total & Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-500 block">Grand Total</span>
              <span className="text-2xl font-black text-rose-700">
                {formatCurrency(grandTotal)}
              </span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition cursor-pointer"
              >
                {saving ? 'Saving...' : editingPurchase ? 'Update Purchase' : 'Record Purchase'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
