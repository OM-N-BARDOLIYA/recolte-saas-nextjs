'use client';

import React, { useState } from 'react';
import { X, UserPlus, AlertCircle, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import type { Product, Customer } from '@/lib/data/recolteData';

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newCust: Customer) => void;
  products: Product[];
}

export function AddCustomerModal({
  isOpen,
  onClose,
  onSuccess,
  products,
}: AddCustomerModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [initialProductId, setInitialProductId] = useState<number | ''>('');
  const [initialQty, setInitialQty] = useState<number | ''>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === initialProductId);
  const maxStock = selectedProduct ? selectedProduct.in_stock : 0;

  const handleQtyChange = (val: string) => {
    setError(null);
    if (val === '') {
      setInitialQty('');
      return;
    }
    const num = parseInt(val, 10);
    if (isNaN(num)) return;

    if (selectedProduct && num > maxStock) {
      toast.warning(`Cannot exceed available stock of ${maxStock} units.`);
      setInitialQty(maxStock);
    } else {
      setInitialQty(Math.max(0, num));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Customer name is required.');
      return;
    }

    if (!phone.trim() || phone.trim().length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (initialProductId && (initialQty === '' || initialQty <= 0)) {
      setError('If an initial product is selected, quantity must be at least 1.');
      return;
    }

    if (initialProductId && selectedProduct && typeof initialQty === 'number' && initialQty > maxStock) {
      setError(`Quantity exceeds in-stock quantity of ${maxStock}.`);
      return;
    }

    setSubmitting(true);
    try {
      const { createCustomer } = await import('@/lib/data/recolteData');
      const newCust = await createCustomer({
        name,
        phone,
        notes,
        initial_product_id: initialProductId ? Number(initialProductId) : undefined,
        initial_quantity: initialProductId && typeof initialQty === 'number' ? initialQty : undefined,
      });

      const defaultPass = phone.slice(-6);
      toast.success(
        `Customer ${newCust.name} (${newCust.customer_code}) created! Default password: ${defaultPass}`
      );
      onSuccess(newCust);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to register customer.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="relative bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-rose-100 z-10 overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 bg-rose-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Add New Customer</h3>
              <p className="text-xs text-slate-500">Register client & create self-service portal credentials.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Om Bardoliya"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Phone Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit mobile number, e.g. 7016266727"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
              required
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Default customer portal password will be the last 6 digits of this number.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notes / Preferences</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. VIP salon client, prefers matte shades..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
            />
          </div>

          {/* Optional First Purchase */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-rose-500" />
              Optional: Record First Purchase Now
            </label>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <select
                  value={initialProductId}
                  onChange={(e) => {
                    const id = e.target.value ? Number(e.target.value) : '';
                    setInitialProductId(id);
                    if (id) {
                      const p = products.find((prod) => prod.id === id);
                      if (p && p.in_stock > 0) setInitialQty(1);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none bg-white cursor-pointer"
                >
                  <option value="">None (Registration only)</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.in_stock <= 0}>
                      {p.name} ({formatCurrency(p.unit_price)} • Stock: {p.in_stock})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <input
                  type="number"
                  min="1"
                  max={maxStock}
                  value={initialQty}
                  onChange={(e) => handleQtyChange(e.target.value)}
                  disabled={!initialProductId}
                  placeholder="Qty"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none disabled:bg-slate-50"
                />
                {selectedProduct && (
                  <span className="block text-[10px] text-slate-400 mt-0.5">
                    Max: {maxStock}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Registering...' : 'Register Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
