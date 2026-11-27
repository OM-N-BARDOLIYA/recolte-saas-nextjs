'use client';

import React, { useState, useEffect } from 'react';
import { X, Tag, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/lib/data/recolteData';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (prod: Product) => void;
  editingProduct?: Product | null;
  totalProductsCount: number;
}

export function ProductFormModal({
  isOpen,
  onClose,
  onSuccess,
  editingProduct,
  totalProductsCount,
}: ProductFormModalProps) {
  const [productCode, setProductCode] = useState('');
  const [name, setName] = useState('');
  const [initialStock, setInitialStock] = useState<number | ''>(50);
  const [unitPrice, setUnitPrice] = useState<string>('650.00');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (editingProduct) {
      setProductCode(editingProduct.product_code);
      setName(editingProduct.name);
      setInitialStock(editingProduct.initial_stock);
      setUnitPrice(String(editingProduct.unit_price));
      setSku(editingProduct.sku);
      setBarcode(editingProduct.barcode);
    } else {
      const nextNum = totalProductsCount + 1;
      const autoCode = `PROD-${String(nextNum).padStart(4, '0')}`;
      const autoBarcode = `89010010${String(nextNum).padStart(4, '0')}`;
      setProductCode(autoCode);
      setName('');
      setInitialStock(50);
      setUnitPrice('650.00');
      setSku(autoCode);
      setBarcode(autoBarcode);
    }
  }, [isOpen, editingProduct, totalProductsCount]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!productCode.trim()) {
      setError('Product ID is required.');
      return;
    }
    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (initialStock === '' || initialStock < 0) {
      setError('In-stock quantity cannot be negative.');
      return;
    }

    const priceNum = parseFloat(unitPrice);
    if (isNaN(priceNum) || priceNum < 0) {
      setError('Retail unit price must be a valid positive number.');
      return;
    }

    setSubmitting(true);
    try {
      const { createProduct, updateProduct } = await import('@/lib/data/recolteData');

      let saved: Product;
      if (editingProduct) {
        saved = await updateProduct(editingProduct.id, {
          product_code: productCode,
          name,
          barcode: barcode || editingProduct.barcode,
          initial_stock: Number(initialStock),
          unit_price: priceNum,
          sku: sku || productCode,
        });
        toast.success(`Product "${saved.name}" updated successfully.`);
      } else {
        saved = await createProduct({
          product_code: productCode,
          name,
          barcode,
          initial_stock: Number(initialStock),
          unit_price: priceNum,
          sku: sku || productCode,
        });
        toast.success(`Product "${saved.name}" added to catalog.`);
      }

      onSuccess(saved);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save product.';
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
              <Tag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <p className="text-xs text-slate-500">
                Enter product ID, name, and in-stock quantity. Barcode is managed automatically.
              </p>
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
              Product ID <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={productCode}
              onChange={(e) => setProductCode(e.target.value.toUpperCase())}
              placeholder="e.g. PROD-0012"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none uppercase transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Product Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shade 50 — Sunset Coral Shimmer"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                In-Stock Quantity <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={initialStock}
                onChange={(e) =>
                  setInitialStock(e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10)))
                }
                placeholder="50"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Retail Price (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="650.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold font-mono focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">SKU (Optional)</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="e.g. REC-50"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono uppercase focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Barcode (Code128)</label>
              <input
                type="text"
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="e.g. 890100100050"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
              />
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
              {submitting ? 'Saving...' : editingProduct ? 'Update Product' : 'Save Product to Catalog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
