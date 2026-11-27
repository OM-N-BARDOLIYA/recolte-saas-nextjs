'use client';

import React, { useState } from 'react';
import { X, Search, QrCode, AlertCircle, CheckCircle, Package } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/lib/data/recolteData';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct?: (prod: Product) => void;
}

export function BarcodeScannerModal({
  isOpen,
  onClose,
  products,
  onSelectProduct,
}: BarcodeScannerModalProps) {
  const [barcodeInput, setBarcodeInput] = useState('');
  const [matchedProduct, setMatchedProduct] = useState<Product | null>(null);
  const [searched, setSearched] = useState(false);

  if (!isOpen) return null;

  const handleLookup = (code: string) => {
    const trimmed = code.trim();
    if (!trimmed) return;

    setSearched(true);
    const found = products.find(
      (p) =>
        p.barcode.toLowerCase() === trimmed.toLowerCase() ||
        p.product_code.toLowerCase() === trimmed.toLowerCase() ||
        p.sku.toLowerCase() === trimmed.toLowerCase()
    );

    setMatchedProduct(found || null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleLookup(barcodeInput);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="relative bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-100 z-10 overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 bg-rose-50/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Barcode Scanner</h3>
              <p className="text-xs text-slate-500">Scan via hardware reader or type barcode / product ID.</p>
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

        {/* Input & Scanner Body */}
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Enter or Scan Barcode</label>
            <div className="relative flex items-center">
              <input
                type="text"
                autoFocus
                value={barcodeInput}
                onChange={(e) => {
                  setBarcodeInput(e.target.value);
                  if (searched) setSearched(false);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Scan or type barcode (e.g. 890100100010)..."
                className="w-full pl-9 pr-20 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <button
                type="button"
                onClick={() => handleLookup(barcodeInput)}
                className="absolute right-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Lookup
              </button>
            </div>
          </div>

          {/* Matched Product Result */}
          {searched && matchedProduct && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-white text-emerald-800 border border-emerald-200">
                  {matchedProduct.product_code}
                </span>
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Product Found
                </span>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-sm">{matchedProduct.name}</h4>
                <span className="text-xs font-mono text-slate-500">Barcode: {matchedProduct.barcode}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-100 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Unit Price</span>
                  <span className="font-extrabold text-slate-900">{formatCurrency(matchedProduct.unit_price)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Available Stock</span>
                  <span className="font-extrabold text-emerald-700">{matchedProduct.in_stock} Units</span>
                </div>
              </div>

              {onSelectProduct && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectProduct(matchedProduct);
                    onClose();
                  }}
                  className="w-full mt-2 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Select for Purchase
                </button>
              )}
            </div>
          )}

          {searched && !matchedProduct && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-center space-y-1">
              <AlertCircle className="w-6 h-6 text-rose-500 mx-auto" />
              <div className="text-xs font-bold text-rose-800">No Product Found</div>
              <p className="text-[11px] text-rose-600">
                No active product matched code &ldquo;{barcodeInput}&rdquo;.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-white transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
