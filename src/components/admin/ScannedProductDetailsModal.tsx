'use client';

import React from 'react';
import { X, QrCode, CheckCircle2, ShoppingBag } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Product } from '@/lib/data/recolteData';
import { formatCurrency, formatDate } from '@/lib/utils';
import { BarcodeBadge } from '@/components/ui/BarcodeBadge';

interface ScannedProductDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onScanAnother: () => void;
}

export function ScannedProductDetailsModal({
  isOpen,
  onClose,
  product,
  onScanAnother,
}: ScannedProductDetailsModalProps) {
  if (!isOpen || !product) return null;

  const totalRevenue = product.sold_count * product.unit_price;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-lg">
      {/* Header */}
      <div className="flex items-start justify-between pb-4 border-b border-rose-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {product.product_code}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              Barcode Verified
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight mt-1.5">
            {product.name}
          </h3>
          <div className="text-xs text-slate-500 font-mono mt-0.5">
            Barcode: {product.barcode}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Rendered Barcode Badge */}
      <div className="my-4 p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
        <BarcodeBadge barcode={product.barcode} showVisual={true} />
      </div>

      {/* PROMINENT METRIC CARDS (IN-STOCK & SOLD COUNT) */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        {/* IN STOCK */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200 shadow-2xs text-center">
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
            Currently In Stock
          </span>
          <span className="text-3xl font-black text-emerald-800 mt-1 block">
            {product.in_stock}
          </span>
          <span className="text-[10px] text-emerald-600 font-medium">
            Units available to sell
          </span>
        </div>

        {/* SOLD COUNT */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 border border-indigo-200 shadow-2xs text-center">
          <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider block">
            Total Sold
          </span>
          <span className="text-3xl font-black text-indigo-800 mt-1 block">
            {product.sold_count}
          </span>
          <span className="text-[10px] text-indigo-600 font-medium">
            Units sold in purchases
          </span>
        </div>
      </div>

      {/* Additional Details Strip */}
      <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-center mb-5">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-bold block">
            Retail Price
          </span>
          <span className="font-extrabold text-slate-800">
            {formatCurrency(product.unit_price)}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-bold block">
            Initial Stock
          </span>
          <span className="font-extrabold text-slate-800">
            {product.initial_stock}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-bold block">
            Total Revenue
          </span>
          <span className="font-extrabold text-rose-700">
            {formatCurrency(totalRevenue)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onScanAnother}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-semibold transition border border-violet-200 cursor-pointer"
        >
          <QrCode className="w-4 h-4" />
          <span>Scan Another</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
        >
          Done
        </button>
      </div>
    </Modal>
  );
}
