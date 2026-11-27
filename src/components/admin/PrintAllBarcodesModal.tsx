'use client';

import React, { useRef } from 'react';
import { X, Printer } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/lib/data/recolteData';

interface PrintAllBarcodesModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
}

export function PrintAllBarcodesModal({ isOpen, onClose, products }: PrintAllBarcodesModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    const win = window.open('', '', 'height=800, width=900');
    if (!win) return;

    const cardsHtml = products
      .map(
        (p) => `
        <div class="a4-label">
          <div class="a4-brand">Récolte Gelpolish</div>
          <div class="a4-title">${p.name}</div>
          <div class="a4-barcode-box">
            <svg class="a4-print-svg" data-barcode="${p.barcode}"></svg>
          </div>
          <div class="a4-meta">
            <span>${p.sku || p.product_code}</span>
            <span>₹${p.unit_price.toFixed(2)}</span>
          </div>
        </div>
      `
      )
      .join('');

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print All Barcodes (A4 Sheet)</title>
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            body { font-family: sans-serif; margin: 0; padding: 0; background: #fff; }
            .a4-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; page-break-inside: avoid; }
            .a4-label { border: 1px dashed #cbd5e1; border-radius: 6px; padding: 8px 10px; text-align: center; background: #fff; page-break-inside: avoid; }
            .a4-brand { font-size: 8px; font-weight: 800; letter-spacing: 1px; color: #be185d; text-transform: uppercase; margin-bottom: 2px; }
            .a4-title { font-size: 11px; font-weight: 700; color: #0f172a; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .a4-barcode-box svg { max-width: 100%; height: 42px; margin: 0 auto; display: block; }
            .a4-meta { display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; margin-top: 4px; color: #334155; }
          </style>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
        </head>
        <body>
          <div class="a4-grid">
            ${cardsHtml}
          </div>
          <script>
            document.querySelectorAll('.a4-print-svg').forEach(el => {
              const code = el.getAttribute('data-barcode');
              if (code) {
                try {
                  JsBarcode(el, code, {
                    format: 'CODE128',
                    lineColor: '#000000',
                    width: 1.5,
                    height: 38,
                    displayValue: true,
                    fontSize: 10,
                    fontOptions: 'bold',
                    font: 'monospace',
                    margin: 4
                  });
                } catch(e) {}
              }
            });
            setTimeout(() => { win.print(); win.close(); }, 400);
          </script>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="relative bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] shadow-2xl border border-rose-100 z-10 flex flex-col overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 bg-rose-50/40">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Print All Barcode Labels (A4 Grid Preview)
            </h3>
            <p className="text-xs text-slate-500">
              Formatted for standard A4 sticker sheet printing ({products.length} products).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grid Preview */}
        <div ref={containerRef} className="p-6 overflow-y-auto flex-1 bg-slate-50">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white p-3 rounded-xl border border-dashed border-slate-300 text-center space-y-1 shadow-2xs"
              >
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-rose-600">
                  Récolte Gelpolish
                </div>
                <div className="text-xs font-bold text-slate-900 truncate" title={p.name}>
                  {p.name}
                </div>
                <div className="font-mono text-[11px] font-bold text-slate-700 bg-slate-50 py-1 rounded">
                  ||||| {p.barcode} |||||
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 pt-1">
                  <span>{p.sku || p.product_code}</span>
                  <span className="text-rose-600">{formatCurrency(p.unit_price)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-white border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Total {products.length} stickers will be arranged 3-per-row on A4.
          </span>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-rose-500/20"
          >
            <Printer className="w-4 h-4" />
            <span>Print A4 Sticker Sheet</span>
          </button>
        </div>
      </div>
    </div>
  );
}
